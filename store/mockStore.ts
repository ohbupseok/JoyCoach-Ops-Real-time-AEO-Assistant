
import { useState, useEffect, useCallback } from 'react';
import { AEOPost, UserProfile } from '../types';
import { fetchTrendingKeywords } from '../services/geminiService';

interface TrendingItem {
  keyword: string;
  reason: string;
  sourceTitle?: string;
}

export const useMockStore = () => {
  const [posts, setPosts] = useState<AEOPost[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  
  // Global Trend State
  const [trends, setTrends] = useState<TrendingItem[]>([]);
  const [isTrendsLoading, setIsTrendsLoading] = useState(false);
  const [lastTrendFetch, setLastTrendFetch] = useState<number | null>(null);

  useEffect(() => {
    // Initial Load
    const savedPosts = localStorage.getItem('joycoach_posts');
    if (savedPosts) {
      setPosts(JSON.parse(savedPosts));
    }

    const savedUser = localStorage.getItem('joycoach_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    const savedTrends = localStorage.getItem('joycoach_trends');
    if (savedTrends) {
      setTrends(JSON.parse(savedTrends));
    }
  }, []);

  const savePost = (post: AEOPost) => {
    const updated = [post, ...posts];
    setPosts(updated);
    localStorage.setItem('joycoach_posts', JSON.stringify(updated));
  };

  const deletePost = (id: string) => {
    const updated = posts.filter(p => p.id !== id);
    setPosts(updated);
    localStorage.setItem('joycoach_posts', JSON.stringify(updated));
  };

  const login = (email: string) => {
    const newUser = { id: 'user_' + Date.now(), email, role: 'Content Marketer' };
    setUser(newUser);
    localStorage.setItem('joycoach_user', JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('joycoach_user');
  };

  const triggerTrendFetch = useCallback(async () => {
    if (isTrendsLoading) return;
    
    setIsTrendsLoading(true);
    try {
      const data = await fetchTrendingKeywords();
      setTrends(data);
      setLastTrendFetch(Date.now());
      localStorage.setItem('joycoach_trends', JSON.stringify(data));
    } catch (e) {
      console.error("Failed to fetch trends in store", e);
    } finally {
      setIsTrendsLoading(false);
    }
  }, [isTrendsLoading]);

  return { 
    posts, 
    user, 
    savePost, 
    deletePost, 
    login, 
    logout,
    trends,
    isTrendsLoading,
    triggerTrendFetch,
    lastTrendFetch
  };
};
