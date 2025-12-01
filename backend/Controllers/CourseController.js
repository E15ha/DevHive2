// Controllers/CourseController.js
const path = require("path");
const Course = require("../Models/Course");

// ---------- Helpers ----------
const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const isLevel = (v) => LEVELS.includes(v);

const normalizePublicPath = (p) => {
  if (!p) return null;
  let s = String(p).replace(/\\/g, "/");
  const idx = s.indexOf("/uploads/");
  if (idx !== -1) s = s.slice(idx);
  if (!s.startsWith("/")) s = "/" + s;
  return s;
};

const getFileByField = (req, fieldname) => {
  const f = (req.files || []).find((x) => x.fieldname === fieldname);
  return f ? normalizePublicPath(f.path) : null;
};

const toAbsoluteUrl = (req, publicPath) => {
  if (!publicPath) return null;
  const base = process.env.BASE_URL || `${req.protocol}://${req.get("host")}`;
  return `${base}${publicPath}`;
};

const parseJson = (raw, fallback) => {
  if (!raw) return fallback;
  if (Array.isArray(raw) || typeof raw === "object") return raw;
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
};

// map uploaded images back into course object
const attachUploadsFlat = (req, bodyModules) => {
  const modules = (bodyModules || []).map((m, mi) => {
    const moduleImage = getFileByField(req, `module_${mi}_image`) || m.image || null;

    const projects = (m.projects || []).map((p, pi) => {
      const pImage = getFileByField(req, `module_${mi}_project_${pi}_image`) || p.image || null;
      return { ...p, image: pImage };
    });

    return { ...m, image: moduleImage, projects };
  });
  return modules;
};

const normalizeCourse = (req, c) => {
  const img = normalizePublicPath(c.image);
  const modules = (c.modules || []).map((m) => ({
    ...m,
    image: normalizePublicPath(m.image),
    projects: (m.projects || []).map((p) => ({
      ...p,
      image: normalizePublicPath(p.image),
    })),
  }));
  return {
    ...c,
    image: img,
    imageUrl: toAbsoluteUrl(req, img),
    modules,
  };
};

// ---------- Create Course ----------
exports.addCourse = async (req, res) => {
  try {
    const { title, description, level } = req.body;
    if (!title || !description || !level) {
      return res.status(400).json({ message: "title, description, level required" });
    }
    if (!isLevel(level)) {
      return res.status(400).json({ message: `level must be one of ${LEVELS.join(", ")}` });
    }

    // modules payload can be JSON string or array
    let modulesPayload = parseJson(req.body.modules, []);
    modulesPayload = attachUploadsFlat(req, modulesPayload);

    const course = await Course.create({
      title: String(title).trim(),
      description: String(description).trim(),
      level,
      image: getFileByField(req, "image"),
      modules: modulesPayload,
    });

    return res.status(201).json(normalizeCourse(req, course.toObject()));
  } catch (error) {
    console.error("addCourse error:", error);
    res.status(400).json({ message: error.message || "Failed to create course" });
  }
};

// ---------- Get All ----------
exports.getAllCourses = async (req, res) => {
  try {
    const q = (req.query.q || "").trim();
    const courseLevel = req.query.level;
    const moduleLevel = req.query.moduleLevel;

    const filter = {};
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
      ];
    }
    if (courseLevel && isLevel(courseLevel)) filter.level = courseLevel;

    // if moduleLevel is provided, only return courses with modules filtered to that level
    if (moduleLevel && isLevel(moduleLevel)) {
      const data = await Course.aggregate([
        { $match: filter },
        {
          $project: {
            title: 1, description: 1, level: 1, image: 1, createdAt: 1, updatedAt: 1,
            modules: {
              $filter: { input: "$modules", as: "m", cond: { $eq: ["$$m.level", moduleLevel] } }
            }
          }
        },
        { $sort: { createdAt: -1 } }
      ]);
      const out = data.map((c) => normalizeCourse(req, c));
      return res.json(out);
    }

    const rows = await Course.find(filter).sort({ createdAt: -1 }).lean();
    const out = rows.map((c) => normalizeCourse(req, c));
    res.json(out);
  } catch (error) {
    console.error("getAllCourses error:", error);
    res.status(500).json({ message: error.message || "Server error" });
  }
};

// ---------- Get By Id ----------
exports.getCourseById = async (req, res) => {
  try {
    const c = await Course.findById(req.params.id).lean();
    if (!c) return res.status(404).json({ message: "Course not found" });
    return res.json(normalizeCourse(req, c));
  } catch (e) {
    console.error("getCourseById error:", e);
    res.status(500).json({ message: "Server error fetching course" });
  }
};

