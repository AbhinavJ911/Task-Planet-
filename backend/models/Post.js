const mongoose = require('mongoose');

/**
 * Comment Sub-Schema
 * Embedded within each post to store individual comments.
 */
const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text is required'],
      trim: true,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Like Sub-Schema
 * Tracks which users have liked a post, along with their display name.
 */
const likeSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
});

/**
 * Post Schema
 * Stores social posts with optional text and/or image content.
 * At least one of text or image must be provided (enforced via pre-validate hook).
 * Likes and comments are stored as embedded arrays for efficient retrieval.
 */
const postSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      trim: true,
      maxlength: [2000, 'Post text cannot exceed 2000 characters'],
    },
    image: {
      type: String, // Base64-encoded image data
    },
    likes: [likeSchema],
    comments: [commentSchema],
  },
  {
    timestamps: true,
  }
);

/**
 * Pre-validate hook: Ensure at least one of text or image is provided.
 * A post cannot be completely empty.
 */
postSchema.pre('validate', function (next) {
  if (!this.text && !this.image) {
    this.invalidate('text', 'A post must contain either text or an image.');
  }
  next();
});

/**
 * Virtual field: Compute total likes count without transferring the full array.
 */
postSchema.virtual('likesCount').get(function () {
  return this.likes.length;
});

/**
 * Virtual field: Compute total comments count.
 */
postSchema.virtual('commentsCount').get(function () {
  return this.comments.length;
});

// Ensure virtuals are included when converting to JSON or Object
postSchema.set('toJSON', { virtuals: true });
postSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Post', postSchema);
