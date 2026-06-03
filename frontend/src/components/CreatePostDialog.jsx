import React, { useState, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Avatar,
} from '@mui/material';
import {
  Close,
  Image as ImageIcon,
  Send,
  DeleteOutline,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import './CreatePostDialog.css';

/**
 * CreatePostDialog: Modal for composing a new post with text and/or image.
 * Image is converted to base64 for storage. At least one field must be filled.
 */
const CreatePostDialog = ({ open, onClose, onPostCreated }) => {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /**
   * Handle image selection: convert file to base64 and show preview.
   */
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (JPG, PNG, GIF, etc.)');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('Image size must be less than 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target.result); // base64 string
      setImagePreview(event.target.result);
      setError('');
    };
    reader.readAsDataURL(file);
  };

  /**
   * Remove the selected image.
   */
  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  /**
   * Submit the new post to the API.
   */
  const handleSubmit = async () => {
    if (!text.trim() && !image) {
      setError('Please add some text or an image to your post.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await API.post('/posts', {
        text: text.trim() || undefined,
        image: image || undefined,
      });

      onPostCreated(res.data.post);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset form state and close the dialog.
   */
  const handleClose = () => {
    setText('');
    setImage(null);
    setImagePreview(null);
    setError('');
    onClose();
  };

  /**
   * Generate a consistent avatar color from the user's name.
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

  const canPost = text.trim() || image;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      className="create-post-dialog"
      PaperProps={{
        sx: {
          borderRadius: 3,
          background: '#161B40',
          border: '1px solid rgba(108, 99, 255, 0.15)',
          backdropFilter: 'blur(20px)',
        },
      }}
    >
      <DialogTitle className="dialog-title">
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Create Post
        </Typography>
        <IconButton onClick={handleClose} size="small" sx={{ color: 'text.secondary' }}>
          <Close />
        </IconButton>
      </DialogTitle>

      <DialogContent className="dialog-content">
        {/* Author info */}
        <Box className="dialog-author">
          <Avatar
            sx={{
              bgcolor: getAvatarColor(user?.name || ''),
              width: 40,
              height: 40,
              fontWeight: 700,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {user?.name}
          </Typography>
        </Box>

        {/* Text Input */}
        <TextField
          id="create-post-text"
          placeholder="What's on your mind?"
          multiline
          minRows={3}
          maxRows={8}
          fullWidth
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError('');
          }}
          sx={{
            mb: 2,
            '& .MuiOutlinedInput-root': {
              backgroundColor: 'rgba(26, 31, 74, 0.5)',
              fontSize: '1rem',
              lineHeight: 1.6,
            },
          }}
        />

        {/* Image Preview */}
        {imagePreview && (
          <Box className="image-preview-container fade-in">
            <img src={imagePreview} alt="Preview" className="image-preview" />
            <IconButton
              className="image-remove-btn"
              onClick={removeImage}
              size="small"
            >
              <DeleteOutline sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
        )}

        {/* Error Message */}
        {error && (
          <Typography
            variant="body2"
            sx={{ color: '#FF4757', mt: 1, fontSize: '0.85rem' }}
          >
            {error}
          </Typography>
        )}

        {/* Hidden file input */}
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleImageSelect}
          style={{ display: 'none' }}
        />
      </DialogContent>

      <DialogActions className="dialog-actions">
        <Button
          id="add-image-btn"
          startIcon={<ImageIcon />}
          onClick={() => fileInputRef.current?.click()}
          sx={{
            color: '#00D4AA',
            '&:hover': { backgroundColor: 'rgba(0, 212, 170, 0.08)' },
          }}
        >
          Add Image
        </Button>

        <Box sx={{ flex: 1 }} />

        <Button
          id="submit-post-btn"
          variant="contained"
          startIcon={
            loading ? (
              <CircularProgress size={18} color="inherit" />
            ) : (
              <Send />
            )
          }
          onClick={handleSubmit}
          disabled={!canPost || loading}
          sx={{
            background: 'linear-gradient(135deg, #6C63FF 0%, #8B85FF 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5A52E0 0%, #6C63FF 100%)',
            },
            '&.Mui-disabled': {
              background: 'rgba(108, 99, 255, 0.2)',
              color: 'rgba(255,255,255,0.3)',
            },
          }}
        >
          {loading ? 'Posting...' : 'Post'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default CreatePostDialog;
