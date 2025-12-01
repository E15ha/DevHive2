// models/Blog.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

/** Recursive subheading (H3/H4/...) */
const SubheadingSchema = new Schema(
  {
    heading: { type: String, default: '', trim: true },
    text: { type: String, default: '' },
    image: { type: String, default: '' }, // optional per-subheading image URL/path
    imagePosition: {
      type: String,
      enum: ['before', 'after', 'left', 'right', ''],
      default: 'after',
    },
    children: { type: [/* self-ref below */], default: [] },
  },
  { _id: false }
);
// self-reference
SubheadingSchema.add({ children: [SubheadingSchema] });

/** Section (H2) */
const SectionSchema = new Schema(
  {
    heading: { type: String, default: '', trim: true },
    image: { type: String, default: '' }, // section-level image URL/path
    imagePosition: {
      type: String,
      enum: ['before', 'after', 'left', 'right', ''],
      default: 'after',
    },

    // NEW: structured subheadings (objects, recursive)
    subheadings: { type: [SubheadingSchema], default: [] },

    // LEGACY: combined paragraph (optional; keep if old FE still sends it)
    text: { type: String, default: '' },
  },
  { _id: false }
);

const BlogSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' }, // intro
    excerpt: { type: String, default: '' },
    tag: { type: String, default: 'Blog' },
    author: { type: String, default: 'DevHive' },
    slug: { type: String, index: true, unique: false, sparse: true },
    mainImage: { type: String, default: '' }, // file URL/path
    sections: { type: [SectionSchema], default: [] },
    conclusion: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Blog', BlogSchema);
