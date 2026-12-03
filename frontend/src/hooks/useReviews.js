import { useState } from 'react';
import api from '../utils/api';

export const useReviews = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Create a new review
  const createReview = async (reviewData) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.post('/api/reviews', reviewData);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create review';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Update a review
  const updateReview = async (reviewId, reviewData) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.put(`/api/reviews/${reviewId}`, reviewData);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to update review';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Delete a review
  const deleteReview = async (reviewId) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.delete(`/api/reviews/${reviewId}`);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to delete review';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Mark review as helpful
  const markHelpful = async (reviewId) => {
    try {
      setError(null);
      const res = await api.put(`/api/reviews/${reviewId}/helpful`);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to mark as helpful';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  // Unmark review as helpful
  const unmarkHelpful = async (reviewId) => {
    try {
      setError(null);
      const res = await api.put(`/api/reviews/${reviewId}/unhelpful`);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to unmark as helpful';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  // Add farmer response
  const addResponse = async (reviewId, text) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.put(`/api/reviews/${reviewId}/response`, { text });
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to add response';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Check if user can review a product
  const canReview = async (productId) => {
    try {
      setError(null);
      const res = await api.get(`/api/reviews/can-review/${productId}`);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to check review eligibility';
      setError(errorMsg);
      return { canReview: false, reason: 'error' };
    }
  };

  // Get user's reviews
  const getUserReviews = async (page = 1, limit = 10) => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/api/reviews/user/me?page=${page}&limit=${limit}`);
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to fetch reviews';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createReview,
    updateReview,
    deleteReview,
    markHelpful,
    unmarkHelpful,
    addResponse,
    canReview,
    getUserReviews,
  };
};
