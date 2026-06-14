/**
 * Admin Routes - Admin dashboard API endpoints
 * 
 * Endpoints (all require admin authentication):
 * - GET /api/admin/users - Get all users
 * - GET /api/admin/recipes - Get all recipes
 * - DELETE /api/admin/recipe/:id - Delete any recipe
 * - GET /api/admin/stats - Get system statistics
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { adminMiddleware } = require('../middleware/adminMiddleware');
const User = require('../models/User');
const Recipe = require('../models/Recipe');
const Favorite = require('../models/Favorite');

// Apply protect middleware to all admin routes
// Then apply adminMiddleware to verify admin access
router.use(protect);
router.use(adminMiddleware);

/**
 * @desc    Get all users (name, email only)
 * @route   GET /api/admin/users
 * @access  Admin only
 * 
 * Example: GET http://localhost:5000/api/admin/users
 */
router.get('/users', async (req, res) => {
    try {
        // Get all users with only name and email (exclude password)
        const users = await User.find({}).select('name email createdAt');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Get all recipes
 * @route   GET /api/admin/recipes
 * @access  Admin only
 * 
 * Example: GET http://localhost:5000/api/admin/recipes
 */
router.get('/recipes', async (req, res) => {
    try {
        // Get all recipes with creator info
        const recipes = await Recipe.find({})
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 }); // Most recent first
        res.json(recipes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Delete any recipe (admin can delete any recipe)
 * @route   DELETE /api/admin/recipe/:id
 * @access  Admin only
 * 
 * Example: DELETE http://localhost:5000/api/admin/recipe/123abc
 */
router.delete('/recipe/:id', async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        
        if (!recipe) {
            return res.status(404).json({ message: 'Recipe not found' });
        }

        // Delete the recipe
        await recipe.deleteOne();
        
        // Also remove from favorites
        await Favorite.deleteMany({ recipeId: req.params.id });
        
        res.json({ message: 'Recipe deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Get system statistics
 * @route   GET /api/admin/stats
 * @access  Admin only
 * 
 * Returns:
 * - Total users count
 * - Total recipes count
 * - Total favorites count
 * - Recent recipes (latest 5)
 */
router.get('/stats', async (req, res) => {
    try {
        // Get counts
        const totalUsers = await User.countDocuments();
        const totalRecipes = await Recipe.countDocuments();
        const totalFavorites = await Favorite.countDocuments();

        // Get recent recipes (latest 5)
        const recentRecipes = await Recipe.find({})
            .select('title category createdAt')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            totalUsers,
            totalRecipes,
            totalFavorites,
            recentRecipes
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;