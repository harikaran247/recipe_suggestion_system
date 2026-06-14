/**
 * AI Recipe API Service
 * 
 * Note: The AI generation endpoints are now consolidated into /api/recipes/ai-suggest
 * This file keeps save functionality for generated recipes
 */

import api from './api';

/**
 * Save a generated recipe to database
 * @param {object} recipeData - Recipe data to save
 * @returns {object} - Saved recipe
 */
export const saveGeneratedRecipe = async (recipeData) => {
    const response = await api.post('/recipes', recipeData);
    return response.data;
};

export default {
    saveGeneratedRecipe
};