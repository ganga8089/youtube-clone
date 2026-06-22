const BASE_URL = 'https://www.googleapis.com/youtube/v3';

const getApiKey = () => {
  const key = import.meta.env.VITE_YOUTUBE_API_KEY;
  if (!key) {
    throw new Error('API_KEY_MISSING');
  }
  return key;
};

// Helper to fetch details (views, duration) for a list of video IDs
const fetchVideosDetails = async (videoIds) => {
  try {
    const key = getApiKey();
    const res = await fetch(
      `${BASE_URL}/videos?part=snippet,statistics,contentDetails&id=${videoIds.join(',')}&key=${key}`
    );
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData?.error?.message || 'Failed to fetch video statistics.');
    }
    const data = await res.json();
    return data.items || [];
  } catch (error) {
    console.error('Error in fetchVideosDetails:', error);
    return [];
  }
};

export const fetchTrendingVideos = async () => {
  const key = getApiKey();
  const res = await fetch(
    `${BASE_URL}/videos?part=snippet,statistics,contentDetails&chart=mostPopular&maxResults=24&regionCode=US&key=${key}`
  );
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData?.error?.message || 'Failed to fetch trending videos.');
  }
  const data = await res.json();
  return data.items || [];
};

export const searchVideos = async (query) => {
  const key = getApiKey();
  // 1. Get list of search results
  const res = await fetch(
    `${BASE_URL}/search?part=snippet&maxResults=24&q=${encodeURIComponent(query)}&type=video&key=${key}`
  );
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData?.error?.message || 'Failed to search videos.');
  }
  const data = await res.json();
  const items = data.items || [];
  
  if (items.length === 0) return [];
  
  // 2. Fetch full statistics and details for those videos
  const videoIds = items.map((item) => item.id.videoId).filter(Boolean);
  if (videoIds.length === 0) return [];
  
  return await fetchVideosDetails(videoIds);
};

export const fetchVideoDetails = async (videoId) => {
  const key = getApiKey();
  const res = await fetch(
    `${BASE_URL}/videos?part=snippet,statistics,contentDetails&id=${videoId}&key=${key}`
  );
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData?.error?.message || 'Failed to fetch video details.');
  }
  const data = await res.json();
  const items = data.items || [];
  if (items.length === 0) {
    throw new Error('Video not found.');
  }
  return items[0];
};

export const fetchChannelDetails = async (channelId) => {
  const key = getApiKey();
  const res = await fetch(
    `${BASE_URL}/channels?part=snippet,statistics&id=${channelId}&key=${key}`
  );
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData?.error?.message || 'Failed to fetch channel details.');
  }
  const data = await res.json();
  const items = data.items || [];
  if (items.length === 0) {
    throw new Error('Channel not found.');
  }
  return items[0];
};

export const fetchRelatedVideos = async (videoId, videoTitle) => {
  const key = getApiKey();
  let items = [];

  // Try standard relatedToVideoId query
  try {
    const res = await fetch(
      `${BASE_URL}/search?part=snippet&maxResults=15&relatedToVideoId=${videoId}&type=video&key=${key}`
    );
    if (res.ok) {
      const data = await res.json();
      items = data.items || [];
    }
  } catch (error) {
    console.warn('relatedToVideoId search failed, falling back to query-based recommendations', error);
  }

  // Fallback to title-based query if search results are empty or the call failed
  if (items.length === 0 && videoTitle) {
    try {
      const query = videoTitle.split(' ').slice(0, 4).join(' '); // use first 4 words of title
      const res = await fetch(
        `${BASE_URL}/search?part=snippet&maxResults=15&q=${encodeURIComponent(query)}&type=video&key=${key}`
      );
      if (res.ok) {
        const data = await res.json();
        items = data.items || [];
      }
    } catch (fallbackError) {
      console.error('Fallback related search failed:', fallbackError);
    }
  }

  if (items.length === 0) return [];

  // Get full statistics and duration details
  const videoIds = items.map((item) => item.id.videoId).filter(Boolean);
  if (videoIds.length === 0) return [];
  
  return await fetchVideosDetails(videoIds);
};
