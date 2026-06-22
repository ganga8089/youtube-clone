import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

const SEED_COMMENTS = [
  { id: 'c1', userName: 'TechEnthusiast', text: 'This explanation is incredibly clear! Thanks for sharing.', timestamp: '2 hours ago' },
  { id: 'c2', userName: 'CodeMaster', text: 'Absolutely loved the pacing of this video. Subscribed!', timestamp: '1 day ago' },
  { id: 'c3', userName: 'DevSara', text: 'Does anyone know the keyboard shortcut used at 04:12?', timestamp: '3 days ago' },
  { id: 'c4', userName: 'LearnToCode', text: 'This channel deserves way more subscribers. Keep up the high-quality content!', timestamp: '1 week ago' },
];

export const AppProvider = ({ children }) => {
  // Auth state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('yt_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Likes state: array of video objects
  const [likes, setLikes] = useState(() => {
    const saved = localStorage.getItem('yt_liked_videos');
    return saved ? JSON.parse(saved) : [];
  });

  // Watch Later state: array of video objects
  const [watchLater, setWatchLater] = useState(() => {
    const saved = localStorage.getItem('yt_watch_later');
    return saved ? JSON.parse(saved) : [];
  });

  // Subscriptions state: array of channel objects { channelId, channelTitle, channelThumbnail }
  const [subscriptions, setSubscriptions] = useState(() => {
    const saved = localStorage.getItem('yt_subscriptions');
    return saved ? JSON.parse(saved) : [];
  });

  // Comments state: mapping of videoId to array of comment objects
  const [comments, setComments] = useState(() => {
    const saved = localStorage.getItem('yt_comments');
    return saved ? JSON.parse(saved) : {};
  });

  // Persist states
  useEffect(() => {
    if (user) {
      localStorage.setItem('yt_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('yt_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('yt_liked_videos', JSON.stringify(likes));
  }, [likes]);

  useEffect(() => {
    localStorage.setItem('yt_watch_later', JSON.stringify(watchLater));
  }, [watchLater]);

  useEffect(() => {
    localStorage.setItem('yt_subscriptions', JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem('yt_comments', JSON.stringify(comments));
  }, [comments]);

  // Auth actions
  const login = (username) => {
    const mockUser = {
      name: username,
      email: `${username.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(username)}`,
    };
    setUser(mockUser);
  };

  const logout = () => {
    setUser(null);
  };

  // Likes actions
  const toggleLike = (video) => {
    const videoId = video.id?.videoId || video.id;
    setLikes((prev) => {
      const exists = prev.some((v) => (v.id?.videoId || v.id) === videoId);
      if (exists) {
        return prev.filter((v) => (v.id?.videoId || v.id) !== videoId);
      } else {
        return [...prev, video];
      }
    });
  };

  const isLiked = (videoId) => {
    return likes.some((v) => (v.id?.videoId || v.id) === videoId);
  };

  // Watch Later actions
  const toggleWatchLater = (video) => {
    const videoId = video.id?.videoId || video.id;
    setWatchLater((prev) => {
      const exists = prev.some((v) => (v.id?.videoId || v.id) === videoId);
      if (exists) {
        return prev.filter((v) => (v.id?.videoId || v.id) !== videoId);
      } else {
        return [...prev, video];
      }
    });
  };

  const isWatchLater = (videoId) => {
    return watchLater.some((v) => (v.id?.videoId || v.id) === videoId);
  };

  // Subscriptions actions
  const toggleSubscribe = (channel) => {
    setSubscriptions((prev) => {
      const exists = prev.some((c) => c.channelId === channel.channelId);
      if (exists) {
        return prev.filter((c) => c.channelId !== channel.channelId);
      } else {
        return [...prev, channel];
      }
    });
  };

  const isSubscribed = (channelId) => {
    return subscriptions.some((c) => c.channelId === channelId);
  };

  // Comments actions
  const getVideoComments = (videoId) => {
    const videoSpecific = comments[videoId] || [];
    // Seed with initial comments if none exist
    if (videoSpecific.length === 0) {
      return SEED_COMMENTS;
    }
    return videoSpecific;
  };

  const addComment = (videoId, text) => {
    if (!user) return false;
    const newComment = {
      id: `uc-${Date.now()}`,
      userName: user.name,
      text,
      timestamp: 'Just now',
    };
    
    setComments((prev) => {
      const currentVideoComments = prev[videoId] || [...SEED_COMMENTS];
      return {
        ...prev,
        [videoId]: [newComment, ...currentVideoComments],
      };
    });
    return true;
  };

  return (
    <AppContext.Provider
      value={{
        user,
        likes,
        watchLater,
        subscriptions,
        login,
        logout,
        toggleLike,
        isLiked,
        toggleWatchLater,
        isWatchLater,
        toggleSubscribe,
        isSubscribed,
        getVideoComments,
        addComment,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
