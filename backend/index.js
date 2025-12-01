require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const nodemailer = require("nodemailer");
const User = require("./Models/User");
const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

const app = express();

// ✅ Connect MongoDB
require("./Models/db");

// ✅ Import Routers
const AuthRouter = require("./Routes/AuthRouter");
const AdminRouter = require("./Routes/AdminRouter");
const userRoutes = require("./Routes/UserRoutes");
const courseRoutes = require("./Routes/CourseRoutes");
const jobRoutes = require("./Routes/jobRoutes");
const blogRoutes = require("./Routes/blogRoutes");
const skillQuestionsRouter = require("./Routes/skillQuestions");
const lessonRoutes = require("./Routes/lessonRoutes");
const moduleRoutes = require("./Routes/moduleRoutes");
const applicationRoutes = require("./Routes/ApplicationRoutes");
const assessmentRoutes = require("./Routes/assessment");
const meModules = require("./Routes/me.modules");
const uploadRoute = require("./Routes/UploadRoutes");
const userProfileRoutes = require("./Routes/userProfileRoutes");
const progressRoutes = require("./Routes/ProgressRoutes");
const projectSubmissionRoutes = require("./Routes/projectSubmissionRoutes");
const lessonProgressRoutes = require("./Routes/lessonProgressRoutes");
const projectProgressRoutes = require("./Routes/projectProgressRoutes");
const certificateRoutes = require("./Routes/certificateRoutes");
const moduleProgressRoutes = require("./Routes/moduleProgressRoutes");
const activityRoutes = require("./Routes/activityRoutes");

// ✅ Email Transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});

transporter.verify((error) => {
  if (error) console.error("❌ Email transporter error:", error);
  else console.log("✅ Email transporter is ready.");
});

app.locals.transporter = transporter;

// ✅ Middleware
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.use("/certificates", express.static(path.join(process.cwd(), "public/certificates")));
// ✅ Routes
app.use("/api/assessment", assessmentRoutes);
app.use("/api/lessons", lessonRoutes);
app.use(meModules);
app.use("/api/todos", require("./Routes/todos"));
app.use("/api/users", userRoutes);
app.use("/api/admin", AdminRouter);
app.use("/admin", courseRoutes);
app.use("/admin", moduleRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/skill-questions", skillQuestionsRouter);
app.use("/auth", AuthRouter);
app.use("/api/user", userProfileRoutes);
app.use("/api", uploadRoute);
app.use("/api/progress", progressRoutes);
app.use("/api/project-submissions", projectSubmissionRoutes);
app.use("/api/lesson-progress", lessonProgressRoutes);
app.use("/api/project-progress", projectProgressRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/module-progress", moduleProgressRoutes);
app.use("/api/activity", activityRoutes);

// ======================= 🌟 AI Evaluation Route =======================
const AI_LEVEL_API_URL =
  process.env.AI_LEVEL_API_URL ||
  "https://redfish-prime-bluejay.ngrok-free.app/generate/";


app.post("/api/evaluate-skills", async (req, res) => {
  try {
    const { userEmail, level, answers = [] } = req.body;

    if (!AI_LEVEL_API_URL) {
      return res.status(500).json({ error: "AI endpoint not configured" });
    }

    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: "No answers provided" });
    }

    console.log("🧠 Evaluating skills using AI:", AI_LEVEL_API_URL);

    const details = [];
    const levelPredictions = [];

    for (const ans of answers) {
      const code = String(ans?.code || "").trim();

      if (!code) {
        details.push({
          id: ans?.id,
          module: ans?.module,
          prompt: ans?.prompt,
          evaluatedLevel: "skipped",
        });
        continue;
      }

      const response = await fetch(AI_LEVEL_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: code }),
      });

      if (!response.ok) {
        throw new Error(`AI API error: ${response.status}`);
      }

      const data = await response.json();
      const aiResponse = String(data?.response || "")
        .toLowerCase()
        .trim();

      console.log("🤖 AI Response:", aiResponse);
      let evaluatedLevel = "beginner";
      if (aiResponse.includes("advanced")) evaluatedLevel = "advanced";
      else if (aiResponse.includes("intermediate"))
        evaluatedLevel = "intermediate";

      details.push({
        id: ans?.id,
        module: ans?.module,
        prompt: ans?.prompt,
        evaluatedLevel,
      });

      levelPredictions.push(evaluatedLevel);
      console.log(`✅ AI (${evaluatedLevel}) →`, aiResponse);
    }

    // ✅ Determine Final Skill Level (majority vote)
    const tally = levelPredictions.reduce((acc, lvl) => {
      acc[lvl] = (acc[lvl] || 0) + 1;
      return acc;
    }, {});
    const finalLevel = Object.entries(tally).sort((a, b) => b[1] - a[1])[0][0];
    console.log("🏆 Final Evaluated Level:", finalLevel);

    // Save assessment results to database if userEmail is provided
    if (userEmail) {
      try {
        const moduleResults = details.map((detail) => ({
          module: detail.module,
          innerLevel:
            detail.evaluatedLevel.charAt(0).toUpperCase() +
            detail.evaluatedLevel.slice(1),
        }));

        await User.findOneAndUpdate(
          { email: userEmail },
          {
            $set: {
              "assessment.status": "completed",

              "assessment.level": finalLevel,

              "assessment.completedAt": new Date(),
              "assessment.details": moduleResults,
            },
          }, { new: true } 
        );
        console.log("✅ Assessment saved to database for user:", userEmail);
      } catch (dbError) {
        console.error("❌ Error saving assessment to database:", dbError);
        // Continue with response even if DB update fails
      }
    }

    return res.json({
      userEmail: userEmail || null,
      finalLevel,
      levelPredictions,
      details,
    });
  } catch (error) {
    console.error("❌ Error evaluating skills:", error);
    res.status(500).json({ error: "Failed to evaluate skills via AI" });
  }
});
// =====================================================================


// ======================= 💬 GPT Chat Route =======================
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,  // ✅ Only the key
});

console.log("🔑 OpenAI API Key exists:", !!process.env.OPENAI_API_KEY);


app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    console.log("🧠 Sending message to GPT:", message);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are a helpful AI assistant." },
        { role: "user", content: message },
      ],
      max_tokens: 150,
    });

    const reply = completion.choices?.[0]?.message?.content || "No response.";
    console.log("🤖 GPT Reply:", reply);

    res.json({ reply });
  } catch (error) {
    console.error("❌ GPT API Error:", error);
    res.status(500).json({
      error: error.message || "Failed to get GPT response.",
      details: error.response?.data || null,
    });
  }
});


// ✅ 404 Handler
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
// ======================= 💬 GPT Chat Route =======================
// ✅ Start Server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
