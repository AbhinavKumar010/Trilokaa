import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  Typography,
} from '@mui/material';
import { useParams } from 'react-router-dom';
import axios from 'axios';

const ChannelAnalytics = () => {
  const { id } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const fetchAnalytics = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get(`/api/channels/${id}/analytics`);
        if (active) setAnalytics(response.data);
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Unable to load channel analytics.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchAnalytics();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  const metrics = [
    { label: 'Total views', value: analytics?.overview.totalViews ?? 0 },
    { label: 'Subscribers', value: analytics?.overview.totalSubscribers ?? 0 },
    { label: 'Videos', value: analytics?.overview.totalVideos ?? 0 },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        {analytics?.channel.name || 'Channel'} analytics
      </Typography>
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {metrics.map((metric) => (
          <Grid item xs={12} sm={4} key={metric.label}>
            <Card>
              <CardContent>
                <Typography color="text.secondary">{metric.label}</Typography>
                <Typography variant="h4">{metric.value.toLocaleString()}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h5" sx={{ mb: 2 }}>
        Top videos
      </Typography>
      {analytics?.topVideos.length ? (
        <Grid container spacing={2}>
          {analytics.topVideos.map((video) => (
            <Grid item xs={12} sm={6} md={4} key={video._id}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{video.title}</Typography>
                  <Typography color="text.secondary">
                    {video.views.toLocaleString()} views · {video.likeCount} likes
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Typography color="text.secondary">No videos have been uploaded to this account yet.</Typography>
      )}
    </Container>
  );
};

export default ChannelAnalytics;
