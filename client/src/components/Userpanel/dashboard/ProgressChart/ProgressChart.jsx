// 1. useState aur useEffect ko import karein
import React, { useState, useEffect } from 'react';
import './ProgressChart.css';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

// 2. Static 'data' array (ab delete kar diya gaya hai)
// const data = [ ... ]; // <-- YEH HATA DIYA GAYA HAI

// 3. Helper function (Time format karne ke liye)
// Yeh function total seconds ko "Xh Ym" format mein dikhaye ga
function formatTime(totalSeconds) {
  if (!totalSeconds || totalSeconds < 60) {
    return "0m"; // Agar data na ho ya 1 minute se kam ho
  }
  const totalMinutes = Math.floor(totalSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}m`;
  }
  return `${hours}h ${minutes}m`;
}

const ProgressChart = () => {
  // 4. State variables banayein
  const [timeSpent, setTimeSpent] = useState(0); // Total seconds yahan save honge
  const [projectCount, setProjectCount] = useState(0); // Total count yahan save hoga
  const [chartData, setChartData] = useState([]); // <-- Chart ke liye nayi state
  const [isLoading, setIsLoading] = useState(true);

  // 5. useEffect se data fetch karein
  useEffect(() => {
    const token = localStorage.getItem('token');
    
    // Ab 3 APIs ko ek saath (parallel) call karein
    Promise.all([
      // API 1: Time Spent (Yeh endpoint aap ko backend par banana hoga)
      fetch('/api/activity/stats/time-spent', { 
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(res => res.json()),

      // API 2: Projects Done (Yeh hum bana chuke hain)
      fetch('/api/project-submissions/stats/completed-count', { 
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(res => res.json()),
      
      // API 3: Weekly Chart Data (Yeh hum ne abhi plan kiya hai)
      fetch('/api/activity/stats/weekly-progress', { 
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(res => res.json())

    ]).then(([timeData, projectData, weeklyData]) => { // <-- weeklyData ko add karein
      // Data ko state mein update karein
      if (timeData && typeof timeData.totalActiveSeconds === 'number') {
        setTimeSpent(timeData.totalActiveSeconds);
      }
      if (projectData && typeof projectData.count === 'number') {
        setProjectCount(projectData.count);
      }
      // Chart state ko update karein
      if (weeklyData && weeklyData.success && Array.isArray(weeklyData.data)) {
        setChartData(weeklyData.data);
      }
      setIsLoading(false);

    }).catch(err => {
      console.error("Failed to fetch dashboard stats:", err);
      setIsLoading(false); // Error par bhi loading rokein
    });

  }, []); // [] dependency ka matlab hai ke yeh sirf ek baar component load hone par chalega

  // 6. Loading state ke liye variables
  const displayTime = isLoading ? "..." : formatTime(timeSpent);
  const displayProjects = isLoading ? "..." : `${projectCount} solved`;

  return (
    <div className="progress-card">
      <div className="progress-header">
        <h3>Your Learning Progress</h3>
      </div>
      <div className="progress-chart-container">
        <ResponsiveContainer width="100%" height={250}>
          {/* 7. Chart ab dynamic 'chartData' state ko use kar raha hai */}
          <LineChart data={chartData}> 
            <XAxis dataKey="name" />
            <YAxis
  width={45}
  tickFormatter={(value) => `${value} min`}
/>

            <Tooltip
              // Formatter ko minutes ke hisab se update kiya hai
              formatter={(value) => [`${value} min`, 'Time Spent']}
              labelFormatter={(label) => `Day: ${label}`}
            />
            <Line
              type="monotone"
              dataKey="progress" // Yeh 'progress' key backend se aa rahi hai
              stroke="#ff9500"
              strokeWidth={3}
              dot={{ r: 5 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      
      {/* --- 8. Stat boxes (yeh pehle se dynamic thay) --- */}
      <div className="progress-stats">
        <div className="stat-box">
          <p>Time Spent</p>
          <h4>{displayTime}</h4> 
        </div>
        <div className="stat-box">
          <p>Projects Done</p> 
          <h4>{displayProjects}</h4> 
        </div>
      </div>
    </div>
  );
};

export default ProgressChart;