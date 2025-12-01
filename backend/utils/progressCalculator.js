const User = require("../Models/User");
const Course = require("../Models/Course");
const LessonProgress = require("../Models/LessonProgress");
const ProjectProgress = require("../Models/ProjectProgress"); // Isay check karein, ho sakta hai 'ProjectSubmission' ho
const asyncHandler = require("express-async-handler");

/**
 * Calculates the user's overall progress percentage for their current assessment level
 * and updates the 'progress' field in the User model.
 * @param {string} userId - The ID of the user to update.
 */
const updateOverallProgress = asyncHandler(async (userId) => {
  try {
    // 1. User ka current level (Beginner, Intermediate...) fetch karein
    const user = await User.findById(userId).select("assessment.level");
    if (!user || !user.assessment || !user.assessment.level) {
      console.log(`ProgressCalc: User ${userId} ya assessment level nahi mila.`);
      return;
    }
    const currentLevel = user.assessment.level; // e.g., "Intermediate"

    // 2. Is level ke tamam courses fetch karein
    const courses = await Course.find({ level: currentLevel });
    if (!courses || courses.length === 0) {
      console.log(`ProgressCalc: Level ${currentLevel} ke liye koi course nahi mila.`);
      await User.findByIdAndUpdate(userId, { $set: { progress: 0 } });
      return;
    }

    // 3. In courses mein total lessons aur projects count karein
    let totalItems = 0;
    const courseIds = courses.map(course => {
      // Har course ke modules mein lessons/projects count karein
      course.modules.forEach(module => {
        totalItems += (module.lessons || []).length;
        totalItems += (module.projects || []).length;
      });
      return course._id;
    });

    if (totalItems === 0) {
      console.log(`ProgressCalc: Level ${currentLevel} mein koi items (lessons/projects) nahi hain.`);
      await User.findByIdAndUpdate(userId, { $set: { progress: 0 } });
      return;
    }

    // 4. User ke completed lessons aur projects count karein (sirf is level ke)
    const completedLessons = await LessonProgress.countDocuments({ 
      userId, 
      courseId: { $in: courseIds } 
    });
    
    // Note: Isay 'ProjectProgress' (ya 'ProjectSubmission' status 'approved' ke saath) se match karein
    const completedProjects = await ProjectProgress.countDocuments({ 
      userId, 
      courseId: { $in: courseIds } 
    });

    // 5. Percentage Calculate Karein
    const totalCompleted = completedLessons + completedProjects;
    const percentage = Math.round((totalCompleted / totalItems) * 100);

    // 6. User ke model mein 'progress' field ko update karein
    await User.findByIdAndUpdate(userId, { $set: { progress: percentage } });

    console.log(`✅ Progress Updated for ${userId}: ${totalCompleted}/${totalItems} = ${percentage}%`);

  } catch (error) {
    console.error("Error updating overall progress:", error);
  }
});

module.exports = { updateOverallProgress };