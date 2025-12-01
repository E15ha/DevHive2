const Blog = require('../Models/Blog');
const mongoose = require('mongoose');

/* -------------------- Helpers -------------------- */

// normalize to a public path under /uploads
const normalizePublicPath = (p) => {
  if (!p) return null;
  let s = String(p).trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(s)) return s;             // absolute URL already
  if (!s.includes('/')) s = `/uploads/blogs/${s}`;    // filename only -> default folder
  const idx = s.indexOf('/uploads/');
  if (idx !== -1) s = s.slice(idx);
  if (!s.startsWith('/')) s = '/' + s;
  return s;
};

// multer.fields: files accessible via req.files[fieldname][]
const getFileByField = (req, fieldname, index = 0) => {
  const arr = req.files?.[fieldname];
  if (!arr || !arr[index]) return null;
  const f = arr[index];
  const raw = f.path || f.filename;
  return normalizePublicPath(raw);
};

const toAbsoluteUrl = (req, publicPath) => {
  if (!publicPath) return null;
  const proto = req.get('x-forwarded-proto') || req.protocol;
  const host  = req.get('x-forwarded-host')  || req.get('host');
  const base  = process.env.BASE_URL || `${proto}://${host}`;
  return `${base}${publicPath}`;
};

const parseSections = (raw) => {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); }
    catch { throw new Error('Invalid sections JSON'); }
  }
  throw new Error('Unsupported sections payload');
};

// basic slugify (server-side backup)
const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// guard invalid ids
const validId = (id) => mongoose.isValidObjectId(id);

/* -------------------- NEW: deep normalizers -------------------- */

// normalize one subheading node recursively
const normalizeSubNode = (node = {}) => ({
  heading: (node.heading || '').trim(),
  text: (node.text || '').trim(),
  image: normalizePublicPath(node.image || null),
  imagePosition: node.imagePosition || 'after',
  children: Array.isArray(node.children)
    ? node.children.map(normalizeSubNode)
    : [],
});

// build sections array with index-aligned sectionImages[]
const buildSections = (parsedSections = [], sectionFiles = []) => {
  return parsedSections.map((section, i) => {
    const normalized = {
      heading: (section.heading || '').trim(),
      image: normalizePublicPath(sectionFiles[i]?.path || section.image || null),
      imagePosition: section.imagePosition || 'after',
      text: section.text || '', // legacy support (optional)
      subheadings: Array.isArray(section.subheadings)
        ? section.subheadings.map(normalizeSubNode)
        : [],
    };
    return normalized;
  });
};

// hydrate subheadings recursively (add public + absolute URLs)
const hydrateSubNode = (req, node = {}) => {
  const img = normalizePublicPath(node.image);
  const imgUrl = toAbsoluteUrl(req, img);
  return {
    ...node,
    image: img,
    imageUrl: imgUrl,
    children: Array.isArray(node.children)
      ? node.children.map((c) => hydrateSubNode(req, c))
      : [],
  };
};

// unify output shape (with normalized + absolute URLs) – deep for subheadings too
const hydrate = (req, doc) => {
  const b = doc.toObject ? doc.toObject() : doc;

  const mainImage    = normalizePublicPath(b.mainImage);
  const mainImageUrl = toAbsoluteUrl(req, mainImage);

  const sections = (b.sections || []).map((s) => {
    const img    = normalizePublicPath(s.image);
    const imgUrl = toAbsoluteUrl(req, img);
    return {
      ...s,
      image: img,
      imageUrl: imgUrl,
      subheadings: Array.isArray(s.subheadings)
        ? s.subheadings.map((n) => hydrateSubNode(req, n))
        : [],
    };
  });

  return { ...b, mainImage, mainImageUrl, sections };
};

