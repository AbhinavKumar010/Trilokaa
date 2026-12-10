import { useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  InputBase,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AccountCircle as AccountIcon,
  Close as CloseIcon,
  Explore as ExploreIcon,
  Home as HomeIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  Search as SearchIcon,
  Subscriptions as SubscriptionsIcon,
  VideoCall as VideoCallIcon,
  VideoLibrary as LibraryIcon,
} from '@mui/icons-material';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const navigationItems = [
  { label: 'Home', to: '/', icon: <HomeIcon /> },
  { label: 'Explore', to: '/trending', icon: <ExploreIcon /> },
  { label: 'Subscriptions', to: '/subscriptions', icon: <SubscriptionsIcon /> },
  { label: 'Library', to: '/library', icon: <LibraryIcon /> },
];

const isActiveRoute = (pathname, to) =>
  to === '/' ? pathname === '/' : pathname.startsWith(to);

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountAnchor, setAccountAnchor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const submitSearch = (event) => {
    event.preventDefault();
    const query = searchTerm.trim();
    if (!query) return;
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
    setDrawerOpen(false);
  };

  const navigateFromAccount = (path) => {
    setAccountAnchor(null);
    navigate(path);
  };

  const signOut = () => {
    setAccountAnchor(null);
    logout();
    navigate('/');
  };

  return (
    <>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          zIndex: (currentTheme) => currentTheme.zIndex.drawer + 1,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255,255,255,0.92)',
          backdropFilter: 'blur(16px)',
        }}
      >
        <Toolbar
          disableGutters
          sx={{
            width: '100%',
            maxWidth: 1440,
            minHeight: { xs: 60, md: 70 },
            mx: 'auto',
            px: { xs: 1.5, sm: 3 },
            gap: { xs: 1, md: 2 },
          }}
        >
          <Tooltip title="Open navigation">
            <IconButton
              aria-label="Open navigation"
              onClick={() => setDrawerOpen(true)}
              sx={{ display: { xs: 'inline-flex', lg: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          </Tooltip>

          <Box
            component={RouterLink}
            to="/"
            aria-label="Trilokaa home"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.6,
              color: 'text.primary',
              textDecoration: 'none',
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                display: 'grid',
                placeItems: 'center',
                width: 34,
                height: 34,
                color: '#fff',
                bgcolor: 'primary.main',
                borderRadius: 2,
              }}
            >
              <VideoCallIcon fontSize="small" />
            </Box>
            <Typography
              variant="h6"
              sx={{ fontWeight: 800, letterSpacing: '-0.045em', fontSize: { xs: '1.08rem', sm: '1.2rem' } }}
            >
              Trilokaa
            </Typography>
          </Box>

          <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center', gap: 0.5, ml: 1 }}>
            {navigationItems.map((item) => {
              const active = isActiveRoute(location.pathname, item.to);
              return (
                <Button
                  key={item.to}
                  component={RouterLink}
                  to={item.to}
                  color={active ? 'primary' : 'inherit'}
                  sx={{
                    minWidth: 'auto',
                    px: 1.5,
                    borderRadius: 2,
                    bgcolor: active ? 'primary.light' : 'transparent',
                    '&:hover': { bgcolor: active ? 'primary.light' : 'action.hover' },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>

          <Box
            component="form"
            role="search"
            onSubmit={submitSearch}
            sx={{
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              ml: { sm: 'auto', lg: 1 },
              flex: 1,
              maxWidth: 520,
              height: 42,
              px: 1.5,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 99,
              bgcolor: '#f7f8fb',
              '&:focus-within': {
                borderColor: 'primary.main',
                bgcolor: 'background.paper',
                boxShadow: '0 0 0 3px rgba(198,50,43,.09)',
              },
            }}
          >
            <InputBase
              fullWidth
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search videos and channels"
              inputProps={{ 'aria-label': 'Search videos and channels' }}
            />
            <IconButton type="submit" aria-label="Search" size="small">
              <SearchIcon />
            </IconButton>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, ml: { xs: 'auto', sm: 0 } }}>
            <Tooltip title="Search">
              <IconButton
                aria-label="Open search"
                onClick={() => setSearchOpen(true)}
                sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
              >
                <SearchIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Upload a video">
              <IconButton
                component={RouterLink}
                to="/upload"
                aria-label="Upload a video"
                sx={{ color: 'text.primary' }}
              >
                <VideoCallIcon />
              </IconButton>
            </Tooltip>

            {isAuthenticated ? (
              <>
                <Button
                  onClick={(event) => setAccountAnchor(event.currentTarget)}
                  startIcon={
                    <Avatar
                      src={user?.profilePicture || undefined}
                      sx={{ width: 28, height: 28, bgcolor: 'secondary.main', fontSize: 13 }}
                    >
                      {user?.username?.charAt(0)?.toUpperCase()}
                    </Avatar>
                  }
                  sx={{ color: 'text.primary', px: { xs: 0.5, sm: 1.25 }, minWidth: 0 }}
                >
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' }, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {user?.username || 'Account'}
                  </Box>
                </Button>
                <Menu
                  anchorEl={accountAnchor}
                  open={Boolean(accountAnchor)}
                  onClose={() => setAccountAnchor(null)}
                  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                  transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                  <MenuItem onClick={() => navigateFromAccount('/profile')}>Your profile</MenuItem>
                  <MenuItem onClick={() => navigateFromAccount('/channel-management')}>Manage channels</MenuItem>
                  <Divider />
                  <MenuItem onClick={signOut}>
                    <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>
                    Sign out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button component={RouterLink} to="/login" color="inherit">
                  Sign in
                </Button>
                <Button
                  component={RouterLink}
                  to="/register"
                  variant="contained"
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  Create account
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: 300, maxWidth: '85vw', p: 2 } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 1, py: 0.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>Trilokaa</Typography>
          <IconButton aria-label="Close navigation" onClick={() => setDrawerOpen(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        {isAuthenticated && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, my: 1, bgcolor: 'action.hover', borderRadius: 3 }}>
            <Avatar src={user?.profilePicture || undefined}>{user?.username?.charAt(0)?.toUpperCase()}</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography fontWeight={700} noWrap>{user?.channelName || user?.username}</Typography>
              <Typography variant="body2" color="text.secondary" noWrap>@{user?.username}</Typography>
            </Box>
          </Box>
        )}
        <List>
          {navigationItems.map((item) => (
            <ListItemButton
              key={item.to}
              component={RouterLink}
              to={item.to}
              selected={isActiveRoute(location.pathname, item.to)}
              onClick={() => setDrawerOpen(false)}
              sx={{ borderRadius: 2, mb: 0.5 }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
          {isAuthenticated && (
            <>
              <ListItemButton component={RouterLink} to="/channel-management" onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 2 }}>
                <ListItemIcon><AccountIcon /></ListItemIcon>
                <ListItemText primary="Manage channels" />
              </ListItemButton>
              <ListItemButton component={RouterLink} to="/profile" onClick={() => setDrawerOpen(false)} sx={{ borderRadius: 2 }}>
                <ListItemIcon><AccountIcon /></ListItemIcon>
                <ListItemText primary="Profile" />
              </ListItemButton>
            </>
          )}
        </List>
      </Drawer>

      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Search Trilokaa</DialogTitle>
        <DialogContent>
          <Box component="form" onSubmit={submitSearch} sx={{ pb: 1 }}>
            <TextField
              autoFocus
              fullWidth
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Videos and channels"
              inputProps={{ 'aria-label': 'Search videos and channels' }}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton type="submit" aria-label="Search">
                      <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Navbar;
