import { BottomNavigation, BottomNavigationAction, Paper, useMediaQuery, useTheme } from '@mui/material';
import {
  Explore as ExploreIcon,
  Home as HomeIcon,
  VideoCall as UploadIcon,
  VideoLibrary as LibraryIcon,
  Subscriptions as SubscriptionsIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate } from 'react-router-dom';

const destinations = [
  { label: 'Home', path: '/', icon: <HomeIcon /> },
  { label: 'Explore', path: '/trending', icon: <ExploreIcon /> },
  { label: 'Upload', path: '/upload', icon: <UploadIcon /> },
  { label: 'Subs', path: '/subscriptions', icon: <SubscriptionsIcon /> },
  { label: 'Library', path: '/library', icon: <LibraryIcon /> },
];

const MobileBottomNav = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const selected = destinations.findIndex(({ path }) => (
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`)
  ));

  if (!isMobile) return null;

  return (
    <Paper
      component="nav"
      aria-label="Primary mobile navigation"
      elevation={0}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: (currentTheme) => currentTheme.zIndex.appBar,
        borderTop: '1px solid',
        borderColor: 'divider',
        bgcolor: 'rgba(255,255,255,.94)',
        backdropFilter: 'blur(16px)',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation
        value={selected < 0 ? false : selected}
        onChange={(_, index) => navigate(destinations[index].path)}
        showLabels
        sx={{
          height: 64,
          bgcolor: 'transparent',
          '& .MuiBottomNavigationAction-root': {
            minWidth: 0,
            maxWidth: 'none',
            color: 'text.secondary',
            '&.Mui-selected': { color: 'primary.main' },
          },
          '& .MuiBottomNavigationAction-label': {
            fontSize: '0.68rem',
            fontWeight: 600,
          },
        }}
      >
        {destinations.map((destination) => (
          <BottomNavigationAction
            key={destination.path}
            label={destination.label}
            icon={destination.icon}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
};

export default MobileBottomNav;
