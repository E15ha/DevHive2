const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { Schema } = mongoose;

/* -------- Module-wise breakdown -------- */
const ModuleResultSchema = new Schema(
  {
    module: { type: String, required: true, trim: true }, // e.g. "HTML"
    innerLevel: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      required: true,
    },
  },
  { _id: false }
);

const AssessmentSchema = new Schema(
  {
    status: {
      type: String,
      enum: ["not_started", "in_progress", "completed"],
      default: "not_started",
    },
    score: { type: Number, default: null },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced"],
      default: null,
    },
    completedAt: { type: Date, default: null },
    details: { type: [ModuleResultSchema], default: [] },
  },
  { _id: false }
);
const blockedDomains = new Set([
  "mailinator.com",
  "10minutemail.com",
  "temp-mail.org",
  "guerrillamail.com",
  "throwawaymail.com",
]);


/* ------------------ User ----------------- */
const UserSchema = new Schema(
  {
    name: { type: String, trim: true },
    firstName: { type: String, trim: true },
    lastName: { type: String, trim: true },

     email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      immutable: true,
      validate: [
        {
          // Rule 1: Sahi email format hona chahiye
          validator: function (email) {
            return /^\S+@\S+\.\S+$/.test(email);
          },
          message: "Please enter a valid email address.",
        },
        {
          // <-- NEW: Rule 2: Disposable/Junk domains ko block karein
          validator: function (email) {
            const domain = email.split("@")[1]; // email ka domain nikalein (e.g., gmail.com)
            return !blockedDomains.has(domain.toLowerCase()); // Check karein ke domain blocked list mein toh nahi
          },
          message: "Disposable email addresses are not allowed. Please use a permanent email.",
        },
      ],
    },
    phone: { type: String, trim: true },
    department: { type: String, trim: true },
    employeeId: { type: String, trim: true },

    bio: { type: String },
    avatar: { type: String },

    permissions: { type: [String], default: [] },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
      // ✅ YAHAN UPDATE KIYA GAYA HAI: Nayi policy ke mutabiq
      validate: {
        validator: function (pass) {
          // Rule 1: Minimum 8 characters
          if (pass.length < 8) return false;

          // Rule 2, 3, 4, 5: At least 1 lowercase, 1 uppercase, 1 number, 1 special char
          const capital = /[A-Z]/.test(pass);
          const small = /[a-z]/.test(pass);
          const numeric = /[0-9]/.test(pass);
          const specialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pass);
          
          return capital && small && numeric && specialChar;
        },
        message: "Password must be at least 8 characters long, and contain at least 1 uppercase letter, 1 lowercase letter, 1 number, and 1 special character.",
      },
    },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
isEmailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: {
      type: String,
      select: false,
    },
    assessment: {
      type: AssessmentSchema,
      default: () => ({}),
    },
    totalActiveSeconds: {
      type: Number,
      default: 0,
    },
    currentStreak: {
      type: Number,
      default: 0,
    },

    // 3. Streak ko track karne ke liye
    lastActivityDate: {
      type: String, // e.g., "2025-11-10"
      default: null,
    },

    // 4. Profile Card ke "Badges" ke liye
    badges: {
      type: [String], // e.g., ["streak_7_days", "first_project"]
      default: [],
    },
    
    // 5. Profile Card ke "Skill Level %" ke liye
    progress: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

/* ------------------ Security Hooks ----------------- */

// Hash password before save
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Hash password if updated via findOneAndUpdate
UserSchema.pre("findOneAndUpdate", async function (next) {
  const update = this.getUpdate();
  if (update.password || (update.$set && update.$set.password)) {
    const newPass = update.password || update.$set.password;
    const hashed = await bcrypt.hash(newPass, 10);
    if (update.password) update.password = hashed;
    if (update.$set) update.$set.password = hashed;
  }
  next();
});

// Compare password method
UserSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

/* ------------------ Output Cleanup ----------------- */
UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

const UserModel =
  mongoose.models.User || mongoose.model("User", UserSchema);

module.exports = UserModel;