import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Avatar,
  Chip,
} from '@mui/material';
import { RocketLaunch, Logout } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

/**
 * Navbar: Top navigation bar with brand logo and user profile/logout.
 */
const Navbar = () => {
  const { user, logout } = useAuth();

  /**
   * Generate a consistent avatar color based on the user's name.
   */
  const getAvatarColor = (name) => {
    const colors = [
      '#6C63FF', '#FF6B9D', '#00D4AA', '#FFA726',
      '#AB47BC', '#26C6DA', '#EF5350', '#66BB6A',
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      className="navbar"
      sx={{
        background: 'rgba(10, 14, 39, 0.85)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(108, 99, 255, 0.12)',
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between', maxWidth: 900, width: '100%', mx: 'auto' }}>
        {/* Brand */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box className="navbar-logo">
            <RocketLaunch sx={{ fontSize: 22, color: '#fff' }} />
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 800,
              background: 'linear-gradient(135deg, #EEEEFF 0%, #8B85FF 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.3px',
            }}
          >
            TaskPlanet Pro
          </Typography>
        </Box>

        {/* User Info & Logout */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Chip
            avatar={
              <Avatar
                sx={{
                  bgcolor: getAvatarColor(user?.name || ''),
                  width: 28,
                  height: 28,
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase()}
              </Avatar>
            }
            label={user?.name}
            variant="outlined"
            sx={{
              borderColor: 'rgba(108, 99, 255, 0.25)',
              color: 'text.primary',
              '& .MuiChip-label': { fontWeight: 500 },
              display: { xs: 'none', sm: 'flex' },
            }}
          />
          <Button
            id="logout-btn"
            onClick={logout}
            startIcon={<Logout />}
            size="small"
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: '#FF4757',
                backgroundColor: 'rgba(255, 71, 87, 0.08)',
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
