import React, { useCallback, useEffect, useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Container,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import {
  CheckCircle,
  Analytics as AnalyticsIcon,
  Delete,
  Edit,
  Search,
  VideoCall,
  Visibility,
  VisibilityOff,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import axios from 'axios';
import './ChannelManagement.css';


const ChannelManagement = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [channels, setChannels] = useState([]);
  const [selectedChannel, setSelectedChannel] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    category: '',
    privacy: 'public',
  });
  const [searchQuery, setSearchQuery] = useState('');

  const request = useCallback(
    async (path, options = {}) => {
      const response = await axios.request({
        url: path,
        method: options.method || 'GET',
        data: options.data,
      });

      return response.status === 204 ? null : response.data;
    },
    []
  );

  const fetchChannels = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    try {
      const result = await request('/api/channels');
      const channelList = Array.isArray(result) ? result : result?.channels;

      if (!Array.isArray(channelList)) {
        throw new Error(
          'The channels API response must be an array or an object like { "channels": [] }.'
        );
      }

      setChannels(channelList);
    } catch (error) {
      console.error('Failed to fetch channels:', error);
      setChannels([]);
      const message = error.response?.data?.message || error.message || 'Failed to fetch channels.';
      if (error.response?.status !== 401) {
        setLoadError(message);
        showNotification(message, 'error');
      }
    } finally {
      setLoading(false);
    }
  }, [request, showNotification]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }

    fetchChannels();
  }, [authLoading, fetchChannels, navigate, user]);

  const filteredChannels = channels.filter((channel) =>
    (channel.name || '')
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase())
  );

  const handleEditChannel = (channel) => {
    setSelectedChannel(channel);
    setEditForm({
      name: channel.name || '',
      description: channel.description || '',
      category: channel.category || '',
      privacy: channel.privacy || 'public',
    });
    setEditDialogOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedChannel) return;

    setSaving(true);

    try {
      const result = await request(
        `/api/channels/${encodeURIComponent(selectedChannel._id || selectedChannel.id)}`,
        {
          method: 'PUT',
          data: editForm,
        }
      );

      const updatedChannel = result?.channel || result || {
        ...selectedChannel,
        ...editForm,
      };

      setChannels((currentChannels) =>
        currentChannels.map((channel) =>
          (channel._id || channel.id) === (selectedChannel._id || selectedChannel.id)
            ? updatedChannel
            : channel
        )
      );

      setEditDialogOpen(false);
      setSelectedChannel(null);
      showNotification('Channel updated successfully!', 'success');
    } catch (error) {
      console.error('Failed to update channel:', error);
      showNotification(error.response?.data?.message || 'Failed to update channel.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteChannel = (channel) => {
    setSelectedChannel(channel);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedChannel) return;

    setDeleting(true);

    try {
      await request(
        `/api/channels/${encodeURIComponent(selectedChannel._id || selectedChannel.id)}`,
        { method: 'DELETE' }
      );

      setChannels((currentChannels) =>
        currentChannels.filter(
          (channel) =>
            (channel._id || channel.id) !== (selectedChannel._id || selectedChannel.id)
        )
      );

      setDeleteDialogOpen(false);
      setSelectedChannel(null);
      showNotification('Channel deleted successfully!', 'success');
    } catch (error) {
      console.error('Failed to delete channel:', error);
      showNotification(error.response?.data?.message || 'Failed to delete channel.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const getPrivacyIcon = (privacy) =>
    privacy === 'public' ? <Visibility /> : <VisibilityOff />;

  const getCategoryColor = (category) => {
    const colors = {
      Technology: 'tech',
      Gaming: 'gaming',
      Music: 'music',
      Education: 'education',
      Entertainment: 'entertainment',
    };

    return colors[category] || 'default';
  };

  if (loading) {
    return (
      <Box className="loading-container">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box className="channel-management">
      <Container maxWidth="xl">
        <Box className="cm-header">
          <Typography variant="h4">Channel Management</Typography>
          <Typography className="cm-subtitle">
            Manage your channels, view analytics, and customize settings
          </Typography>
          <Button
            className="cm-create-btn"
            startIcon={<VideoCall />}
            onClick={() => navigate('/create-channel')}
          >
            Create New Channel
          </Button>
        </Box>

        <Box sx={{ my: 2 }}>
          <TextField
            fullWidth
            placeholder="Search channels..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {loadError && (
          <Alert
            severity="error"
            action={<Button color="inherit" size="small" onClick={fetchChannels}>Retry</Button>}
            sx={{ mb: 3 }}
          >
            {loadError}
          </Alert>
        )}

        <Grid container spacing={3}>
            {loadError ? null : filteredChannels.length > 0 ? (
              filteredChannels.map((channel) => (
              <Grid item xs={12} md={6} lg={4} key={channel._id || channel.id}>
                  <Card className="channel-card">
                    <Box className="channel-banner">
                      {channel.bannerImage ? (
                        <CardMedia
                          component="img"
                          image={channel.bannerImage}
                          alt={`${channel.name || 'Channel'} banner`}
                        />
                      ) : (
                        <Box className="channel-banner-fallback">
                          {(channel.name || '?').charAt(0)}
                        </Box>
                      )}

                      <Chip
                        icon={getPrivacyIcon(channel.privacy)}
                        label={channel.privacy || 'public'}
                        className="privacy-chip"
                      />
                    </Box>

                    <CardContent>
                      <Box className="channel-info">
                        <Avatar
                          src={channel.profileImage || undefined}
                          className="channel-avatar"
                        >
                          {(channel.name || '?').charAt(0)}
                        </Avatar>

                        <Box className="channel-name-block">
                          <Box className="channel-name">
                            <Typography>{channel.name}</Typography>
                            {channel.isVerified && (
                              <CheckCircle className="verified-icon" />
                            )}
                          </Box>
                          <Chip
                            label={channel.category || 'Uncategorized'}
                            className={`category-chip ${getCategoryColor(
                              channel.category
                            )}`}
                          />
                        </Box>
                      </Box>

                      <Typography className="channel-description">
                        {channel.description}
                      </Typography>

                      <Divider />

                      <Box className="channel-actions">
                        <Button
                          startIcon={<AnalyticsIcon />}
                          onClick={() => navigate(`/channel/${channel._id || channel.id}/analytics`)}
                        >
                          Analytics
                        </Button>
                        <Button
                          startIcon={<Edit />}
                          onClick={() => handleEditChannel(channel)}
                        >
                          Edit
                        </Button>
                        <IconButton
                          color="error"
                          aria-label={`Delete ${channel.name || 'channel'}`}
                          onClick={() => handleDeleteChannel(channel)}
                        >
                          <Delete />
                        </IconButton>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))
            ) : (
              <Grid item xs={12}>
                <Typography sx={{ textAlign: 'center', mt: 4 }}>
                  No channels found.
                </Typography>
              </Grid>
            )}
        </Grid>

        <Dialog
          open={editDialogOpen}
          onClose={() => !saving && setEditDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Edit Channel</DialogTitle>
          <DialogContent>
            <TextField
              fullWidth
              label="Channel Name"
              value={editForm.name}
              onChange={(event) =>
                setEditForm((previous) => ({
                  ...previous,
                  name: event.target.value,
                }))
              }
              margin="dense"
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description"
              value={editForm.description}
              onChange={(event) =>
                setEditForm((previous) => ({
                  ...previous,
                  description: event.target.value,
                }))
              }
              margin="dense"
            />
            <TextField
              fullWidth
              label="Category"
              value={editForm.category}
              onChange={(event) =>
                setEditForm((previous) => ({
                  ...previous,
                  category: event.target.value,
                }))
              }
              margin="dense"
            />
            <TextField
              select
              fullWidth
              label="Privacy"
              value={editForm.privacy}
              onChange={(event) =>
                setEditForm((previous) => ({
                  ...previous,
                  privacy: event.target.value,
                }))
              }
              margin="dense"
            >
              <MenuItem value="public">Public</MenuItem>
              <MenuItem value="private">Private</MenuItem>
            </TextField>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setEditDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              variant="contained"
              disabled={saving}
            >
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>

        <Dialog
          open={deleteDialogOpen}
          onClose={() => !deleting && setDeleteDialogOpen(false)}
        >
          <DialogTitle>Delete Channel</DialogTitle>
          <DialogContent>
            Are you sure you want to delete “{selectedChannel?.name}”? This
            action cannot be undone.
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              color="error"
              variant="contained"
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};

export default ChannelManagement;