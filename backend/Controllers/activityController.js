const DailyActivity = require("../Models/DailyActivity");
const User = require("../Models/User"); // Farz karein aap ka User model yahan hai
const asyncHandler = require("express-async-handler");

// Helper function: Current date ko "YYYY-MM-DD" format mein lene ke liye
const getTodayDateString = () => {
  return new Date().toISOString().split('T')[0];
};


// Kal ki date (e.g., "2025-11-09")
const getYesterdayDateString = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
};

// --- Controller Functions ---

// @desc    Log user activity (ping)
// @route   POST /api/activity/ping
// @access  Private
const logActivityPing = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  const secondsToAdd = 60; // Har ping 60 seconds (1 min) ka hai

  // 1. User ko fetch karein taake hum streak update kar sakein
  const user = await User.findById(userId).select(
    "currentStreak lastActivityDate badges totalActiveSeconds"
  );

  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // 2. Streak Logic
  if (user.lastActivityDate === today) {
    // User aaj pehle hi ping kar chuka hai, streak update nahin hogi
    // Sirf time update hoga
  } else if (user.lastActivityDate === yesterday) {
    // Consecutive day! Streak barhayein.
    user.currentStreak += 1;
    user.lastActivityDate = today;

    // Badge Check: 7 din ki streak
    if (user.currentStreak === 7 && !user.badges.includes('streak_7_days')) {
      user.badges.push('streak_7_days');
    }
    // (Aap yahan 30 din, etc. ke liye bhi check kar sakti hain)

  } else {
    // Streak toot gayi hai, ya yeh pehla din hai
    user.currentStreak = 1;
    user.lastActivityDate = today;
  }

  // 3. Time Logic (Time Spent Card ke liye)
  // User model mein total time update karein
  user.totalActiveSeconds = (user.totalActiveSeconds || 0) + secondsToAdd;
  
  // 4. Daily Activity Logic (Chart ke liye)
  // DailyActivity model mein aaj ka time update karein
  const activity = await DailyActivity.findOneAndUpdate(
    { userId: userId, date: today },
    { $inc: { secondsSpent: secondsToAdd } },
    { upsert: true, new: true } // 'upsert: true' agar entry na ho toh bana dega
  );

  // 5. User mein ki gayi tamam changes save karein
  await user.save();

  res.status(200).json({ 
    success: true, 
    todaySeconds: activity.secondsSpent,
    currentStreak: user.currentStreak, // Nayi streak frontend ko bhej dein (optional)
  });
});


// @desc    Get user's weekly progress for chart
// @route   GET /api/stats/weekly-progress
// @access  Private
const getWeeklyProgress = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const chartData = [];
  
  // Pichle 7 dinon ka data fetch karein
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i); // 6 din pehle se aaj tak
    
    const dateString = date.toISOString().split('T')[0];
    const dayName = days[date.getDay()]; // e.g., "Mon"

    const activity = await DailyActivity.findOne({
      userId: userId,
      date: dateString,
    });

    // progress ko seconds ki bajaye minutes mein bhejte hain
    const progressInMinutes = activity ? Math.floor(activity.secondsSpent / 60) : 0;

    chartData.push({
      name: dayName,
      progress: progressInMinutes, // 'progress' key (jaisa frontend mein hai)
    });
  }

  res.status(200).json({ success: true, data: chartData });
});
// ... (getWeeklyProgress function ke baad yeh paste karein)

// @desc    Get user's total active time
// @route   GET /api/activity/stats/time-spent
// @access  Private
const getTimeSpentStat = asyncHandler(async (req, res) => {
  const userId = req.user.userId;

  try {
    const user = await User.findById(userId).select("totalActiveSeconds");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      totalActiveSeconds: user.totalActiveSeconds || 0,
    });
  } catch (error) {
    console.error("Error fetching time spent stat:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = {
  logActivityPing,
  getWeeklyProgress,
  getTimeSpentStat,
};