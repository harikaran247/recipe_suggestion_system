/**
 * Pantry Controller - Handles all pantry-related operations
 * 
 * Features:
 * - CRUD operations for pantry items
 * - Expiry status calculation (fresh, expiring soon, expired)
 * - Recipe matching based on available ingredients
 * - Missing ingredient detection
 */

const PantryItem = require('../models/PantryItem');
const Recipe = require('../models/Recipe');

/**
 * Calculate expiry status for an item
 * @param {Date} expiryDate - The expiry date of the item
 * @returns {Object} - Status object with status, color, and days remaining
 */
const calculateExpiryStatus = (expiryDate) => {
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffTime = expiry - now;
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (daysRemaining <= 0) {
        return {
            status: 'expired',
            color: 'red',
            daysRemaining: daysRemaining,
            label: 'Expired'
        };
    } else if (daysRemaining <= 3) {
        return {
            status: 'expiring_soon',
            color: 'yellow',
            daysRemaining: daysRemaining,
            label: `Expires in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}`
        };
    } else {
        return {
            status: 'fresh',
            color: 'green',
            daysRemaining: daysRemaining,
            label: `${daysRemaining} days left`
        };
    }
};

/**
 * Get all pantry items for a user, sorted by expiry date
 * GET /api/pantry
 */
