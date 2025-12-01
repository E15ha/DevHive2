// Models/Todo.js
const mongoose = require("mongoose");
const { Schema } = mongoose;

const TodoSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", index: true, required: true },
    text: { type: String, required: true, trim: true },
    done: { type: Boolean, default: false },
    order: { type: Number, default: 0 }, // future: drag/reorder
  },
  { timestamps: true }
);

TodoSchema.index({ user: 1, order: 1 });

module.exports = mongoose.models.Todo || mongoose.model("Todo", TodoSchema);
