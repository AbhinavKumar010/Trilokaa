import { lazy, Suspense } from 'react';
import { ThemeProvider, CssBaseline, Box, CircularProgress } from '@mui/material';
import { createTheme } from '@mui/material/styles';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './contexts/AuthContext';
import { VideoProvider } from './contexts/VideoContext';
import { PWAProvider } from './contexts/PWAContext';
import { NotificationProvider } from './contexts/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';

import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import PWAInstallPrompt from './components/PWAInstallPrompt';
import PWAStatusIndicator from './components/PWAStatusIndicator';

const Home = lazy(() => import('./pages/Home'));
const Trending = lazy(() => import('./pages/Trending'));
const Subscriptions = lazy(() => import('./pages/Subscriptions'));
const VideoPlayer = lazy(() => import('./pages/VideoPlayer'));
const Channel = lazy(() => import('./pages/Channel'));
const Upload = lazy(() => import('./pages/Upload'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Search = lazy(() => import('./pages/Search'));
const Library = lazy(() => import('./pages/Library'));
const Playlists = lazy(() => import('./pages/Playlists'));
const Profile = lazy(() => import('./pages/Profile'));
const CreateChannel = lazy(() => import('./pages/CreateChannel'));
const ChannelManagement = lazy(() => import('./pages/ChannelManagement'));
const ChannelAnalytics = lazy(() => import('./pages/ChannelAnalytics'));
const NotFound = lazy(() => import('./pages/NotFound'));

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#c6322b', dark: '#a72823', light: '#f5d6d3' },
    secondary: { main: '#4354a6' },
    background: { default: '#f5f7fb', paper: '#ffffff' },
    text: { primary: '#17202f', secondary: '#647084' },
    divider: '#e7eaf0',
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    button: { fontWeight: 650, textTransform: 'none' },
    h4: { fontWeight: 750, letterSpacing: '-0.035em' },
    h5: { fontWeight: 700, letterSpacing: '-0.025em' },
    h6: { fontWeight: 650 },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 10, paddingInline: 16 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #e7eaf0',
          boxShadow: '0 6px 24px rgba(24, 35, 54, 0.045)',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <AuthProvider>
          <NotificationProvider>
            <VideoProvider>
              <PWAProvider>
                <Router>
                  <Navbar />
                  <Box
                    component="main"
                    sx={{
                      flexGrow: 1,
                      pb: { xs: 8, md: 0 },
                      minHeight: 'calc(100vh - 64px)',
                    }}
                  >
                    <Suspense
                      fallback={
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                          <CircularProgress />
                        </Box>
                      }
                    >
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/trending" element={<Trending />} />
                        <Route path="/subscriptions" element={<ProtectedRoute><Subscriptions /></ProtectedRoute>} />
                        <Route path="/video/:id" element={<VideoPlayer />} />
                        <Route path="/channel/:id" element={<Channel />} />
                        <Route path="/upload" element={<ProtectedRoute><Upload /></ProtectedRoute>} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/search" element={<Search />} />
                        <Route path="/library" element={<ProtectedRoute><Library /></ProtectedRoute>} />
                        <Route path="/playlists" element={<ProtectedRoute><Playlists /></ProtectedRoute>} />
                        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                        <Route path="/create-channel" element={<ProtectedRoute><CreateChannel /></ProtectedRoute>} />
                        <Route path="/channel-management" element={<ProtectedRoute><ChannelManagement /></ProtectedRoute>} />
                        <Route path="/channel/:id/analytics" element={<ProtectedRoute><ChannelAnalytics /></ProtectedRoute>} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </Box>
                  <MobileBottomNav />
                  <PWAInstallPrompt />
                  <PWAStatusIndicator />
                </Router>
              </PWAProvider>
            </VideoProvider>
          </NotificationProvider>
        </AuthProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default App;
