/**
 * Pantry Routes - API endpoints for pantry management
 * 
 * Endpoints:
 * - GET /api/pantry - Get all pantry items
 * - POST /api/pantry - Add a new pantry item
 * - PUT /api/pantry/:id - Update a pantry item
 * - DELETE /api/pantry/:id - Delete a pantry item
 * - GET /api/pantry/expiring - Get expiring items
 * - GET /api/pantry/matching-recipes - Get recipes matching pantry
 * - GET /api/pantry/can-make - Get recipes that can be made
 */

const express = require('express');
const router = express.Router();
const { 
    getPantryItems, 
    addPantryItem, 
    updatePantryItem, 
    deletePantryItem,
    getExpiringItems,
    getMatchingRecipes,
    getCanMakeRecipes
} = require('../controllers/pantryController');
const auth = require('../middleware/authMiddleware');

// All routes require authentication
router.use(auth.protect);

// Get all pantry items (sorted by expiry)
router.get('/', getPantryItems);

// Add a new pantry item
router.post('/', addPantryItem);

// Update a pantry item
router.put('/:id', updatePantryItem);

// Delete a pantry item
router.delete('/:id', deletePantryItem);

// Get expiring items (within 3 days)
router.get('/expiring', getExpiringItems);

// Get recipes that match pantry ingredients
router.get('/matching-recipes', getMatchingRecipes);

// Get recipes that can be made with current pantry
router.get('/can-make', getCanMakeRecipes);

module.exports = router;