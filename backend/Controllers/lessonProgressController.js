// @route   POST /api/module-progress/complete
// @access  Private
const LessonProgress = require("../Models/LessonProgress");
const Course = require("../Models/Course");
const User = require("../Models/User");
const ModuleProgress = require("../Models/ModuleProgress");
const Certificate = require("../Models/Certificate");
const { generateCertificate } = require("../utils/generateCertificate");
const asyncHandler = require("express-async-handler");
const { updateOverallProgress } = require("../utils/progressCalculator");


// ... imports ...
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const markModuleComplete = asyncHandler(async (req, res) => {
  const { courseId, moduleId } = req.body;
  const userId = req.user.userId;

  if (!userId || !courseId || !moduleId) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  // 1. Fetch Data
  const user = await User.findById(userId);
  const course = await Course.findById(courseId);

  if (!course) return res.status(404).json({ message: "Course not found" });

  const currentModuleInfo = course.modules.find(
    (m) => m._id.toString() === moduleId
  );

  if (!currentModuleInfo) return res.status(404).json({ message: "Module not found" });

  // 2. Mark Current Module as Completed
  await ModuleProgress.updateOne(
    { userId, courseId, moduleId },
    { $set: { status: "Completed", completedAt: Date.now() } },
    { upsert: true }
  );

  // 3. Generate Certificate
  let certificateUrl;
  const existingCert = await Certificate.findOne({ userId, moduleId, type: "module" });
  
  if (existingCert) {
    certificateUrl = existingCert.fileUrl;
  } else {
    certificateUrl = await generateCertificate(
      user,
      { title: `${course.title} - ${currentModuleInfo.name}` },
      "module"
    );
  }

  // 4. Unlock Next Level Logic
  let unlockMessage = "Module completed!";
  
  // Use .equals for safety
  const currentModuleIndex = course.modules.findIndex((m) => m._id.equals(moduleId));

  if (currentModuleIndex === -1) return res.status(404).json({ message: "Module index error" });

  // --- CASE A: Next Module in SAME Course ---
  if (currentModuleIndex < course.modules.length - 1) {
    const nextModuleInfo = course.modules[currentModuleIndex + 1];

    await ModuleProgress.updateOne(
      { userId, courseId, moduleId: nextModuleInfo._id },
      { $set: { status: "Unlocked" } },
      { upsert: true }
    );
    unlockMessage = `Unlocked ${nextModuleInfo.name}!`;
  } 
  
  // --- CASE B: Course Finished (Last Module) ---
  else {
    const currentCourseLevel = course.level; 
    
    // ✅ FIX 1: Find index ignoring case (e.g. "intermediate" matches "Intermediate")
    const levelIndex = LEVELS.findIndex(
        l => l.toLowerCase() === currentCourseLevel.toLowerCase()
    );

    // 1. Upgrade User Level
    if (levelIndex !== -1 && levelIndex < LEVELS.length - 1) {
      const nextLevelName = LEVELS[levelIndex + 1]; // This is Title Case (e.g., "Intermediate")
      
      // ✅ FIX 2: Update the correct nested field in User Model
      if (!user.assessment) {
          user.assessment = {};
      }
      user.assessment.level = nextLevelName; 
      
      // Also update root level just in case
      if (user.level) user.level = nextLevelName;

      // ✅ FIX 3: Tell Mongoose the nested object changed
      user.markModified('assessment');
      
      await user.save(); 

      // 2. Find Next Course & Unlock its first module
      const nextCourse = await Course.findOne({ level: nextLevelName, isPublished: true });

      if (nextCourse && nextCourse.modules.length > 0) {
        const firstModuleOfNext = nextCourse.modules[0];

        await ModuleProgress.updateOne(
          {
            userId,
            courseId: nextCourse._id,
            moduleId: firstModuleOfNext._id,
          },
          { $set: { status: "Unlocked" } },
          { upsert: true }
        );
        unlockMessage = `Course Complete! You are now ${nextLevelName}. Unlocked ${nextCourse.title}!`;
      } else {
        unlockMessage = `Course Complete! You are now ${nextLevelName}. (No new courses found)`;
      }
    } else {
      unlockMessage = "Congratulations! You have completed the entire curriculum!";
    }
  }
  
  await updateOverallProgress(userId);

  return res.status(201).json({
    success: true,
    message: unlockMessage,
    certificate: certificateUrl,
  });
});


const markLessonComplete = asyncHandler(async (req, res) => {
  const { courseId, moduleId, lessonId } = req.body;
  const userId = req.user.userId;

  const existingProgress = await LessonProgress.findOne({
    userId,
    lessonId,
  });

  if (existingProgress) {
    return res.status(400).json({
      success: false,
      message: "Lesson is already marked as complete",
    });
  }

  const progress = await LessonProgress.create({
    userId,
    courseId,
    moduleId,
    lessonId,
  });
   await updateOverallProgress(userId);

  res.status(201).json({
    success: true,
    data: progress,
  });
});

const getCourseProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;
  const userId = req.user.userId;

  const progress = await LessonProgress.find({
    userId,
    courseId,
  });

  res.status(200).json({
    success: true,
    count: progress.length,
    data: progress,
  });
});

const getModuleProgress = asyncHandler(async (req, res) => {
  const { moduleId } = req.params;
  const userId = req.user.userId;

  const progress = await LessonProgress.find({
    userId,
    moduleId,
  });

  res.status(200).json({
    success: true,
    count: progress.length,
    data: progress,
  });
});

const checkLessonCompletion = asyncHandler(async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.user.userId;

  const progress = await LessonProgress.findOne({
    userId,
    lessonId,
  });

  res.status(200).json({
    success: true,
    isCompleted: !!progress,
    data: progress,
  });
});

const getOrStartModuleProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.body;
  const userId = req.user.userId;

  if (!courseId) {
    return res.status(400).json({ message: "Course ID is required" });
  }

  const existingProgress = await ModuleProgress.find({ userId, courseId });

  if (existingProgress.length > 0) {
    const allUserProgress = await ModuleProgress.find({ userId });
    return res.status(200).json({ success: true, data: allUserProgress });
  }

  const course = await Course.findById(courseId);
  if (!course) {
    return res.status(404).json({ message: "Course not found" });
  }

  // ✅✅✅ BUG FIX 2: Sirf pehla module (index 0) unlock karein
  const firstModule = course.modules[0]; 

  if (!firstModule) {
    return res.status(200).json({ success: true, data: [] });
  }

  // Create the "Unlocked" record
  const newProgress = await ModuleProgress.create({
    userId,
    courseId,
    moduleId: firstModule._id,
    status: "Unlocked",
  });

  res.status(201).json({ success: true, data: [newProgress] });
});

module.exports = {
  markLessonComplete,
  markModuleComplete,
  getCourseProgress,
  getModuleProgress,
  checkLessonCompletion,
  getOrStartModuleProgress,
};