// ---------- Update Course ----------
exports.updateCourse = async (req, res) => {
  try {
    let { title, description, level, modules } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = String(title).trim();
    if (description !== undefined) updateData.description = String(description).trim();
    if (level !== undefined) {
      if (!isLevel(level)) return res.status(400).json({ message: `level must be one of ${LEVELS.join(", ")}` });
      updateData.level = level;
    }

    const cover = getFileByField(req, "image");
    if (cover) updateData.image = cover;

    if (modules !== undefined) {
      let parsed = parseJson(modules, []);
      parsed = attachUploadsFlat(req, parsed);
      updateData.modules = parsed;
    }

    const updated = await Course.findByIdAndUpdate(req.params.id, updateData, { new: true, lean: true });
    if (!updated) return res.status(404).json({ message: "Course not found" });
    return res.json(normalizeCourse(req, updated));
  } catch (error) {
    console.error("updateCourse error:", error);
    res.status(500).json({ message: error.message || "Server error" });
  }
};

// ---------- Delete Course ----------
exports.deleteCourse = async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: "Course deleted successfully" });
  } catch (e) {
    console.error("deleteCourse error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------- Get Single Module (with parent course) ----------
exports.getModuleById = async (req, res) => {
  try {
    const { id: moduleId } = req.params;
    const course = await Course.findOne({ "modules._id": moduleId }).lean();
    if (!course) return res.status(404).json({ message: "Module not found" });

    const mod = (course.modules || []).find((m) => String(m._id) === String(moduleId));
    const courseCover = normalizePublicPath(course.image);
    const moduleImg = normalizePublicPath(mod.image);

    return res.json({
      course: {
        id: String(course._id),
        title: course.title,
        description: course.description,
        level: course.level,
        coverImage: toAbsoluteUrl(req, courseCover),
      },
      module: {
        id: String(mod._id),
        name: mod.name,
        description: mod.description,
        level: mod.level,
        imageUrl: toAbsoluteUrl(req, moduleImg),
        topics: Array.isArray(mod.topics) ? mod.topics : [],
        projects: (mod.projects || []).map((p) => {
          const pImg = normalizePublicPath(p.image);
          return {
            id: String(p._id),
            name: p.name,
            description: p.description,
            duration: p.duration,
            topics: Array.isArray(p.topics) ? p.topics : [],
            imageUrl: toAbsoluteUrl(req, pImg),
          };
        }),
      },
    });
  } catch (e) {
    console.error("getModuleById error:", e);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------- Flatten: List All Projects ----------
exports.listProjects = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit || "50", 10), 1), 200);

    const courseFilter = {};
    if (req.query.courseId) courseFilter._id = req.query.courseId;

    const courses = await Course.find(courseFilter, { title: 1, modules: 1 }).lean();

    const flat = [];
    for (const c of courses) {
      for (const [mi, m] of (c.modules || []).entries()) {
        for (const [pi, p] of (m.projects || []).entries()) {
          flat.push({
            courseId: String(c._id),
            courseTitle: c.title || "",
            moduleIndex: mi,
            moduleName: m.name || "",
            projectIndex: pi,
            name: p.name || "",
            description: p.description || "",
            duration: p.duration || "",
            image: normalizePublicPath(p.image),
          });
        }
      }
    }

    const start = (page - 1) * limit;
    const end = start + limit;
    res.json({ page, limit, total: flat.length, results: flat.slice(start, end) });
  } catch (error) {
    console.error("listProjects error:", error);
    res.status(500).json({ message: "Server error while listing projects" });
  }
};

// ---------- Update Project (by indices) ----------
exports.updateProjectInCourse = async (req, res) => {
  try {
    const { courseId, moduleIndex, projectIndex, name, description, duration } = req.body;
    if (!courseId || moduleIndex == null || projectIndex == null) {
      return res.status(400).json({ message: "courseId, moduleIndex, projectIndex are required" });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const mod = course.modules?.[moduleIndex];
    if (!mod) return res.status(404).json({ message: "Module not found" });

    const proj = mod.projects?.[projectIndex];
    if (!proj) return res.status(404).json({ message: "Project not found" });

    if (name !== undefined) proj.name = name;
    if (description !== undefined) proj.description = description;
    if (duration !== undefined) proj.duration = duration;

    await course.save();
    return res.json({
      message: "Project updated",
      project: {
        id: String(proj._id),
        name: proj.name,
        description: proj.description,
        duration: proj.duration,
        topics: proj.topics || [],
        image: normalizePublicPath(proj.image),
      },
    });
  } catch (e) {
    console.error("updateProjectInCourse error:", e);
    res.status(500).json({ message: "Server error while updating project" });
  }
};

// ---------- Delete Project (by indices) ----------
exports.deleteProjectFromCourse = async (req, res) => {
  try {
    const { courseId, moduleIndex, projectIndex } = req.body;
    if (!courseId || moduleIndex == null || projectIndex == null) {
      return res.status(400).json({ message: "courseId, moduleIndex, projectIndex are required" });
    }

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    const mod = course.modules?.[moduleIndex];
    if (!mod) return res.status(404).json({ message: "Module not found" });

    if (!mod.projects?.[projectIndex]) {
      return res.status(404).json({ message: "Project not found" });
    }

    mod.projects.splice(projectIndex, 1);
    await course.save();
    return res.json({ message: "Project deleted" });
  } catch (e) {
    console.error("deleteProjectFromCourse error:", e);
    res.status(500).json({ message: "Server error while deleting project" });
  }
};