/* ------------------- Create ------------------- */
exports.addBlog = async (req, res) => {
  try {
    const {
      title,
      description = '',
      excerpt = '',
      tag = 'Blog',
      author = 'DevHive',
      slug,               // optional manual
      sections,
      conclusion = '',
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    let parsedSections = [];
    try {
      parsedSections = parseSections(sections);
    } catch (e) {
      return res.status(400).json({ message: e.message });
    }

    // files
    const mainImage = getFileByField(req, 'mainImage', 0);
    const sectionFiles = req.files?.['sectionImages'] || [];

    // map sections + deep subheadings
    const updatedSections = buildSections(parsedSections, sectionFiles);

    const finalSlug = slug && String(slug).trim() ? slugify(slug) : slugify(title);

    const newBlog = await Blog.create({
      title: title.trim(),
      description,
      excerpt,
      tag,
      author,
      slug: finalSlug,
      mainImage,
      sections: updatedSections,
      conclusion,
    });

    res
      .status(201)
      .json({ message: 'Blog created successfully', blog: hydrate(req, newBlog) });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/* ------------------- List (pagination + filters) ------------------- */
// GET /api/blogs?search=nextjs&tag=Frontend&page=1&limit=12
exports.getAllBlogs = async (req, res) => {
  try {
    const page   = Math.max(parseInt(req.query.page  || '1', 10), 1);
    const limit  = Math.min(Math.max(parseInt(req.query.limit || '20', 10), 1), 100);
    const search = (req.query.search || '').trim();
    const tag    = (req.query.tag || '').trim();

    const q = {};
    if (search) {
      q.$or = [
        { title:       { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { excerpt:     { $regex: search, $options: 'i' } },
        { author:      { $regex: search, $options: 'i' } },
      ];
    }
    if (tag) q.tag = tag;

    const total = await Blog.countDocuments(q);
    const rows  = await Blog.find(q)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      page, limit, total,
      results: rows.map((r) => hydrate(req, r)),
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/* ------------------- Get by ID ------------------- */
exports.getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ message: 'Invalid blog id' });

    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    res.status(200).json(hydrate(req, blog));
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/* ------------------- Get by Slug ------------------- */
exports.getBlogBySlug = async (req, res) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.status(200).json(hydrate(req, blog));
  } catch (error) {
    console.error('Error fetching blog by slug:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/* ------------------- Update ------------------- */
exports.updateBlog = async (req, res) => {
  try {
    const blogId = req.params.id;
    if (!validId(blogId)) return res.status(400).json({ message: 'Invalid blog id' });

    const {
      title,
      description,
      excerpt,
      tag,
      author,
      slug,
      sections,
      conclusion,
    } = req.body;

    let parsedSections;
    try {
      parsedSections = sections !== undefined ? parseSections(sections) : undefined;
    } catch (e) {
      return res.status(400).json({ message: e.message });
    }

    const existingBlog = await Blog.findById(blogId);
    if (!existingBlog) return res.status(404).json({ message: 'Blog not found' });

    // images
    const mainImage = getFileByField(req, 'mainImage', 0);
    if (mainImage) existingBlog.mainImage = mainImage;

    if (title !== undefined)       existingBlog.title = String(title).trim();
    if (description !== undefined) existingBlog.description = description;
    if (excerpt !== undefined)     existingBlog.excerpt = excerpt;
    if (tag !== undefined)         existingBlog.tag = tag;
    if (author !== undefined)      existingBlog.author = author;
    if (slug !== undefined)        existingBlog.slug = slug ? slugify(slug) : slugify(existingBlog.title);
    if (conclusion !== undefined)  existingBlog.conclusion = conclusion;

    if (parsedSections !== undefined) {
      const sectionFiles = req.files?.['sectionImages'] || [];
      existingBlog.sections = buildSections(parsedSections, sectionFiles);
    }

    await existingBlog.save();
    res
      .status(200)
      .json({ message: 'Blog updated successfully', blog: hydrate(req, existingBlog) });
  } catch (error) {
    console.error('Error updating blog:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/* ------------------- Delete ------------------- */
exports.deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validId(id)) return res.status(400).json({ message: 'Invalid blog id' });

    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.status(200).json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
