const path = require("path");
const Lesson = require("../Models/Lesson");
const Course = require("../Models/Course");
const User = require("../Models/User");

/* ---------- Helpers ---------- */
const normalizePublicPath = (p) => {
  if (!p) return "";
  let s = String(p).replace(/\\/g, "/");
  const idx = s.indexOf("/uploads/");
  if (idx !== -1) s = s.slice(idx);
  if (!s.startsWith("/")) s = "/" + s;
  return s;
};

const toAbs = (req, pub) => {
  if (!pub) return "";
  const base = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
  const path = pub.startsWith('/') ? pub : `/${pub}`;
  return `${base}${path}`;
};

const getFileByField = (req, fieldname) => {
  const f = (req.files || []).find((x) => x.fieldname === fieldname);
  return f ? normalizePublicPath(f.path) : "";
};

const parseJSON = (raw, fallback) => {
  if (raw == null) return fallback;
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
};

const assertCourseModule = async (courseId, moduleId) => {
  const course = await Course.findOne(
    { _id: courseId, "modules._id": moduleId },
    { title: 1, modules: { $elemMatch: { _id: moduleId } } }
  ).lean();
  if (!course) throw new Error("Course or Module not found");
  return {
    courseTitle: course.title || "",
    moduleName: course.modules?.[0]?.name || "",
    moduleLevel: course.modules?.[0]?.level || "",
  };
};

/* ---------- Create Lesson ---------- */
exports.createLesson = async (req, res) => {
  try {
    const { courseId, moduleId, heading } = req.body;
    if (!courseId || !moduleId || !heading) {
      return res.status(400).json({ message: "courseId, moduleId, heading required" });
    }
    await assertCourseModule(courseId, moduleId);

    let sections = parseJSON(req.body.sections, []);
    if (!Array.isArray(sections)) sections = [];

    sections = sections.map((s, i) => ({
      content: s.content || "",
      codeSnippet: s.codeSnippet || "",
      image: getFileByField(req, `section_${i}_image`) || s.image || "",
    }));

    const video = getFileByField(req, "video") || req.body.video || "";

    let order = parseInt(req.body.order, 10);
    if (!Number.isFinite(order) || order < 1) {
      const max = await Lesson.find({ courseId, moduleId })
        .sort({ order: -1 })
        .limit(1)
        .lean();
      order = max?.[0]?.order ? max[0].order + 1 : 1;
    }

    const doc = await Lesson.create({
      courseId,
      moduleId,
      order,
      heading: String(heading).trim(),
      video,
      sections,
      notes: req.body.notes || "",
    });

    return res.status(201).json({
      ...doc.toObject(),
      sections: doc.sections.map((s) => ({
        ...s,
        imageUrl: toAbs(req, s.image),
      })),
      videoUrl: toAbs(req, doc.video),
    });
  } catch (e) {
    console.error("createLesson error:", e);
    if (String(e.message).includes("dup key")) {
      return res.status(409).json({ message: "Duplicate order for this module" });
    }
    res.status(400).json({ message: e.message || "Failed to create lesson" });
  }
};

/* ---------- List Lessons ---------- */
exports.listLessons = async (req, res) => {
  try {
    const { courseId, moduleId } = req.query;
    const filter = {};
    if (courseId) filter.courseId = courseId;
    if (moduleId) filter.moduleId = moduleId;

    if (courseId && moduleId) {
      await assertCourseModule(courseId, moduleId);
    }

    const rows = await Lesson.find(filter).sort({ order: 1 }).lean();
    const out = rows.map((r) => ({
      ...r,
      videoUrl: toAbs(req, r.video),
      sections: (r.sections || []).map((s) => ({
        ...s,
        imageUrl: toAbs(req, s.image),
      })),
    }));

    res.json(out);
  } catch (e) {
    console.error("listLessons error:", e);
    res.status(400).json({ message: e.message || "Failed to list lessons" });
  }
};

