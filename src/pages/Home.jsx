import React, { useState, useEffect } from 'react';
import { Box, Container, CircularProgress, Tabs, Tab, Typography, Grid, Paper } from '@mui/material';
import VideoCard from '../components/VideoCard';
import { useVideo } from '../contexts/VideoContext';
import { videoCategories } from '../data/categories';
import './Home.css';

const categories = ['All', ...videoCategories];

const Home = () => {
  const { loading, fetchVideos } = useVideo();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [displayVideos, setDisplayVideos] = useState([]);

  useEffect(() => {
    const loadVideos = async () => {
      try {
        const fetchedVideos = await fetchVideos({
          category: selectedCategory === 'All' ? '' : selectedCategory,
          page: currentPage,
          limit: 12,
        });

        setDisplayVideos(fetchedVideos?.videos || []);
      } catch (error) {
        console.error('Error loading videos:', error);
        setDisplayVideos([]);
      }
    };

    loadVideos();
  }, [currentPage, fetchVideos, selectedCategory]);

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  return (
    <Box className="page-container">
      <Container className="page-content" maxWidth="xl">


      {/* Categories */}
<Paper sx={{ mb: 2, mt: 1, p: 0.5, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 3 }} elevation={0} className="category-filter">
  <Tabs
    value={selectedCategory}
    onChange={(e, value) => handleCategoryChange(value)}
    variant="scrollable"
    scrollButtons={false}
    allowScrollButtonsMobile={false}
    sx={{
      '& .MuiTabs-scrollbarSize': { display: 'none' },
    }}
  >
    {categories.map((category) => (
      <Tab key={category} label={category} value={category} />
    ))}
  </Tabs>
</Paper>


        
        {/* Videos Grid */}
        {loading && displayVideos.length === 0 ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
            <CircularProgress color="primary" />
          </Box>
        ) : (
          displayVideos.length > 0 ? (
            <Grid container spacing={{ xs: 1, sm: 2, md: 3 }}>
              {displayVideos.map((video) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={video._id}>
                  <VideoCard video={video} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
              No videos found.
            </Typography>
          )
        )}

      </Container>
    </Box>
  );
};

export default Home;
