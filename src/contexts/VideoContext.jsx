import { createContext, useCallback, useContext, useRef, useState } from 'react';
import axios from 'axios';
import { useNotification } from './NotificationContext';

const VideoContext = createContext(null);

export const useVideo = () => {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideo must be used within a VideoProvider');
  }
  return context;
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export const VideoProvider = ({ children }) => {
  const [videos, setVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const pendingRequests = useRef(0);
  const { showError } = useNotification();

  const startRequest = useCallback(() => {
    pendingRequests.current += 1;
    setLoading(true);
  }, []);

  const finishRequest = useCallback(() => {
    pendingRequests.current = Math.max(0, pendingRequests.current - 1);
    setLoading(pendingRequests.current > 0);
  }, []);

  const notifyRequestError = useCallback((error, fallback) => {
    if (error.response?.status !== 401) {
      showError(getErrorMessage(error, fallback));
    }
  }, [showError]);

  const fetchVideos = useCallback(async (params = {}) => {
    startRequest();
    try {
      const response = await axios.get('/api/videos', { params });
      setVideos(response.data.videos || []);
      return response.data;
    } catch (error) {
      console.error('Error fetching videos:', error);
      setVideos([]);
      notifyRequestError(error, 'Could not load videos. Please try again.');
      return { videos: [], total: 0 };
    } finally {
      finishRequest();
    }
  }, [finishRequest, notifyRequestError, startRequest]);

  const fetchVideo = useCallback(async (id) => {
    if (!id) return null;
    startRequest();
    try {
      const response = await axios.get(`/api/videos/${encodeURIComponent(id)}`);
      setCurrentVideo(response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching video:', error);
      setCurrentVideo(null);
      notifyRequestError(error, 'Could not load this video. Please try again.');
      return null;
    } finally {
      finishRequest();
    }
  }, [finishRequest, notifyRequestError, startRequest]);

  const fetchSubscriptionFeed = useCallback(async (params = {}) => {
    startRequest();
    try {
      const response = await axios.get('/api/subscriptions/feed', { params });
      setVideos(response.data.videos || []);
      return response.data;
    } catch (error) {
      console.error('Error fetching subscription feed:', error);
      setVideos([]);
      notifyRequestError(error, 'Could not load your subscriptions feed.');
      return { videos: [], total: 0 };
    } finally {
      finishRequest();
    }
  }, [finishRequest, notifyRequestError, startRequest]);

  const searchVideos = useCallback(async (query, params = {}) => {
    if (!query) {
      setSearchResults([]);
      return { videos: [], total: 0 };
    }

    startRequest();
    try {
      const response = await axios.get('/api/videos', {
        params: { search: query, ...params },
      });
      setSearchResults(response.data.videos || []);
      return response.data;
    } catch (error) {
      console.error('Error searching videos:', error);
      setSearchResults([]);
      notifyRequestError(error, 'Video search failed. Please try again.');
      return { videos: [], total: 0 };
    } finally {
      finishRequest();
    }
  }, [finishRequest, notifyRequestError, startRequest]);

  const likeVideo = async (videoId) => {
    if (!videoId) return null;
    try {
      const response = await axios.post(`/api/videos/${encodeURIComponent(videoId)}/like`);
      return response.data;
    } catch (error) {
      console.error('Error liking video:', error);
      notifyRequestError(error, 'Could not like this video.');
      return null;
    }
  };

  const dislikeVideo = async (videoId) => {
    if (!videoId) return null;
    try {
      const response = await axios.post(`/api/videos/${encodeURIComponent(videoId)}/dislike`);
      return response.data;
    } catch (error) {
      console.error('Error disliking video:', error);
      notifyRequestError(error, 'Could not update your reaction.');
      return null;
    }
  };

  const subscribeToChannel = async (channelId) => {
    if (!channelId) return null;
    try {
      const response = await axios.post(`/api/subscriptions/${encodeURIComponent(channelId)}`);
      return response.data;
    } catch (error) {
      console.error('Error subscribing to channel:', error);
      notifyRequestError(error, 'Could not update your subscription.');
      return null;
    }
  };

  const value = {
    videos,
    currentVideo,
    loading,
    searchResults,
    fetchVideos,
    fetchVideo,
    fetchSubscriptionFeed,
    searchVideos,
    likeVideo,
    dislikeVideo,
    subscribeToChannel,
    setCurrentVideo,
  };

  return <VideoContext.Provider value={value}>{children}</VideoContext.Provider>;
};
