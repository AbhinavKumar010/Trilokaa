import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  Tabs,
  Tab,
  CircularProgress,
  Container
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useVideo } from '../contexts/VideoContext';
import VideoCard from '../components/VideoCard';
import axios from 'axios';
import { Avatar, Button, Card, CardContent } from '@mui/material';

const Search = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchResults, loading, searchVideos } = useVideo();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeTab, setActiveTab] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [channels, setChannels] = useState([]);
  const [channelLoading, setChannelLoading] = useState(false);
  const [channelError, setChannelError] = useState('');

  useEffect(() => {
    const searchQuery = searchParams.get('q') || '';
    setQuery(searchQuery);

    if (!searchQuery) {
      setTotalResults(0);
      setChannels([]);
      setChannelLoading(false);
      setChannelError('');
      return;
    }

    if (activeTab === 0) {
      searchVideos(searchQuery, { page: 1, limit: 20 }).then((result) => {
        setTotalResults(result?.total || 0);
      });
      return;
    }

    const controller = new AbortController();
    setChannelLoading(true);
    setChannelError('');
    axios.get('/api/channels/search', {
      params: { q: searchQuery },
      signal: controller.signal,
    })
      .then((response) => {
        const foundChannels = response.data.channels || [];
        setChannels(foundChannels);
        setTotalResults(response.data.total ?? foundChannels.length);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setChannels([]);
        setChannelError(error.response?.data?.message || 'Unable to search channels.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setChannelLoading(false);
      });

    return () => controller.abort();
  }, [activeTab, searchParams, searchVideos]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      setSearchParams({ q: query.trim() });
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      {/* Search Bar */}
      <Box component="form" onSubmit={handleSearch} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search videos, channels, and more"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton type="submit" edge="end">
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '40px',
            },
          }}
        />
      </Box>

      {/* Results Header */}
      {query && (
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Search results for "{query}"
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {totalResults} results found
          </Typography>
        </Box>
      )}

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          <Tab label="Videos" />
          <Tab label="Channels" />
        </Tabs>
      </Box>

      {/* Loading */}
      {(activeTab === 0 ? loading : channelLoading) && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      )}

      {/* Results */}
      {!loading && query && (
        <>
          {activeTab === 0 && (
            <Grid container spacing={3}>
              {searchResults.map((video) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                  <VideoCard video={video} />
                </Grid>
              ))}
            </Grid>
          )}

          {activeTab === 1 && (
            <>
              {channelError && (
                <Typography color="error" sx={{ textAlign: 'center', py: 2 }}>
                  {channelError}
                </Typography>
              )}
              <Grid container spacing={2}>
                {channels.map((channel) => (
                  <Grid item xs={12} sm={6} md={4} key={channel._id}>
                    <Card>
                      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar src={channel.profileImage || channel.owner?.profilePicture}>
                          {channel.name?.charAt(0)?.toUpperCase()}
                        </Avatar>
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                          <Typography variant="h6" noWrap>{channel.name}</Typography>
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {channel.owner?.username ? `@${channel.owner.username}` : channel.category}
                          </Typography>
                        </Box>
                        <Button
                          size="small"
                          onClick={() => channel.owner?._id && navigate(`/channel/${channel.owner._id}`)}
                          disabled={!channel.owner?._id}
                        >
                          View
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
              {!channelLoading && !channelError && channels.length === 0 && (
                <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
                  No channels found.
                </Typography>
              )}
            </>
          )}

          {searchResults.length === 0 && activeTab === 0 && (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No videos found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Try different keywords or check your spelling
              </Typography>
            </Box>
          )}
        </>
      )}

      {/* No Search Query */}
      {!query && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Search for videos, channels, and more
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Enter your search query above to get started
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default Search;
