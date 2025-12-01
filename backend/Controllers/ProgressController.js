// ✅ Naya model import karein
const ModuleProgress = require("../Models/ModuleProgress"); 
const Course = require("../Models/Course");
const Lesson = require("../Models/Lesson");

const startLearning = async (req, res) => {
  try {
    const { userId, level } = req.body; // e.g., level = "Beginner"

    // 1️⃣ Find course
    const course = await Course.findOne({ level, isPublished: true }).lean();
    if (!course) {
      return res.status(404).json({ message: `No ${level} course found` });
    }

    // 2️⃣ Find the first module to start (Aap ki logic: "Beginner" level wala)
  
    const firstModule = course.modules[0];
    if (!firstModule) {
      return res
        .status(404)
        .json({ message: "No modules found for this course" });
    }

    // 3️⃣ ✅ "Unlocked" progress record create karein
    // Yeh sab se zaroori step hai.
    await ModuleProgress.findOneAndUpdate(
      {
        userId,
        courseId: course._id,
        moduleId: firstModule._id,
      },
      {
        $setOnInsert: { status: "Unlocked" } 
      },
      {
        upsert: true, // Agar record nahi hai toh bana dega
        new: true,    
      }
    );

    // 4️⃣ Lessons fetch karein
    const lessons = await Lesson.find({
      courseId: course._id,
      moduleId: firstModule._id,
    })
      .sort({ order: 1 }) 
      .lean();

    // 5️⃣ Respond karein
    res.json({
      courseTitle: course.title,
      currentModule: firstModule.name,
      moduleDescription: firstModule.description,
      lessons: lessons.map((l) => ({
        _id: l._id,
        heading: l.heading,
        video: l.video,
        sections: l.sections,
      })),
    });
  } catch (err) {
    console.error("Error in startLearning:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { startLearning };