const getPantryItems = async (req, res) => {
    try {
        const pantryItems = await PantryItem.find({ user: req.user.id })
            .sort({ expiryDate: 1 }); // Sort by expiry date (soonest first)

        // Add expiry status to each item
        const itemsWithStatus = pantryItems.map(item => ({
            ...item.toObject(),
            expiryStatus: calculateExpiryStatus(item.expiryDate)
        }));

        res.json(itemsWithStatus);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Add a new pantry item
 * POST /api/pantry
 */
const addPantryItem = async (req, res) => {
    try {
        const { ingredient, quantity, expiryDate, category } = req.body;

        const pantryItem = new PantryItem({
            user: req.user.id,
            ingredient,
            quantity,
            expiryDate,
            category
        });

        const savedItem = await pantryItem.save();
        
        res.status(201).json({
            ...savedItem.toObject(),
            expiryStatus: calculateExpiryStatus(savedItem.expiryDate)
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

/**
 * Update a pantry item
 * PUT /api/pantry/:id
 */
const updatePantryItem = async (req, res) => {
    try {
        const { ingredient, quantity, expiryDate, category } = req.body;

        const pantryItem = await PantryItem.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if (!pantryItem) {
            return res.status(404).json({ message: 'Pantry item not found' });
        }

        if (ingredient) pantryItem.ingredient = ingredient;
        if (quantity) pantryItem.quantity = quantity;
        if (expiryDate) pantryItem.expiryDate = expiryDate;
        if (category) pantryItem.category = category;

        const updatedItem = await pantryItem.save();

        res.json({
            ...updatedItem.toObject(),
            expiryStatus: calculateExpiryStatus(updatedItem.expiryDate)
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

/**
 * Delete a pantry item
 * DELETE /api/pantry/:id
 */
const deletePantryItem = async (req, res) => {
    try {
        const pantryItem = await PantryItem.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!pantryItem) {
            return res.status(404).json({ message: 'Pantry item not found' });
        }

        res.json({ message: 'Pantry item removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Get expiring items (within 3 days)
 * GET /api/pantry/expiring
 */
const getExpiringItems = async (req, res) => {
    try {
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

        const expiringItems = await PantryItem.find({
            user: req.user.id,
            expiryDate: { $lte: threeDaysFromNow }
        }).sort({ expiryDate: 1 });

        const itemsWithStatus = expiringItems.map(item => ({
            ...item.toObject(),
            expiryStatus: calculateExpiryStatus(item.expiryDate)
        }));

        res.json(itemsWithStatus);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Match recipes with available pantry ingredients
 * GET /api/pantry/matching-recipes
 * 
 * Returns recipes that can be made with available ingredients,
 * highlighting those that use expiring ingredients
 */
const getMatchingRecipes = async (req, res) => {
    try {
        // Get all pantry items for the user
        const pantryItems = await PantryItem.find({ user: req.user.id });
        
        if (pantryItems.length === 0) {
            return res.json({
                matchingRecipes: [],
                message: 'No ingredients in pantry'
            });
        }

        // Extract ingredient names from pantry (lowercase for matching)
        const pantryIngredients = pantryItems.map(item => 
            item.ingredient.toLowerCase().trim()
        );
        
        // Get expiring ingredients
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
        
        const expiringItems = pantryItems.filter(item => 
            new Date(item.expiryDate) <= threeDaysFromNow
        );
        const expiringIngredientNames = expiringItems.map(item => 
            item.ingredient.toLowerCase().trim()
        );

        // Get all recipes
        const recipes = await Recipe.find({});

        // Match recipes with pantry ingredients
        const matchingRecipes = recipes.map(recipe => {
            const recipeIngredients = recipe.ingredients.map(ing => 
                ing.toLowerCase().trim()
            );

            // Find available ingredients
            const availableIngredients = recipeIngredients.filter(ing => 
                pantryIngredients.some(pantryIng => 
                    pantryIng.includes(ing) || ing.includes(pantryIng)
                )
            );

            // Find missing ingredients
            const missingIngredients = recipeIngredients.filter(ing => 
                !pantryIngredients.some(pantryIng => 
                    pantryIng.includes(ing) || ing.includes(pantryIng)
                )
            );

            // Calculate match percentage
            const matchPercentage = Math.round(
                (availableIngredients.length / recipeIngredients.length) * 100
            );

            // Check if recipe uses expiring ingredients
            const usesExpiringIngredients = recipeIngredients.filter(ing =>
                expiringIngredientNames.some(expIng =>
                    expIng.includes(ing) || ing.includes(expIng)
                )
            );

            return {
                ...recipe.toObject(),
                availableIngredients,
                missingIngredients,
                matchPercentage,
                usesExpiringIngredients,
                canMake: missingIngredients.length === 0,
                hasExpiringIngredients: usesExpiringIngredients.length > 0
            };
        });

        // Sort by match percentage and expiring ingredients
        matchingRecipes.sort((a, b) => {
            // First priority: Can make and uses expiring ingredients
            if (a.canMake && a.hasExpiringIngredients && !b.canMake) return -1;
            if (b.canMake && b.hasExpiringIngredients && !a.canMake) return 1;
            // Second priority: Match percentage
            return b.matchPercentage - a.matchPercentage;
        });

        res.json({
            matchingRecipes,
            pantryIngredients,
            expiringIngredients: expiringIngredientNames
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * Get recipes that can be made with current pantry (filter)
 * GET /api/pantry/can-make
 */
const getCanMakeRecipes = async (req, res) => {
    try {
        const pantryItems = await PantryItem.find({ user: req.user.id });
        
        if (pantryItems.length === 0) {
            return res.json([]);
        }

        const pantryIngredients = pantryItems.map(item => 
            item.ingredient.toLowerCase().trim()
        );

        const recipes = await Recipe.find({});

        const canMakeRecipes = recipes
            .map(recipe => {
                const recipeIngredients = recipe.ingredients.map(ing => 
                    ing.toLowerCase().trim()
                );

                const availableIngredients = recipeIngredients.filter(ing => 
                    pantryIngredients.some(pantryIng => 
                        pantryIng.includes(ing) || ing.includes(pantryIng)
                    )
                );

                const missingIngredients = recipeIngredients.filter(ing => 
                    !pantryIngredients.some(pantryIng => 
                        pantryIng.includes(ing) || ing.includes(pantryIng)
                    )
                );

                return {
                    ...recipe.toObject(),
                    availableIngredients,
                    missingIngredients,
                    canMake: missingIngredients.length === 0
                };
            })
            .filter(recipe => recipe.canMake);

        res.json(canMakeRecipes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getPantryItems,
    addPantryItem,
    updatePantryItem,
    deletePantryItem,
    getExpiringItems,
    getMatchingRecipes,
    getCanMakeRecipes,
    calculateExpiryStatus
};