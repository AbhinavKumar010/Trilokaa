import React, { useState } from 'react';
import {
  Box, Container, Paper, Typography, TextField, Button, Avatar,
  IconButton, Grid, FormControl, InputLabel, Select, MenuItem, Card
} from '@mui/material';
import { PhotoCamera, ArrowBack, Public, Lock, CheckCircle, Upload } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import axios from 'axios';
import './CreateChannel.css';

const CreateChannel = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    channelName: '', description: '', category: '', privacy: 'public',
    bannerImage: '', profileImage: '',
  });

  const categories = [
    'Gaming','Music','Education','Entertainment','Sports','Technology',
    'Lifestyle','News','Comedy','Science','Travel','Food','Fashion','Art','Other'
  ];

  const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
  const handleImageUpload = (type, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotification('Choose a valid image file.', 'error');
      return;
    }
    if (file.size > 1024 * 1024) {
      showNotification('Images must be 1 MB or smaller.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormData((previous) => ({ ...previous, [type]: reader.result }));
      }
    };
    reader.onerror = () => showNotification('Unable to read the selected image.', 'error');
    reader.readAsDataURL(file);
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if(!formData.channelName.trim()){
      showNotification('Channel name is required', 'error');
      return;
    }
    setLoading(true);
    try{
      const token = localStorage.getItem('token');
      await axios.post('/api/channels', {
        name: formData.channelName.trim(),
        description: formData.description,
        category: formData.category || 'Uncategorized',
        privacy: formData.privacy,
        profileImage: formData.profileImage || '',
        bannerImage: formData.bannerImage || '',
      }, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      showNotification('Channel created successfully!', 'success');
      navigate('/channel-management');
    } catch (error) {
      console.error('Failed to create channel:', error);
      showNotification(error.response?.data?.message || 'Failed to create channel. Please try again.', 'error');
    } finally{
      setLoading(false);
    }
  };

  return (
    <Box className="create-channel-container">
      <Container maxWidth="md">
        <Paper className="create-channel-paper">
          <Box className="create-channel-header">
            <IconButton onClick={() => navigate(-1)}><ArrowBack /></IconButton>
            <Typography variant="h5">Create Your Channel</Typography>
          </Box>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>

              {/* Channel Profile */}
              <Grid item xs={12}>
                <Card className="create-channel-card">
                  <Typography variant="h6">Channel Profile</Typography>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={4} style={{ textAlign:'center' }}>
                      <Box className="channel-avatar-wrapper">
                        <Avatar src={formData.profileImage}>
                          {user?.username?.charAt(0) || 'U'}
                        </Avatar>
                        <IconButton component="label">
                          <PhotoCamera />
                          <input type="file" hidden accept="image/*"
                            onChange={e => handleImageUpload('profileImage', e.target.files[0])} />
                        </IconButton>
                      </Box>
                      <Typography variant="caption" display="block">Channel Profile Picture</Typography>
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <TextField fullWidth label="Channel Name" value={formData.channelName} onChange={e => handleInputChange('channelName', e.target.value)} inputProps={{ maxLength: 80 }} required />
                      <TextField fullWidth multiline rows={3} label="Channel Description" value={formData.description} onChange={e => handleInputChange('description', e.target.value)} inputProps={{ maxLength: 1000 }} />
                      <FormControl fullWidth className="create-channel-category">
  <InputLabel>Category</InputLabel>
  <Select
    value={formData.category}
    onChange={e => handleInputChange('category', e.target.value)}
  >
    {categories.map(cat => (
      <MenuItem key={cat} value={cat}>{cat}</MenuItem>
    ))}
  </Select>
</FormControl>

                    </Grid>
                  </Grid>
                </Card>
              </Grid>

              {/* Banner */}
              <Grid item xs={12}>
                <Card className="create-channel-card">
                  <Typography variant="h6">Channel Banner</Typography>
                  <Box className="channel-banner-wrapper">
                    {formData.bannerImage ? (
                      <img src={formData.bannerImage} alt="Banner" />
                    ) : (
                      <Box className="channel-banner-upload" component="label">
                        <Upload style={{ fontSize: 40, color: '#ccc' }} />
                        <Typography>Upload Channel Banner</Typography>
                        <input type="file" hidden accept="image/*"
                          onChange={e => handleImageUpload('bannerImage', e.target.files[0])} />
                      </Box>
                    )}
                  </Box>
                </Card>
              </Grid>

              {/* Channel Settings */}
              <Grid item xs={12}>
                <Card className="create-channel-card">
                  <Typography variant="h6">Channel Settings</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Privacy</InputLabel>
                        <Select value={formData.privacy} onChange={e => handleInputChange('privacy', e.target.value)}>
                          <MenuItem value="public"><Public /> Public</MenuItem>
                          <MenuItem value="private"><Lock /> Private</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </Card>
              </Grid>

              {/* Submit Buttons */}
              <Grid item xs={12}>
                <Box className="create-channel-actions">
                  <Button variant="outlined" onClick={() => navigate(-1)} disabled={loading}>Cancel</Button>
                  <Button type="submit" variant="contained" startIcon={<CheckCircle />} disabled={loading}>{loading?'Creating...':'Create Channel'}</Button>
                </Box>
              </Grid>

            </Grid>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default CreateChannel;
