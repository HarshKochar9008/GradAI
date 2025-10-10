import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  Badge,
} from '@mui/material';
import {
  ChevronLeft,
  ChevronRight,
  Person,
  Settings,
  Logout,
  TollTwoTone,
  Cloud,
  Notifications,
} from '@mui/icons-material';
import { logoutUser } from '../store/slices/authSlice';

const Header = ({ user, onToggleSidebar, sidebarOpen }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const dispatch = useDispatch();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const { unreadCount } = useSelector((state) => state.notifications);

  const handleLogout = () => {
    dispatch(logoutUser());
    setAnchorEl(null);
  };

  const handleMenuClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar 
      position="fixed" 
      sx={{ 
        zIndex: theme.zIndex.drawer + 1,
        bgcolor: '#ffffff',
        color: '#374151',
        boxShadow: 'none',
        borderBottom: '1px solid #f3f4f6',
        height: '64px',
      }}
    >
      <Toolbar sx={{ minHeight: '64px !important', px: 3 }}>
        {/* Left side */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            onClick={onToggleSidebar}
            edge="start"
            sx={{ 
              mr: 1,
              color: '#6b7280',
              '&:hover': { bgcolor: '#f9fafb' }
            }}
          >
            {sidebarOpen ? <ChevronLeft /> : <ChevronRight />}
          </IconButton>
          
          <Typography 
            variant="h6" 
            component="h1" 
            sx={{ 
              fontWeight: 600,
              color: '#374151',
              fontSize: '1.125rem'
            }}
          >
            AI Chat
          </Typography>
        </Box>

        {/* Right side */}
        <Box sx={{ flexGrow: 1 }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          
          {/* Credits */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <TollTwoTone sx={{ fontSize: 20, color: '#6b7280' }} />
            <Typography variant="body2" sx={{ color: '#6b7280', fontWeight: 500 }}>
              1,250
            </Typography>
          </Box>

          {/* Notifications */}
          <IconButton sx={{ color: '#6b7280', '&:hover': { bgcolor: '#f9fafb' } }}>
            <Badge 
              badgeContent={unreadCount || 1} 
              color="primary"
              sx={{
                '& .MuiBadge-badge': {
                  bgcolor: '#3b82f6',
                  color: '#ffffff',
                  fontSize: '0.75rem',
                  minWidth: '16px',
                  height: '16px',
                }
              }}
            >
              <Notifications sx={{ fontSize: 20 }} />
            </Badge>
          </IconButton>

          {/* User menu */}
          <Box
            onClick={handleMenuClick}
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              cursor: 'pointer',
              px: 1,
              py: 0.5,
              borderRadius: 1,
              '&:hover': { bgcolor: '#f9fafb' }
            }}
          >
            <Avatar
              src={user?.avatar_url}
              sx={{ 
                width: 32, 
                height: 32,
                bgcolor: '#3b82f6',
                fontSize: '0.875rem',
                fontWeight: 500,
              }}
            >
              {user?.avatar_url ? null : `${user?.first_name?.[0]}${user?.last_name?.[0]}`}
            </Avatar>
            {!isMobile && (
              <Typography variant="body2" sx={{ fontWeight: 500, color: '#374151' }}>
                {user?.first_name} {user?.last_name}
              </Typography>
            )}
            <Box sx={{ color: '#9ca3af' }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                <path d="M4.427 7.427l3.396 3.396a.25.25 0 00.354 0l3.396-3.396A.25.25 0 0011.396 7H4.604a.25.25 0 00-.177.427z"/>
              </svg>
            </Box>
          </Box>

          {/* Dropdown menu */}
          <Menu
            anchorEl={anchorEl}
            open={open}
            onClose={handleMenuClose}
            onClick={handleMenuClose}
            PaperProps={{
              elevation: 8,
              sx: {
                mt: 1,
                minWidth: 200,
                borderRadius: 2,
                border: '1px solid #e5e7eb',
                '& .MuiMenuItem-root': {
                  px: 2,
                  py: 1,
                  '&:hover': { bgcolor: '#f9fafb' }
                },
              },
            }}
            transformOrigin={{ horizontal: 'right', vertical: 'top' }}
            anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          >
            <MenuItem onClick={handleMenuClose}>
              <ListItemIcon>
                <Person fontSize="small" sx={{ color: '#6b7280' }} />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ color: '#374151' }}>Profile</Typography>
              </ListItemText>
            </MenuItem>
            <MenuItem onClick={handleMenuClose}>
              <ListItemIcon>
                <Settings fontSize="small" sx={{ color: '#6b7280' }} />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ color: '#374151' }}>Settings</Typography>
              </ListItemText>
            </MenuItem>
            <MenuItem onClick={handleLogout}>
              <ListItemIcon>
                <Logout fontSize="small" sx={{ color: '#6b7280' }} />
              </ListItemIcon>
              <ListItemText>
                <Typography variant="body2" sx={{ color: '#374151' }}>Sign out</Typography>
              </ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
