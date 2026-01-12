import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Newspaper, Clock, ExternalLink, AlertCircle, RefreshCw, TrendingUp } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

/**
 * Sports News Component
 * Fetches and displays sports news from NewsAPI.org
 * Features:
 * - Loading states with skeleton
 * - Empty state handling
 * - Error handling with retry
 * - Lazy loaded images
 * - Responsive design
 * - Pagination support
 */
export function SportsNews({ showAds = false }) {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(20);
  const [cached, setCached] = useState(false);

  /**
   * Fetch sports news from backend
   */
  async function fetchSportsNews(pageNum = 1, retry = false) {
    if (!retry) {
      setLoading(true);
      setError(null);
    }

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(
        `${API_URL}/api/news/sports?page=${pageNum}&pageSize=${pageSize}`
      );

      if (!response.ok) {
        // Handle different error status codes
        if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else if (response.status === 503) {
          throw new Error('Service temporarily unavailable. Please try again later.');
        } else if (response.status === 401) {
          throw new Error('API authentication failed.');
        } else {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
      }

      const data = await response.json();
      console.log('[SportsNews] API response:', { success: data.success, hasData: !!data.data, dataCount: data.data?.length || 0, total: data.total });

      // Handle response - data.data is the array of articles
      const articles = data.data || [];
      
      if (data.success && articles.length > 0) {
        console.log('[SportsNews] Setting news articles:', articles.length);
        setNews(articles);
        setTotal(data.total || articles.length);
        setPage(data.page || pageNum);
        setCached(data.cached || false);
        setError(null);
      } else {
        // Empty response
        console.log('[SportsNews] No articles in response');
        setNews([]);
        setTotal(0);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching sports news:', err);
      setError(err.message || 'Failed to fetch sports news');
      setNews([]);
    } finally {
      setLoading(false);
    }
  }

  /**
   * Handle retry on error
   */
  function handleRetry() {
    fetchSportsNews(page, true);
  }

  /**
   * Handle pagination
   */
  function handlePageChange(newPage) {
    if (newPage >= 1 && newPage <= Math.ceil(total / pageSize)) {
      setPage(newPage);
      fetchSportsNews(newPage);
      // Scroll to top on page change
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /**
   * Format date for display
   */
  function formatDate(dateString) {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
      if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
      if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (err) {
      return 'Recently';
    }
  }

  /**
   * Truncate text with "Read More" link
   */
  function truncateText(text, maxLength = 150) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  }

  // Fetch news on component mount
  useEffect(() => {
    fetchSportsNews(1);
  }, []);

  // Loading skeleton component
  const NewsSkeleton = () => (
    <div className="space-y-6">
      {[...Array(6)].map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 }}
          className="bg-gradient-to-br from-gray-900 to-gray-900 border border-amber-500/20 rounded-2xl overflow-hidden"
        >
          <div className="flex flex-col md:flex-row">
            {/* Image skeleton */}
            <div className="w-full md:w-64 h-48 md:h-auto bg-gray-800 animate-pulse" />
            
            {/* Content skeleton */}
            <div className="flex-1 p-6">
              <div className="h-4 bg-gray-800 rounded w-3/4 mb-3 animate-pulse" />
              <div className="h-4 bg-gray-800 rounded w-1/2 mb-4 animate-pulse" />
              <div className="space-y-2 mb-4">
                <div className="h-3 bg-gray-800 rounded animate-pulse" />
                <div className="h-3 bg-gray-800 rounded w-5/6 animate-pulse" />
              </div>
              <div className="h-3 bg-gray-800 rounded w-1/4 animate-pulse" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  // Error state component
  if (error && !loading) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Error Loading Sports News</h2>
            <p className="text-gray-400 mb-6">{error}</p>
            <motion.button
              onClick={handleRetry}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 mx-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <RefreshCw className="w-5 h-5" />
              <span>Retry</span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Empty state component
  if (!loading && !error && news.length === 0) {
    return (
      <div className="min-h-screen py-12">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Newspaper className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No Sports News Available</h2>
            <p className="text-gray-400 mb-6">
              There are no sports news articles available at the moment.
            </p>
            <motion.button
              onClick={handleRetry}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2 mx-auto"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <RefreshCw className="w-5 h-5" />
              <span>Refresh</span>
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div className="flex items-center space-x-3">
            <div className="relative">
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="absolute inset-0 bg-green-500 blur-xl opacity-50 rounded-full"
              />
              <TrendingUp className="w-8 h-8 text-green-500 relative" />
            </div>
            <div>
              <h1 className="text-4xl">Sports News</h1>
              <p className="text-gray-400">Latest updates from the world of sports</p>
            </div>
          </div>
          
          {cached && (
            <span className="px-3 py-1 bg-blue-500/20 text-blue-400 text-xs rounded-lg">
              Cached
            </span>
          )}
        </motion.div>

        {/* Loading State */}
        {loading && <NewsSkeleton />}

        {/* News Grid */}
        {!loading && news.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {news.map((article, index) => (
                <motion.article
                  key={article.articleUrl || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-gradient-to-br from-gray-900 to-gray-900 border border-amber-500/20 rounded-2xl overflow-hidden hover:border-amber-500/40 transition-all group cursor-pointer"
                  whileHover={{ y: -8 }}
                >
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <ImageWithFallback
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    {/* Source & Date */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-3 py-1 bg-amber-500/20 text-amber-500 text-xs rounded-lg">
                        {article.source}
                      </span>
                      <div className="flex items-center space-x-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(article.publishedAt)}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xl mb-3 text-white group-hover:text-green-500 transition-colors line-clamp-2">
                      {article.title}
                    </h3>

                    {/* Description */}
                    <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                      {truncateText(article.description)}
                    </p>

                    {/* Read More Link */}
                    <motion.a
                      href={article.articleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-green-500 hover:text-green-400 transition-colors text-sm font-medium"
                      whileHover={{ x: 5 }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>Read Full Article</span>
                      <ExternalLink className="w-4 h-4" />
                    </motion.a>
                  </div>
                </motion.article>
              ))}
            </div>

            {/* Pagination */}
            {total > pageSize && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center space-x-2 mt-8"
              >
                <motion.button
                  onClick={() => handlePageChange(page - 1)}
                  disabled={page === 1}
                  className="px-4 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                  whileHover={{ scale: page > 1 ? 1.05 : 1 }}
                  whileTap={{ scale: page > 1 ? 0.95 : 1 }}
                >
                  Previous
                </motion.button>

                <span className="px-4 py-2 text-gray-400">
                  Page {page} of {Math.ceil(total / pageSize)}
                </span>

                <motion.button
                  onClick={() => handlePageChange(page + 1)}
                  disabled={page >= Math.ceil(total / pageSize)}
                  className="px-4 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-700 transition-colors"
                  whileHover={{ scale: page < Math.ceil(total / pageSize) ? 1.05 : 1 }}
                  whileTap={{ scale: page < Math.ceil(total / pageSize) ? 0.95 : 1 }}
                >
                  Next
                </motion.button>
              </motion.div>
            )}

            {/* Results Count */}
            <div className="text-center mt-6 text-gray-400 text-sm">
              Showing {news.length} of {total} articles
            </div>
          </>
        )}
      </div>
    </div>
  );
}