/* ---------- List By Course ---------- */
exports.listByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    if (!courseId) return res.status(400).json({ message: "courseId required" });

    const rows = await Lesson.find({ courseId }).sort({ moduleId: 1, order: 1 }).lean();
    const out = rows.map((r) => ({
      ...r,
      videoUrl: toAbs(req, r.video),
      sections: (r.sections || []).map((s) => ({
        ...s,
        imageUrl: toAbs(req, s.image),
      })),
    }));

    res.json(out);
  } catch (e) {
    console.error("listByCourse error:", e);
    res.status(400).json({ message: e.message || "Failed to list lessons for course" });
  }
};

/* ---------- Get Lesson ---------- */
exports.getLesson = async (req, res) => {
  try {
    const row = await Lesson.findById(req.params.id).lean();
    if (!row) return res.status(404).json({ message: "Lesson not found" });

    return res.json({
      ...row,
      videoUrl: toAbs(req, row.video),
      sections: (row.sections || []).map((s) => ({
        ...s,
        imageUrl: toAbs(req, s.image),
      })),
    });
  } catch (e) {
    console.error("getLesson error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

/* ---------- Update Lesson ---------- */
exports.updateLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const patch = {};
    if (req.body.heading !== undefined) patch.heading = String(req.body.heading).trim();
    if (req.body.notes !== undefined) patch.notes = String(req.body.notes);

    if (req.body.order !== undefined) {
      const newOrder = parseInt(req.body.order, 10);
      if (!Number.isFinite(newOrder) || newOrder < 1) {
        return res.status(400).json({ message: "order must be a positive integer" });
      }
      patch.order = newOrder;
    }

    const v = getFileByField(req, "video");
    if (v) patch.video = v;
    else if (req.body.video !== undefined) patch.video = String(req.body.video);

    if (req.body.sections !== undefined) {
      let sections = parseJSON(req.body.sections, []);
      if (!Array.isArray(sections)) sections = [];
      sections = sections.map((s, i) => ({
        content: s.content || "",
        codeSnippet: s.codeSnippet || "",
        image: getFileByField(req, `section_${i}_image`) || s.image || "",
      }));
      patch.sections = sections;
    }

    const updated = await Lesson.findByIdAndUpdate(id, patch, { new: true, runValidators: true }).lean();
    if (!updated) return res.status(404).json({ message: "Lesson not found" });

    return res.json({
      ...updated,
      videoUrl: toAbs(req, updated.video),
      sections: (updated.sections || []).map((s) => ({
        ...s,
        imageUrl: toAbs(req, s.image),
      })),
    });
  } catch (e) {
    console.error("updateLesson error:", e);
    res.status(400).json({ message: e.message || "Failed to update lesson" });
  }
};

/* ---------- Delete Lesson ---------- */
exports.deleteLesson = async (req, res) => {
  try {
    await Lesson.findByIdAndDelete(req.params.id);
    res.json({ message: "Lesson deleted" });
  } catch (e) {
    console.error("deleteLesson error:", e);
    res.status(500).json({ message: "Server error deleting lesson" });
  }
};

/* ---------- ✅ Get Courses For User (Stricter Progressive Logic) ---------- */
exports.getCoursesForUser = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    // 1. Identify User's "Current Max Track"
    // Hum check karenge ke AI ne kis TOPIC par evaluate kiya hai.
    // Agar AI ne "React" evaluate kiya hai, to user ka Track = 3 (Advanced).
    // Agar AI ne "JavaScript" evaluate kiya hai, to user ka Track = 2 (Intermediate).
    
    const levelOrder = { 'beginner': 1, 'intermediate': 2, 'advanced': 3 };
    let userMaxTrack = 1; // Default Beginner

    // Check AI details to find the highest track user is currently on
    if (user.assessment && user.assessment.details) {
      user.assessment.details.forEach(d => {
        const modName = (d.module || "").toLowerCase();
        // Check keywords to assign Track
        if (modName.includes("react") || modName.includes("node") || modName.includes("mongo")) {
           userMaxTrack = 3; // User is on Advanced Track
        } else if (modName.includes("javascript") || modName.includes("js") || modName.includes("tailwind")) {
           if (userMaxTrack < 2) userMaxTrack = 2; // User is on Intermediate Track
        }
      });
    }

    // Fallback: If no details, use the simple label
    if (userMaxTrack === 1 && user.assessment?.level) {
       const lvl = user.assessment.level.toLowerCase();
       userMaxTrack = levelOrder[lvl] || 1;
    }

    // 2. Fetch ALL Published Courses
    const allCourses = await Course.find({ isPublished: true }).lean();

    // 3. Build AI Map
    const aiLevelMap = new Map();
    if (user.assessment && user.assessment.details) {
      user.assessment.details.forEach((detail) => {
        if (detail && detail.module && detail.innerLevel) {
          const topic = detail.module.toLowerCase().replace(/\s/g, "");
          const level = detail.innerLevel.toLowerCase();
          aiLevelMap.set(topic, levelOrder[level] || 0);
        }
      });
    }

    // 4. Filter Courses (THE STRICT LOGIC)
    const filteredCourses = allCourses.map((course) => {
      
      const courseLevelLower = (course.level || "").toLowerCase();
      const courseRank = levelOrder[courseLevelLower] || 0;

      // 🚫 STRICT RULE: 
      // Agar Course ka Rank (e.g. Intermediate=2) user ke Current Track (Advanced=3) se chota hai
      // TOH HIDE KARO.
      if (courseRank < userMaxTrack) {
         return null; 
      }

      // --- Inner Module Logic (Same as before) ---
      if (!Array.isArray(course.modules)) return null;

      const filteredModules = course.modules.filter((module) => {
        if (!module || !module.name || !module.level) return false;

        const moduleNameClean = module.name.toLowerCase().replace(/\s/g, "");
        const moduleLevelLower = module.level.toLowerCase();
        const moduleRank = levelOrder[moduleLevelLower] || 0;

        let foundAITopicRank = null;
        for (const [topicKey, aiRank] of aiLevelMap.entries()) {
          if (moduleNameClean.includes(topicKey)) {
            foundAITopicRank = aiRank;
            break; 
          }
        }

        // Case A: AI Evaluated (React)
        if (foundAITopicRank !== null) {
          return moduleRank >= foundAITopicRank && moduleRank > 0;
        }

        // Case B: Not Evaluated
        // Agar course dikh raha hai, to uske andar ke modules user ke track tak limited rakho
        return moduleRank <= 3; // Show all relevant modules since outer filter handles the main blocking
      });

      if (filteredModules.length === 0) return null;

      return { ...course, modules: filteredModules };
    })
    .filter((course) => course !== null);

    // 5. Fetch Lessons (Copy standard logic from before)
    const coursesWithLessons = await Promise.all(
        filteredCourses.map(async (course) => {
          const modulesWithLessons = await Promise.all(
            course.modules.map(async (module) => {
              const lessons = await Lesson.find({
                courseId: course._id,
                moduleId: module._id,
              }).sort({ order: 1 }).lean();
  
              return {
                ...module,
                lessons: lessons.map((lesson) => ({
                  ...lesson,
                  videoUrl: toAbs(req, lesson.video),
                  sections: (lesson.sections || []).map((s) => ({
                    ...s,
                    imageUrl: toAbs(req, s.image),
                  })),
                })),
              };
            })
          );
          return { ...course, modules: modulesWithLessons };
        })
      );

    res.json({
      success: true,
      courses: coursesWithLessons, 
      userLevel: user.assessment?.level || "Beginner",
    });

  } catch (e) {
    console.error("getCoursesForUser error:", e);
    res.status(500).json({ message: e.message || "Failed to fetch courses" });
  }
};