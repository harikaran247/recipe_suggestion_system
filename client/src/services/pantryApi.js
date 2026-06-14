/**
 * Pantry API Service - Handles all pantry-related API calls
 * 
 * Features:
 * - CRUD operations for pantry items
 * - Fetch expiring items
 * - Fetch matching recipes
 * - Fetch recipes that can be made
 * - Fetch suggested recipes from pantry
 */

import api from './api';

// Get all pantry items (sorted by expiry date)
export const getPantryItems = async () => {
    const response = await api.get('/pantry');
    return response.data;
};

// Add a new pantry item
export const addPantryItem = async (itemData) => {
    const response = await api.post('/pantry', itemData);
    return response.data;
};

// Update a pantry item
export const updatePantryItem = async (id, itemData) => {
    const response = await api.put(`/pantry/${id}`, itemData);
    return response.data;
};

// Delete a pantry item
export const deletePantryItem = async (id) => {
    const response = await api.delete(`/pantry/${id}`);
    return response.data;
};

// Get items expiring within 3 days
export const getExpiringItems = async () => {
    const response = await api.get('/pantry/expiring');
    return response.data;
};

// Get recipes that match pantry ingredients
export const getMatchingRecipes = async () => {
    const response = await api.get('/pantry/matching-recipes');
    return response.data;
};

// Get recipes that can be made with current pantry
export const getCanMakeRecipes = async () => {
    const response = await api.get('/pantry/can-make');
    return response.data;
};

/**
 * Get AI-powered recipe suggestions based on pantry ingredients
 * Uses the new /api/recipes/ai-suggest endpoint
 * Returns smart recommendation with labels and match info
 */
export const getSuggestedRecipesFromPantry = async () => {
    const response = await api.get('/recipes/ai-suggest');
    return response.data.suggestions || [];
};

/**
 * What Can I Cook Now - get recipes from user's pantry
 * Uses /api/recipes/from-pantry endpoint
 * Returns recipes user can cook with existing ingredients
 */
export const getWhatCanICookNow = async () => {
    const response = await api.get('/recipes/from-pantry');
    return response.data;
};

export default {
    getPantryItems,
    addPantryItem,
    updatePantryItem,
    deletePantryItem,
    getExpiringItems,
    getMatchingRecipes,
    getCanMakeRecipes,
    getSuggestedRecipesFromPantry,
    getWhatCanICookNow
};