/**
 * Favorites API Service - Handles all favorites-related API calls
 * 
 * Features:
 * - Get all favorite recipes for current user
 * - Add a recipe to favorites
 * - Remove a recipe from favorites
 * - Check if a recipe is favorited
 */

import api from './api';

// Get all favorite recipes for the current user
export const getFavorites = async () => {
    const response = await api.get('/favorites');
    return response.data;
};

// Add a recipe to favorites
export const addFavorite = async (recipeId) => {
    const response = await api.post('/favorites', { recipeId });
    return response.data;
};

// Remove a recipe from favorites
export const removeFavorite = async (recipeId) => {
    const response = await api.delete(`/favorites/${recipeId}`);
    return response.data;
};

// Check if a recipe is favorited by current user
export const checkFavorite = async (recipeId) => {
    const response = await api.get(`/favorites/check/${recipeId}`);
    return response.data;
};

export default {
    getFavorites,
    addFavorite,
    removeFavorite,
    checkFavorite
};
