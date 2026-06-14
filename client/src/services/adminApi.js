/**
 * Admin API Service - Handles admin dashboard API calls
 * 
 * Features:
 * - Fetch all users
 * - Fetch all recipes
 * - Delete any recipe
 * - Get system statistics
 */

import api from './api';

// Admin email constant (for checking access)
export const ADMIN_EMAIL = 'admin@gmail.com';

/**
 * Check if user is admin based on email
 * @param {string} email - User email to check
 * @returns {boolean} - True if admin
 */
export const isAdmin = (email) => {
    return email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
};

/**
 * Get all users (admin only)
 * Returns: { _id, name, email, createdAt }
 */
export const getAllUsers = async () => {
    const response = await api.get('/admin/users');
    return response.data;
};

/**
 * Get all recipes (admin only)
 * Returns: Array of all recipes with creator info
 */
export const getAllRecipes = async () => {
    const response = await api.get('/admin/recipes');
    return response.data;
};

/**
 * Delete any recipe (admin only)
 * @param {string} recipeId - ID of recipe to delete
 */
export const deleteAnyRecipe = async (recipeId) => {
    const response = await api.delete(`/admin/recipe/${recipeId}`);
    return response.data;
};

/**
 * Get system statistics (admin only)
 * Returns: { totalUsers, totalRecipes, totalFavorites, recentRecipes }
 */
export const getSystemStats = async () => {
    const response = await api.get('/admin/stats');
    return response.data;
};

export default {
    ADMIN_EMAIL,
    isAdmin,
    getAllUsers,
    getAllRecipes,
    deleteAnyRecipe,
    getSystemStats
};