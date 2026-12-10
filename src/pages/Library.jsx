import React, { useCallback, useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Grid,
  Paper,
  CircularProgress,
  Container,
  Button,
  IconButton,
  Alert,
} from '@mui/material';
import {
  History as HistoryIcon,
  ThumbUp as ThumbUpIcon,
  PlaylistPlay as PlaylistIcon,
  WatchLater as WatchLaterIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import VideoCard from '../components/VideoCard';
import axios from 'axios';

const Library = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showError } = useNotification();
  const [activeTab, setActiveTab] = useState(0);
  const [watchHistory, setWatchHistory] = useState([]);
  const [likedVideos, setLikedVideos] = useState([]);
  const [watchLater, setWatchLater] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const fetchUserData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const userResponse = await axios.get('/api/users/library');
      const userData = userResponse.data;
      setWatchHistory(userData.watchHistory || []);
      setLikedVideos(userData.likedVideos || []);
      setWatchLater(userData.watchLater || []);
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoadError(error.response?.data?.message || 'Could not load your library.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, [fetchUserData, isAuthenticated]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const removeFromWatchLater = async (videoId) => {
    try {
      await axios.delete(`/api/users/watch-later/${videoId}`);
      setWatchLater((current) => current.filter((video) => video._id !== videoId));
    } catch (error) {
      console.error('Error removing video from watch later:', error);
      showError(error.response?.data?.message || 'Could not remove this video from Watch later.');
    }
  };

  if (!isAuthenticated) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h5" gutterBottom>
            Sign in to access your library
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Keep track of your watch history, liked videos, and playlists
          </Typography>
          <Button color="error"
            variant="contained"
            onClick={() => navigate('/login')}
            size="large"
          > 
            Sign In
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
        Library
      </Typography>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab icon={<HistoryIcon />} label="History" />
          <Tab icon={<ThumbUpIcon />} label="Liked videos" />
          <Tab icon={<PlaylistIcon />} label="Playlists" />
          <Tab icon={<WatchLaterIcon />} label="Watch later" />
        </Tabs>
      </Box>

      {/* Loading */}
      {loading && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      )}
      {!loading && loadError && (
        <Alert severity="error" action={
          <Button color="inherit" size="small" onClick={fetchUserData}>
            Retry
          </Button>
        } sx={{ mb: 3 }}>
          {loadError}
        </Alert>
      )}

      {/* Tab Content */}
      {!loading && !loadError && (
        <>
          {activeTab === 0 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                Watch History
              </Typography>
              {watchHistory.length > 0 ? (
                <Grid container spacing={3}>
                  {watchHistory.map((item) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={item.video._id}>
                      <VideoCard video={item.video} />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary">
                    No watch history yet. Start watching some videos!
                  </Typography>
                </Paper>
              )}
            </Box>
          )}

          {activeTab === 1 && (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                Liked Videos
              </Typography>
              {likedVideos.length > 0 ? (
                <Grid container spacing={3}>
                  {likedVideos.map((video) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                      <VideoCard video={video} />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary">
                    No liked videos yet. Like some videos to see them here!
                  </Typography>
                </Paper>
              )}
            </Box>
          )}

          {activeTab === 2 && (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                Manage your saved playlists.
              </Typography>
              <Button sx={{ mt: 2 }} variant="contained" onClick={() => navigate('/playlists')}>
                Open playlists
              </Button>
            </Paper>
          )}

          {activeTab === 3 && (
            <Box>
              {watchLater.length > 0 ? (
                <Grid container spacing={3}>
                  {watchLater.map((video) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                      <Box sx={{ position: 'relative' }}>
                        <VideoCard video={video} />
                        <IconButton
                          aria-label={`Remove ${video.title} from watch later`}
                          color="error"
                          onClick={() => removeFromWatchLater(video._id)}
                          sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'background.paper' }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Paper sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary">
                    Your watch-later list is empty.
                  </Typography>
                </Paper>
              )}
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

export default Library;
