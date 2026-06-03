import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Container,
  Typography,
  CircularProgress,
  Fab,
  Snackbar,
  Alert,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Navbar from '../components/Navbar';
import PostCard from '../components/PostCard';
import CreatePostDialog from '../components/CreatePostDialog';
import './FeedPage.css';

/**
 * FeedPage: Main social feed with infinite scroll, post creation, likes, and comments.
 */
const FeedPage = () => {
  const { user } = useAuth();

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Ref for infinite scroll observer
  const observerRef = useRef();
  const lastPostRef = useCallback(
    (node) => {
      if (loadingMore) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });

      if (node) observerRef.current.observe(node);
    },
    [loadingMore, hasMore]
  );

  /**
   * Fetch posts for the given page number.
   */
  const fetchPosts = useCallback(async (pageNum) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await API.get(`/posts?page=${pageNum}&limit=10`);

      if (pageNum === 1) {
        setPosts(res.data.posts);
      } else {
        setPosts((prev) => [...prev, ...res.data.posts]);
      }

      setHasMore(res.data.pagination.hasMore);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      showSnackbar('Failed to load posts', 'error');
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Fetch posts whenever page changes
  useEffect(() => {
    fetchPosts(page);
  }, [page, fetchPosts]);

  /**
   * Show a temporary notification at the bottom of the screen.
   */
  const showSnackbar = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  /**
   * Handle new post creation: prepend to feed.
   */
  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    showSnackbar('Post published! 🚀');
  };

  /**
   * Handle like toggle: update the specific post in-place.
   */
  const handleLike = async (postId) => {
    try {
      const res = await API.put(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? res.data.post : p))
      );
    } catch (err) {
      console.error('Like error:', err);
      showSnackbar('Failed to like post', 'error');
    }
  };

  /**
   * Handle adding a comment: update the specific post in-place.
   */
  const handleComment = async (postId, text) => {
    try {
      const res = await API.post(`/posts/${postId}/comment`, { text });
      setPosts((prev) =>
        prev.map((p) => (p._id === postId ? res.data.post : p))
      );
      showSnackbar('Comment added! 💬');
    } catch (err) {
      console.error('Comment error:', err);
      showSnackbar('Failed to add comment', 'error');
    }
  };

  return (
    <Box className="feed-page">
      <Navbar />

      <Container maxWidth="sm" sx={{ pt: 3, pb: 10 }}>
        {/* Page Header */}
        <Box className="feed-header fade-in-up">
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Social Feed
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            See what the community is sharing
          </Typography>
        </Box>

        {/* Posts */}
        {loading ? (
          <Box className="feed-loading">
            <CircularProgress sx={{ color: '#6C63FF' }} />
            <Typography variant="body2" sx={{ mt: 2, color: 'text.secondary' }}>
              Loading feed...
            </Typography>
          </Box>
        ) : posts.length === 0 ? (
          <Box className="feed-empty fade-in">
            <Typography variant="h6" sx={{ mb: 1 }}>
              No posts yet 🌌
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Be the first to share something with the community!
            </Typography>
          </Box>
        ) : (
          <>
            {posts.map((post, index) => {
              const isLast = index === posts.length - 1;
              return (
                <div
                  ref={isLast ? lastPostRef : null}
                  key={post._id}
                  className="fade-in-up"
                  style={{ animationDelay: `${Math.min(index * 0.05, 0.3)}s` }}
                >
                  <PostCard
                    post={post}
                    currentUser={user}
                    onLike={handleLike}
                    onComment={handleComment}
                  />
                </div>
              );
            })}

            {loadingMore && (
              <Box className="feed-loading-more">
                <CircularProgress size={28} sx={{ color: '#6C63FF' }} />
              </Box>
            )}

            {!hasMore && posts.length > 0 && (
              <Box className="feed-end fade-in">
                <Typography variant="body2" sx={{ color: 'text.muted' }}>
                  ✨ You've seen all posts
                </Typography>
              </Box>
            )}
          </>
        )}
      </Container>

      {/* Floating Action Button – Create Post */}
      <Fab
        id="create-post-fab"
        color="primary"
        className="feed-fab"
        onClick={() => setCreateOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 60,
          height: 60,
          background: 'linear-gradient(135deg, #6C63FF 0%, #8B85FF 100%)',
          boxShadow: '0 6px 24px rgba(108, 99, 255, 0.4)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5A52E0 0%, #6C63FF 100%)',
            boxShadow: '0 8px 32px rgba(108, 99, 255, 0.55)',
            transform: 'scale(1.08)',
          },
          transition: 'all 0.25s ease',
        }}
      >
        <Add sx={{ fontSize: 28 }} />
      </Fab>

      {/* Create Post Dialog */}
      <CreatePostDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onPostCreated={handlePostCreated}
      />

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 2, width: '100%' }}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default FeedPage;
