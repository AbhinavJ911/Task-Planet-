import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  Typography,
  Avatar,
  Box,
  IconButton,
  TextField,
  Button,
  Collapse,
  Divider,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  FavoriteBorder,
  Favorite,
  ChatBubbleOutline,
  Send,
  ExpandMore,
  ExpandLess,
  AccessTime,
} from '@mui/icons-material';
import './PostCard.css';

/**
 * PostCard: Individual post component displaying author info, content (text/image),
 * like button with count, and expandable comments section.
 */
const PostCard = ({ post, currentUser, onLike, onComment }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);

  // Check if the current user has already liked this post
  const isLiked = post.likes?.some(
    (like) => like.user === currentUser?.id || like.user === currentUser?._id
  );

  /**
   * Generate a consistent avatar color based on the name string.
   */
  const getAvatarColor = (name) => {
    const colors = [
      '#6C63FF', '#FF6B9D', '#00D4AA', '#FFA726',
      '#AB47BC', '#26C6DA', '#EF5350', '#66BB6A',
    ];
    let hash = 0;
    for (let i = 0; i < (name || '').length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  /**
   * Format a date string into a human-readable relative time.
   */
  const formatTime = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const handleLike = () => {
    // Trigger heart animation
    setLiked(true);
    setTimeout(() => setLiked(false), 600);
    onLike(post._id);
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSubmitting(true);
    await onComment(post._id, commentText.trim());
    setCommentText('');
    setSubmitting(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleComment();
    }
  };

  const authorName = post.author?.name || 'Unknown';
  const authorInitial = authorName.charAt(0).toUpperCase();

  return (
    <Card className="post-card" elevation={0}>
      {/* ── Author Header ── */}
      <Box className="post-header">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Avatar
            sx={{
              bgcolor: getAvatarColor(authorName),
              width: 42,
              height: 42,
              fontSize: '1rem',
              fontWeight: 700,
              boxShadow: `0 2px 8px ${getAvatarColor(authorName)}40`,
            }}
          >
            {authorInitial}
          </Avatar>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, lineHeight: 1.3 }}
            >
              {authorName}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <AccessTime sx={{ fontSize: 13, color: 'text.secondary' }} />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {formatTime(post.createdAt)}
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>

      {/* ── Post Content ── */}
      <CardContent sx={{ pt: 0, pb: 1 }}>
        {post.text && (
          <Typography
            variant="body1"
            sx={{
              mb: post.image ? 2 : 0,
              lineHeight: 1.7,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
            }}
          >
            {post.text}
          </Typography>
        )}

        {post.image && (
          <Box className="post-image-container">
            <img
              src={post.image}
              alt="Post content"
              className="post-image"
              loading="lazy"
            />
          </Box>
        )}
      </CardContent>

      {/* ── Like & Comment Counts ── */}
      <Box className="post-stats">
        {post.likes?.length > 0 && (
          <Tooltip
            title={post.likes.map((l) => l.username).join(', ')}
            arrow
            placement="top"
          >
            <Typography
              variant="caption"
              className="post-stat-item"
              sx={{ color: 'text.secondary', cursor: 'pointer' }}
            >
              ❤️ {post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}
            </Typography>
          </Tooltip>
        )}
        {post.comments?.length > 0 && (
          <Typography
            variant="caption"
            className="post-stat-item"
            sx={{ color: 'text.secondary', cursor: 'pointer' }}
            onClick={() => setShowComments(!showComments)}
          >
            💬 {post.comments.length}{' '}
            {post.comments.length === 1 ? 'comment' : 'comments'}
          </Typography>
        )}
      </Box>

      <Divider sx={{ borderColor: 'rgba(108, 99, 255, 0.08)' }} />

      {/* ── Action Buttons ── */}
      <CardActions className="post-actions">
        <Button
          id={`like-btn-${post._id}`}
          className={`post-action-btn ${isLiked ? 'liked' : ''} ${liked ? 'heart-animate' : ''}`}
          startIcon={
            isLiked ? (
              <Favorite sx={{ color: '#FF6B9D' }} />
            ) : (
              <FavoriteBorder />
            )
          }
          onClick={handleLike}
          sx={{
            flex: 1,
            color: isLiked ? '#FF6B9D' : 'text.secondary',
            '&:hover': {
              backgroundColor: 'rgba(255, 107, 157, 0.08)',
              color: '#FF6B9D',
            },
          }}
        >
          {isLiked ? 'Liked' : 'Like'}
        </Button>

        <Button
          id={`comment-toggle-${post._id}`}
          className="post-action-btn"
          startIcon={<ChatBubbleOutline />}
          onClick={() => setShowComments(!showComments)}
          sx={{
            flex: 1,
            color: 'text.secondary',
            '&:hover': {
              backgroundColor: 'rgba(108, 99, 255, 0.08)',
              color: '#6C63FF',
            },
          }}
        >
          Comment
        </Button>
      </CardActions>

      {/* ── Comments Section (collapsible) ── */}
      <Collapse in={showComments} timeout="auto" unmountOnExit>
        <Divider sx={{ borderColor: 'rgba(108, 99, 255, 0.08)' }} />
        <Box className="post-comments">
          {/* Existing Comments */}
          {post.comments?.map((comment, idx) => (
            <Box key={comment._id || idx} className="comment-item fade-in">
              <Avatar
                sx={{
                  bgcolor: getAvatarColor(comment.username),
                  width: 30,
                  height: 30,
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}
              >
                {comment.username?.charAt(0)?.toUpperCase()}
              </Avatar>
              <Box className="comment-bubble">
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 600, color: 'text.primary' }}
                >
                  {comment.username}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.25 }}>
                  {comment.text}
                </Typography>
              </Box>
            </Box>
          ))}

          {/* Add Comment Input */}
          <Box className="comment-input-row">
            <Avatar
              sx={{
                bgcolor: getAvatarColor(currentUser?.name || ''),
                width: 30,
                height: 30,
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              {currentUser?.name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <TextField
              id={`comment-input-${post._id}`}
              placeholder="Write a comment..."
              size="small"
              fullWidth
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={submitting}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 6,
                  backgroundColor: 'rgba(26, 31, 74, 0.6)',
                  fontSize: '0.875rem',
                },
              }}
            />
            <IconButton
              id={`comment-send-${post._id}`}
              onClick={handleComment}
              disabled={!commentText.trim() || submitting}
              size="small"
              sx={{
                color: commentText.trim() ? '#6C63FF' : 'text.muted',
                '&:hover': { backgroundColor: 'rgba(108, 99, 255, 0.1)' },
              }}
            >
              <Send sx={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>
      </Collapse>
    </Card>
  );
};

export default PostCard;
