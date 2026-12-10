import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Avatar,
  Chip,
  CircularProgress,
  Grid,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  useMediaQuery,
  useTheme
} from '@mui/material';
import {
  ThumbUp as ThumbUpIcon,
  ThumbDown as ThumbDownIcon,
  Share as ShareIcon,
  PlaylistAdd as PlaylistAddIcon,
  WatchLater as WatchLaterIcon,
} from '@mui/icons-material';
import EnhancedVideoPlayer from '../components/EnhancedVideoPlayer';
import { useParams, useNavigate } from 'react-router-dom';
import { useVideo } from '../contexts/VideoContext';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import VideoCard from '../components/VideoCard';
import CommentSection from '../components/CommentSection';
import axios from 'axios';
import { mediaUrl } from '../utils/mediaUrl';
import '../pages/VideoPlayer.css';

const VideoPlayer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentVideo, fetchVideo, likeVideo, dislikeVideo, subscribeToChannel, videos } = useVideo();
  const { isAuthenticated } = useAuth();
  const { showSuccess, showError } = useNotification();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // true on small screens

  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [dislikeCount, setDislikeCount] = useState(0);
  const [subscriberCount, setSubscriberCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [playlistDialogOpen, setPlaylistDialogOpen] = useState(false);
  const [playlists, setPlaylists] = useState([]);
  const [savingPlaylistId, setSavingPlaylistId] = useState(null);
  const [savedForLater, setSavedForLater] = useState(false);
  const [savingForLater, setSavingForLater] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setSavedForLater(false);
  }, [id]);

  useEffect(() => {
    const loadVideo = async () => {
      if (!id) return;
      setLoading(true);
      const video = await fetchVideo(id);
      if (video) {
        setLikeCount(video.likeCount || 0);
        setDislikeCount(video.dislikeCount || 0);
        setSubscriberCount(video.uploader?.subscriberCount || 0);
        setIsLiked(video.isLikedByUser || false);
        setIsDisliked(video.isDislikedByUser || false);
        setIsSubscribed(video.isSubscribedByUser || false);
      }
      setLoading(false);
    };
    loadVideo();
  }, [id, fetchVideo]);

  const handleLike = async () => {
    if (!isAuthenticated) return navigate('/login');
    if (isLiked) return;
    const result = await likeVideo(id);
    if (result) {
      setIsLiked(result.isLiked);
      setLikeCount(result.likeCount);
      if (isDisliked) {
        setIsDisliked(false);
        setDislikeCount(result.dislikeCount);
      }
    }
  };

  const handleDislike = async () => {
    if (!isAuthenticated) return navigate('/login');
    if (isDisliked) return;
    const result = await dislikeVideo(id);
    if (result) {
      setIsDisliked(result.isDisliked);
      setDislikeCount(result.dislikeCount);
      if (isLiked) {
        setIsLiked(false);
        setLikeCount(result.likeCount);
      }
    }
  };

  const handleSubscribe = async () => {
    if (!isAuthenticated) return navigate('/login');
    const channelId = currentVideo.uploader?._id || currentVideo.uploaderId;
    if (!channelId) return;

    const result = await subscribeToChannel(channelId);
    if (result) {
      setIsSubscribed(result.isSubscribed);
      setSubscriberCount(result.subscriberCount);
    }
  };

  const handleOpenSaveDialog = async () => {
    if (!isAuthenticated) return navigate('/login');

    try {
      const response = await axios.get('/api/playlists');
      setPlaylists(response.data.playlists || []);
      setPlaylistDialogOpen(true);
    } catch (error) {
      console.error('Failed to load playlists:', error);
      showError(error.response?.data?.message || 'Unable to load playlists.');
    }
  };

  const handleSaveToPlaylist = async (playlistId) => {
    setSavingPlaylistId(playlistId);
    try {
      await axios.post(`/api/playlists/${playlistId}/videos`, { videoId: id });
      showSuccess('Video saved to playlist.');
      setPlaylistDialogOpen(false);
    } catch (error) {
      console.error('Failed to save video to playlist:', error);
      showError(error.response?.data?.message || 'Unable to save video.');
    } finally {
      setSavingPlaylistId(null);
    }
  };

  const handleSaveForLater = async () => {
    if (!isAuthenticated) return navigate('/login');
    setSavingForLater(true);
    try {
      await axios.post(`/api/users/watch-later/${id}`);
      setSavedForLater(true);
      showSuccess('Video added to Watch later.');
    } catch (error) {
      console.error('Failed to save video for later:', error);
      showError(error.response?.data?.message || 'Unable to save video for later.');
    } finally {
      setSavingForLater(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: currentVideo.title, url });
      } else {
        await navigator.clipboard.writeText(url);
        showSuccess('Video link copied.');
      }
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Failed to share video:', error);
        showError('Unable to share this video.');
      }
    }
  };

  const formatViewCount = (count) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M views`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K views`;
    return `${count} views`;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!currentVideo) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="50vh">
        <Typography variant="h5" color="text.secondary">
          Video not found
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, backgroundColor: '#f9f9f9', minHeight: '100vh' }}>
      <Grid container spacing={{ xs: 2, md: 3 }}>

        {/* Main Video Section */}
        <Grid item xs={12} lg={8}>
          <Box sx={{ mb: 2 }}>
            <EnhancedVideoPlayer
              url={mediaUrl(currentVideo.videoUrl)}
              playing={false}
              volume={0.8}
              playbackRate={1}
            />
          </Box>

          {/* Video Info */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="h5" gutterBottom sx={{ fontWeight: 500, fontSize: { xs: '1.2rem', sm: '1.5rem' } }}>
              {currentVideo.title}
            </Typography>

            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              mb: 2,
              gap: 1
            }}>
              <Typography variant="body2" color="text.secondary">
                {formatViewCount(currentVideo.views)} • {new Date(currentVideo.createdAt).toLocaleDateString()}
              </Typography>

              {/* Action Buttons */}
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flexWrap: 'wrap',
                justifyContent: { xs: 'space-between', sm: 'flex-start' }
              }}>
                <Button
                  startIcon={<ThumbUpIcon />}
                  onClick={handleLike}
                  color={isLiked ? 'primary' : 'inherit'}
                  variant={isLiked ? 'contained' : 'outlined'}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ flex: isMobile ? 1 : 'unset' }}
                >
                  {likeCount}
                </Button>

                <Button
                  startIcon={<ThumbDownIcon />}
                  onClick={handleDislike}
                  color={isDisliked ? 'primary' : 'inherit'}
                  variant={isDisliked ? 'contained' : 'outlined'}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ flex: isMobile ? 1 : 'unset' }}
                >
                  {dislikeCount}
                </Button>

                <Button
                  startIcon={<ShareIcon />}
                  variant="outlined"
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ flex: isMobile ? 1 : 'unset' }}
                  onClick={handleShare}
                >
                  Share
                </Button>

                <Button
                  startIcon={<PlaylistAddIcon />}
                  variant="outlined"
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ flex: isMobile ? 1 : 'unset' }}
                  onClick={handleOpenSaveDialog}
                >
                  Save
                </Button>

                <Button
                  startIcon={<WatchLaterIcon />}
                  variant={savedForLater ? 'contained' : 'outlined'}
                  size={isMobile ? 'small' : 'medium'}
                  sx={{ flex: isMobile ? 1 : 'unset' }}
                  onClick={handleSaveForLater}
                  disabled={savingForLater || savedForLater}
                >
                  {savedForLater ? 'Saved' : 'Watch later'}
                </Button>

              </Box>
            </Box>
          </Box>

          {/* Channel Info */}
          <Paper sx={{ p: 2, mb: 2 }}>
            <Box sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar src={mediaUrl(currentVideo.uploader?.profilePicture)} sx={{ width: 48, height: 48 }}>
                  {(typeof currentVideo.uploader === 'string'
                    ? currentVideo.uploader
                    : currentVideo.uploader?.username)?.charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 500 }}>
                    {(typeof currentVideo.uploader === 'string'
                      ? currentVideo.uploader
                      : currentVideo.uploader?.channelName || currentVideo.uploader?.username) || 'Unknown Channel'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">{subscriberCount} subscribers</Typography>
                </Box>
              </Box>

              <Button
                variant={isSubscribed ? 'outlined' : 'contained'}
                color="primary"
                onClick={handleSubscribe}
                sx={{
                  textTransform: 'none',
                  width: isMobile ? '100%' : 'auto',
                  mt: isMobile ? 1 : 0
                }}
                size={isMobile ? 'small' : 'medium'}
              >
                {isSubscribed ? 'Subscribed' : 'Subscribe'}
              </Button>
            </Box>
          </Paper>

          {/* Video Description */}
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="body1" sx={{ whiteSpace: 'pre-wrap' }}>
              {currentVideo.description}
            </Typography>

            {currentVideo.tags?.length > 0 && (
              <Box sx={{ mt: 2 }}>
                {currentVideo.tags.map((tag, index) => (
                  <Chip key={index} label={`#${tag}`} size="small" sx={{ mr: 1, mb: 1 }} />
                ))}
              </Box>
            )}
          </Paper>

          {/* Comments */}
          <CommentSection videoId={id} />

        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} lg={4}>
          <Typography variant="h6" gutterBottom>Recommended Videos</Typography>

          {videos.slice(0, 5).map((video) => (
            <Box key={video._id} sx={{ mb: 2 }}>
              <VideoCard video={video} />
            </Box>
          ))}
        </Grid>

      </Grid>
      <Dialog
        open={playlistDialogOpen}
        onClose={() => !savingPlaylistId && setPlaylistDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>Save to playlist</DialogTitle>
        <DialogContent dividers>
          {playlists.length ? playlists.map((playlist) => (
            <Button
              key={playlist._id}
              fullWidth
              disabled={Boolean(savingPlaylistId)}
              onClick={() => handleSaveToPlaylist(playlist._id)}
              sx={{ justifyContent: 'flex-start', py: 1.5 }}
            >
              {playlist.name}
            </Button>
          )) : (
            <Typography color="text.secondary">
              You don't have any playlists yet.
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => navigate('/playlists')}>Create playlist</Button>
          <Button onClick={() => setPlaylistDialogOpen(false)} disabled={Boolean(savingPlaylistId)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default VideoPlayer;
