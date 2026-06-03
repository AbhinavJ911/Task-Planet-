const express = require('express');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

const router = express.Router();

// ─── GET /api/posts ────────────────────────────────────────────────────────────
// Fetch paginated posts in reverse chronological order (newest first).
// Query params: page (default 1), limit (default 10)
router.get('/', auth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Count total posts for pagination metadata
    const totalPosts = await Post.countDocuments();
    const totalPages = Math.ceil(totalPosts / limit);

    // Fetch posts with author details populated
    const posts = await Post.find()
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      posts,
      pagination: {
        currentPage: page,
        totalPages,
        totalPosts,
        hasMore: page < totalPages,
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching posts.',
    });
  }
});

// ─── POST /api/posts ───────────────────────────────────────────────────────────
// Create a new post. Requires at least text or image.
// Accepts JSON body with { text, image } where image is a base64-encoded string.
router.post('/', auth, async (req, res) => {
  try {
    const { text, image } = req.body;

    // Validate: at least one of text or image is required
    if (!text && !image) {
      return res.status(400).json({
        success: false,
        message: 'A post must contain either text or an image.',
      });
    }

    const post = new Post({
      author: req.user._id,
      text: text || undefined,
      image: image || undefined,
    });

    await post.save();

    // Populate the author field before returning the response
    await post.populate('author', 'name email');

    res.status(201).json({
      success: true,
      message: 'Post created successfully!',
      post,
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating post.',
    });
  }
});

// ─── PUT /api/posts/:id/like ───────────────────────────────────────────────────
// Toggle like on a post. If the user has already liked it, the like is removed.
router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    // Check if the user has already liked this post
    const existingLikeIndex = post.likes.findIndex(
      (like) => like.user.toString() === req.user._id.toString()
    );

    if (existingLikeIndex > -1) {
      // Unlike: remove the existing like
      post.likes.splice(existingLikeIndex, 1);
    } else {
      // Like: add a new like entry
      post.likes.push({
        user: req.user._id,
        username: req.user.name,
      });
    }

    await post.save();
    await post.populate('author', 'name email');

    res.json({
      success: true,
      post,
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while liking post.',
    });
  }
});

// ─── POST /api/posts/:id/comment ───────────────────────────────────────────────
// Add a comment to a post. Stores the commenter's user ID and display name.
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Comment text is required.',
      });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.',
      });
    }

    post.comments.push({
      user: req.user._id,
      username: req.user.name,
      text: text.trim(),
    });

    await post.save();
    await post.populate('author', 'name email');

    res.json({
      success: true,
      post,
    });
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while commenting.',
    });
  }
});

module.exports = router;
