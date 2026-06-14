const Favorite = require('../models/Favorite');
const Recipe = require('../models/Recipe');

// @desc    Get all favorite recipes for a user
// @route   GET /api/favorites
// @access  Private
const getFavorites = async (req, res) => {
    try {
        const favorites = await Favorite.find({ userId: req.user.id })
            .populate('recipeId')
            .sort({ createdAt: -1 });
        
        // Filter out any favorites where recipe might have been deleted
        const recipes = favorites
            .filter(fav => fav.recipeId !== null)
            .map(fav => fav.recipeId);
        
        res.json(recipes);
    } catch (error) {
        console.error('Error getting favorites:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Add a recipe to favorites
// @route   POST /api/favorites
// @access  Private
const addFavorite = async (req, res) => {
    try {
        const { recipeId } = req.body;
        
        // Check if recipe exists
        const recipe = await Recipe.findById(recipeId);
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }
        
        // Check if already favorited
        const existingFavorite = await Favorite.findOne({
            userId: req.user.id,
            recipeId
        });
        
        if (existingFavorite) {
            return res.status(400).json({ message: 'Recipe already in favorites' });
        }
        
        const favorite = await Favorite.create({
            userId: req.user.id,
            recipeId
        });
        
        res.status(201).json({ message: 'Recipe added to favorites', favorite });
    } catch (error) {
        console.error('Error adding favorite:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Remove a recipe from favorites
// @route   DELETE /api/favorites/:recipeId
// @access  Private
const removeFavorite = async (req, res) => {
    try {
        const { recipeId } = req.params;
        
        const favorite = await Favorite.findOneAndDelete({
            userId: req.user.id,
            recipeId
        });
        
        if (!favorite) {
            return res.status(404).json({ message: 'Favorite not found' });
        }
        
        res.json({ message: 'Recipe removed from favorites' });
    } catch (error) {
        console.error('Error removing favorite:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Check if a recipe is favorited by user
// @route   GET /api/favorites/check/:recipeId
// @access  Private
const checkFavorite = async (req, res) => {
    try {
        const { recipeId } = req.params;
        
        const favorite = await Favorite.findOne({
            userId: req.user.id,
            recipeId
        });
        
        res.json({ isFavorite: !!favorite });
    } catch (error) {
        console.error('Error checking favorite:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = {
    getFavorites,
    addFavorite,
    removeFavorite,
    checkFavorite
};
