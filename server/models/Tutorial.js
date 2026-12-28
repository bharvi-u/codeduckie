const mongoose = require("mongoose");

const chapterSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
});

const tutorialSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // e.g. "java", "nodejs"
    title: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["backend", "frontend", "database"],
    },
    description: { type: String, required: true },
    chapters: [chapterSchema],
  },
  { timestamps: true }
);

const Tutorial = mongoose.model("Tutorial", tutorialSchema);
module.exports = Tutorial;