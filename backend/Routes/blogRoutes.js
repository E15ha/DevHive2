// routes/blogRoutes.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const upload = require('../Middlewares/upload');

const {
  addBlog,
  getAllBlogs,
  getBlogById,
  updateBlog,
  deleteBlog,
  getBlogBySlug,
} = require('../Controllers/blogController');

/* ------------------ helpers ------------------ */
const asyncWrap = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Normalize common query params (page/limit) to avoid NaN issues
router.use((req, _res, next) => {
  if (req.query.page && isNaN(+req.query.page)) req.query.page = '1';
  if (req.query.limit && isNaN(+req.query.limit)) req.query.limit = '20';
  next();
});

// Validate MongoId to avoid CastError in controllers
router.param('id', (req, res, next, val) => {
  if (!mongoose.Types.ObjectId.isValid(val)) {
    return res.status(400).json({ message: 'Invalid blog id' });
  }
  next();
});

/* --------------- Preflight (optional, helpful) --------------- */
router.options('/', (_req, res) => res.sendStatus(200));
router.options('/:id', (_req, res) => res.sendStatus(200));
router.options('/slug/:slug', (_req, res) => res.sendStatus(200));

/* --------------- Create (multipart) --------------- */
// POST /api/blogs
router.post(
  '/',
  upload.fields([
    { name: 'mainImage', maxCount: 1 },
    { name: 'sectionImages', maxCount: 50 },
  ]),
  asyncWrap(addBlog)
);

/* --------------- Read list (with pagination/search) --------------- */
// GET /api/blogs?search=react&tag=Frontend&page=1&limit=12
router.get('/', asyncWrap(getAllBlogs));

/* --------------- Read by slug (place BEFORE :id) --------------- */
// GET /api/blogs/slug/my-first-post
router.get('/slug/:slug', asyncWrap(getBlogBySlug));

/* --------------- Read by id --------------- */
// GET /api/blogs/65f...c2
router.get('/:id', asyncWrap(getBlogById));

/* --------------- Update (multipart) --------------- */
// PUT /api/blogs/:id
router.put(
  '/:id',
  upload.fields([
    { name: 'mainImage', maxCount: 1 },
    { name: 'sectionImages', maxCount: 50 },
  ]),
  asyncWrap(updateBlog)
);

router.delete('/:id', asyncWrap(deleteBlog));

module.exports = router;
 