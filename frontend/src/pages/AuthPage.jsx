import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
  IconButton,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  RocketLaunch,
  PersonAdd,
  Login,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import './AuthPage.css';

/**
 * AuthPage: Combined login/signup page with animated transitions.
 * The `isSignup` prop determines which form to render.
 */
const AuthPage = ({ isSignup = false }) => {
  const navigate = useNavigate();
  const { login, signup } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        if (!formData.name.trim()) {
          setError('Please enter your name.');
          setLoading(false);
          return;
        }
        await signup(formData.name, formData.email, formData.password);
      } else {
        await login(formData.email, formData.password);
      }
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Failed to ${isSignup ? 'sign up' : 'log in'}. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box className="auth-page">
      {/* Animated background orbs */}
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />
      <div className="auth-bg-orb auth-bg-orb-3" />

      <Box className="auth-container fade-in-up">
        {/* Brand Logo */}
        <Box className="auth-brand">
          <Box className="auth-logo-circle">
            <RocketLaunch sx={{ fontSize: 36, color: '#fff' }} />
          </Box>
          <Typography variant="h4" className="auth-title">
            Task Planet Pro
          </Typography>
          <Typography variant="body2" className="auth-subtitle">
            {isSignup
              ? 'Join our community and share your thoughts'
              : 'Welcome back! Sign in to continue'}
          </Typography>
        </Box>

        {/* Auth Card */}
        <Card className="auth-card" elevation={0}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h5" sx={{ mb: 3, textAlign: 'center' }}>
              {isSignup ? 'Create Account' : 'Sign In'}
            </Typography>

            {error && (
              <Alert
                severity="error"
                sx={{ mb: 2, borderRadius: 2 }}
                onClose={() => setError('')}
              >
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              {isSignup && (
                <TextField
                  id="signup-name"
                  name="name"
                  label="Full Name"
                  fullWidth
                  value={formData.name}
                  onChange={handleChange}
                  sx={{ mb: 2.5 }}
                  autoComplete="name"
                  autoFocus={isSignup}
                />
              )}

              <TextField
                id="auth-email"
                name="email"
                label="Email Address"
                type="email"
                fullWidth
                value={formData.email}
                onChange={handleChange}
                sx={{ mb: 2.5 }}
                autoComplete="email"
                autoFocus={!isSignup}
                required
              />

              <TextField
                id="auth-password"
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                fullWidth
                value={formData.password}
                onChange={handleChange}
                sx={{ mb: 3 }}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        size="small"
                        sx={{ color: 'text.secondary' }}
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                id="auth-submit-btn"
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : isSignup ? (
                    <PersonAdd />
                  ) : (
                    <Login />
                  )
                }
                sx={{
                  py: 1.5,
                  fontSize: '1rem',
                  background: 'linear-gradient(135deg, #6C63FF 0%, #8B85FF 100%)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #5A52E0 0%, #6C63FF 100%)',
                  },
                }}
              >
                {loading
                  ? 'Please wait...'
                  : isSignup
                  ? 'Create Account'
                  : 'Sign In'}
              </Button>
            </form>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                <Link
                  to={isSignup ? '/login' : '/signup'}
                  style={{ color: '#6C63FF', fontWeight: 600 }}
                >
                  {isSignup ? 'Sign In' : 'Sign Up'}
                </Link>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default AuthPage;
