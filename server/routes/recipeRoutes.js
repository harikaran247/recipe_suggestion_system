const express = require('express');
const router = express.Router();
const { getRecipes, getRecipeById, createRecipe, deleteRecipe, updateRecipe, suggestRecipes } = require('../controllers/recipeController');
const { protect } = require('../middleware/authMiddleware');
const multer = require('multer');
const path = require('path');
const { getSuggestionsForPantry, getSuggestionsForIngredients } = require('../services/recipeRecommendationService');

// Multer config
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    },
});

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png|webp/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb('Error: Images Only!');
        }
    },
});

// @desc    Suggest recipes based on ingredients
// @route   GET /api/recipes/suggest?ingredients=rice,egg
// @access  Public
// Example: http://localhost:5000/api/recipes/suggest?ingredients=rice,egg
router.get('/suggest', suggestRecipes);

// @desc    AI-powered recipe suggestions (smart recommendations)
// @route   GET /api/recipes/ai-suggest
// @access  Private (uses pantry) or Public (uses ?ingredients= query)
// Returns top 5 recommendations with smart labels
router.get('/ai-suggest', protect, async (req, res) => {
    try {
        const Recipe = require('../models/Recipe');
        const recipes = await Recipe.find({});
        
        // If user is logged in, use pantry ingredients
        if (req.user) {
            const PantryItem = require('../models/PantryItem');
            const pantryItems = await PantryItem.find({ user: req.user.id });
            
            if (pantryItems.length > 0) {
                const result = await getSuggestionsForPantry(pantryItems, recipes, 5);
                return res.json(result);
            }
        }
        
        // Otherwise use query ingredients
        const { ingredients } = req.query;
        if (ingredients) {
            const ingredientList = ingredients.split(',').map(i => i.trim()).filter(i => i);
            const result = await getSuggestionsForIngredients(ingredientList, recipes, 5);
            return res.json(result);
        }
        
        res.json({ 
            message: 'Provide ingredients or add items to your pantry',
            example: '/api/recipes/ai-suggest?ingredients=rice,egg,tomato'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    What Can I Cook Now - suggest recipes from user's pantry
// @route   GET /api/recipes/from-pantry
// @access  Private (requires authentication)
router.get('/from-pantry', protect, async (req, res) => {
    try {
        const PantryItem = require('../models/PantryItem');
        const Recipe = require('../models/Recipe');
        
        const pantryItems = await PantryItem.find({ user: req.user.id });
        
        if (pantryItems.length === 0) {
            return res.json({ 
                success: true,
                suggestions: [],
                count: 0,
                message: 'Your pantry is empty. Add ingredients first.',
                emptyPantry: true
            });
        }
        
        const userIngredients = pantryItems.map(item => item.ingredient);
        const recipes = await Recipe.find({});
        
        const result = await getSuggestionsForPantry(pantryItems, recipes, 5);
        
        if (result.suggestions.length === 0) {
            return res.json({
                success: true,
                suggestions: [],
                count: 0,
                message: 'No recipes found based on your pantry. Try adding more ingredients.'
            });
        }
        
        res.json({
            success: true,
            suggestions: result.suggestions,
            count: result.count,
            based_on: userIngredients,
            message: `Found ${result.count} recipes you can cook now!`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/**
 * @desc    Suggest recipes based on user's pantry ingredients (Advanced)
 * @route   GET /api/recipes/suggest-from-pantry
 * @access  Private (requires authentication)
 * 
 * Features:
 * - Smart ingredient matching (egg ??? eggs, tomato ??? tomatoes)
 * - Expiring ingredient priority
 * - Improved match percentage calculation
 * - Categorized results (Best/Good/Low Match)
 * 
 * Example request:
 * GET http://localhost:5000/api/recipes/suggest-from-pantry
 */
router.get('/suggest-from-pantry', protect, async (req, res) => {
    try {
        // Import models and utility
        const PantryItem = require('../models/PantryItem');
        const Recipe = require('../models/Recipe');
        const { matchRecipesWithPantry } = require('../utils/ingredientMatcher');
        
        // Fetch pantry ingredients for the logged-in user
        const pantryItems = await PantryItem.find({ user: req.user.id });
        
        if (pantryItems.length === 0) {
            return res.json({ message: 'No ingredients found in your pantry' });
        }
        
        // Fetch all recipes from database
        const recipes = await Recipe.find({});
        
        // Use advanced matching logic
        const matchedRecipes = matchRecipesWithPantry(pantryItems, recipes, 10);
        
        res.json(matchedRecipes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.route('/').get(getRecipes).post(protect, upload.single('image'), createRecipe);
router.route('/:id').get(getRecipeById).delete(protect, deleteRecipe).put(protect, upload.single('image'), updateRecipe);

module.exports = router;
