const Recipe = require('../models/Recipe');
const { ingredientsMatch, calculateMatchPercentage, getCategoryPriority } = require('../utils/ingredientMatcher');

/**
 * @desc    Helper function to calculate ingredient match between user ingredients and recipe ingredients
 * @param   {string[]} userIngredients - Array of ingredients user has
 * @param   {string[]} recipeIngredients - Array of ingredients in recipe
 * @returns {object} - Object containing matched ingredients, missing ingredients, and match percentage
 */
const calculateIngredientMatch = (userIngredients, recipeIngredients) => {
    const matched = [];
    const missing = [];
    
    // Find matched and missing ingredients using fuzzy matching
    for (const recipeIng of recipeIngredients) {
        let isMatched = false;
        for (const userIng of userIngredients) {
            if (ingredientsMatch(userIng, recipeIng)) {
                matched.push(recipeIng);
                isMatched = true;
                break;
            }
        }
        if (!isMatched) {
            missing.push(recipeIng);
        }
    }
    
    // Calculate match percentage
    const totalRecipeIngredients = recipeIngredients.length;
    const matchPercentage = calculateMatchPercentage(matched.length, totalRecipeIngredients);
    
    return {
        matched,
        missing,
        match_percentage: matchPercentage
    };
};

// @desc    Get all recipes
// @route   GET /api/recipes
// @access  Public
const getRecipes = async (req, res) => {
    try {
        let query = {};
        if (req.query.keyword) {
            query = {
                $or: [
                    { title: { $regex: req.query.keyword, $options: 'i' } },
                    { ingredients: { $regex: req.query.keyword, $options: 'i' } }
                ]
            }
        }
        if (req.query.category) {
            query.category = req.query.category;
        }

        const recipes = await Recipe.find(query).populate('createdBy', 'name');
        res.json(recipes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single recipe
// @route   GET /api/recipes/:id
// @access  Public
const getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id).populate('createdBy', 'name');
        if (recipe) {
            res.json(recipe);
        } else {
            res.status(404).json({ message: 'Recipe not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a recipe
// @route   POST /api/recipes
// @access  Private
const createRecipe = async (req, res) => {
    try {
        console.log('createRecipe body:', req.body);
        console.log('createRecipe file:', req.file);

        const { title, description, ingredients, steps, cookingTime, category } = req.body;

        let parsedIngredients = ingredients;
        let parsedSteps = steps;
        try {
            if (typeof ingredients === 'string') parsedIngredients = JSON.parse(ingredients);
            if (typeof steps === 'string') parsedSteps = JSON.parse(steps);
        } catch (e) {
            console.error('JSON Parse Error:', e);
            // keep as is
        }

        console.log('Parsed Ingredients:', parsedIngredients);

        const recipe = new Recipe({
            title,
            description,
            ingredients: parsedIngredients,
            steps: parsedSteps,
            cookingTime,
            category,
            imageUrl: req.file ? `/uploads/${req.file.filename}` : '',
            createdBy: req.user._id,
        });
        const createdRecipe = await recipe.save();
        res.status(201).json(createdRecipe);
    } catch (error) {
        console.error('createRecipe Error:', error.message);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a recipe
// @route   DELETE /api/recipes/:id
// @access  Private
const updateRecipe = async (req, res) => {
    try {
        const { title, description, ingredients, steps, cookingTime, category } = req.body;
        const recipe = await Recipe.findById(req.params.id);

        if (recipe) {
            if (recipe.createdBy.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }

            let parsedIngredients = ingredients;
            let parsedSteps = steps;
            try {
                if (typeof ingredients === 'string') parsedIngredients = JSON.parse(ingredients);
                if (typeof steps === 'string') parsedSteps = JSON.parse(steps);
            } catch (e) {
                // keep as is
            }

            recipe.title = title || recipe.title;
            recipe.description = description || recipe.description;
            recipe.ingredients = parsedIngredients || recipe.ingredients;
            recipe.steps = parsedSteps || recipe.steps;
            recipe.cookingTime = cookingTime || recipe.cookingTime;
            recipe.category = category || recipe.category;
            if (req.file) {
                recipe.imageUrl = `/uploads/${req.file.filename}`;
            }

            const updatedRecipe = await recipe.save();
            res.json(updatedRecipe);
        } else {
            res.status(404).json({ message: 'Recipe not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (recipe) {
            if (recipe.createdBy.toString() !== req.user._id.toString()) {
                return res.status(401).json({ message: 'Not authorized' });
            }
            await recipe.deleteOne();
            res.json({ message: 'Recipe removed' });
        } else {
            res.status(404).json({ message: 'Recipe not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

/**
 * @desc    Suggest recipes based on user available ingredients
 * @route   GET /api/recipes/suggest?ingredients=rice,egg
 * @access  Public
 * 
 * Example request URL:
 * http://localhost:5000/api/recipes/suggest?ingredients=rice,egg,onion
 */
const suggestRecipes = async (req, res) => {
    try {
        // Get ingredients from query parameter (comma-separated)
        const { ingredients } = req.query;

        // Validate input
        if (!ingredients) {
            return res.status(400).json({ message: 'Please provide ingredients parameter' });
        }

        // Convert user input to array and clean up
        const userIngredients = ingredients
            .split(',')
            .map(ing => ing.trim())
            .filter(ing => ing.length > 0);

        if (userIngredients.length === 0) {
            return res.status(400).json({ message: 'Please provide valid ingredients' });
        }

        // Fetch all recipes
        const recipes = await Recipe.find({});

        // Calculate match for each recipe using improved matching
        const matchedRecipes = recipes
            .map(recipe => {
                const result = calculateIngredientMatch(userIngredients, recipe.ingredients);
                const categoryPriority = getCategoryPriority(recipe.category, userIngredients);
                return {
                    title: recipe.title,
                    match_percentage: result.match_percentage,
                    matched: result.matched,
                    missing: result.missing,
                    category: recipe.category,
                    cookingTime: recipe.cookingTime,
                    imageUrl: recipe.imageUrl,
                    _categoryPriority: categoryPriority
                };
            })
            // Filter out recipes below 40% match
            .filter(recipe => recipe.match_percentage >= 40)
            // Sort by highest match percentage, then by category priority
            .sort((a, b) => {
                if (b.match_percentage !== a.match_percentage) {
                    return b.match_percentage - a.match_percentage;
                }
                return a._categoryPriority - b._categoryPriority;
            })
            // Return only top 10
            .slice(0, 10);

        res.json(matchedRecipes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getRecipes, getRecipeById, createRecipe, deleteRecipe, updateRecipe, suggestRecipes };
