/**
 * Smart Recipe Recommendation Service (Simplified)
 * 
 * Features:
 * - Smart ingredient matching (egg/eggs, tomato/tomatoes)
 * - 40% match threshold filtering
 * - Sweet/Savory taste profile detection
 * - Category-aware sorting (Desserts/Drinks for sweet, Veg/Non-Veg for savory)
 * - Expiring ingredient priority
 */

const { normalizeIngredient, ingredientsMatch, getCategoryPriority } = require('../utils/ingredientMatcher');

const MIN_MATCH_THRESHOLD = 40;

/**
 * Calculate match with fuzzy matching
 */
const calculateMatch = (recipeIngredients, userIngredients) => {
    const matched = [];
    const missing = [];
    
    for (const ri of recipeIngredients) {
        const isMatched = userIngredients.some(ui => ingredientsMatch(ui, ri));
        if (isMatched) {
            matched.push(ri);
        } else {
            missing.push(ri);
        }
    }
    
    const total = recipeIngredients.length;
    const matchPercentage = total > 0 ? Math.round((matched.length / total) * 100) : 0;
    
    if (matchPercentage < MIN_MATCH_THRESHOLD) {
        return null;
    }
    
    return {
        matchPercentage,
        matched,
        missing,
        canMake: missing.length === 0
    };
};

const getSuggestionsForIngredients = async (ingredients, recipes, limit = 5) => {
    const normalizedIngredients = ingredients.map(i => i.trim().toLowerCase()).filter(i => i);
    
    if (normalizedIngredients.length === 0) {
        return {
            success: false,
            suggestions: [],
            count: 0,
            message: "No valid ingredients provided"
        };
    }
    
    const candidates = [];
    
    for (const recipe of recipes) {
        const recipeIngredients = recipe.ingredients || [];
        const result = calculateMatch(recipeIngredients, normalizedIngredients);
        
        if (result) {
            // Calculate category priority based on user ingredients
            const categoryPriority = getCategoryPriority(recipe.category, normalizedIngredients);
            
            candidates.push({
                _id: recipe._id,
                title: recipe.title,
                description: recipe.description,
                imageUrl: recipe.imageUrl,
                category: recipe.category,
                cookingTime: recipe.cookingTime,
                
                ai_suggestion: {
                    match_percentage: result.matchPercentage,
                    label: result.matchPercentage >= 80 ? "You can cook this now" : "Good Match",
                    label_color: result.matchPercentage >= 80 ? "green" : "yellow",
                    matched_ingredients: result.matched,
                    missing_ingredients: result.missing,
                    can_make: result.canMake,
                    summary: result.canMake 
                        ? "You have all ingredients!" 
                        : `Missing: ${result.missing.slice(0, 2).join(', ')}`,
                    confidence: result.matchPercentage >= 50 ? "high" : "medium"
                },
                
                _score: result.matchPercentage,
                _categoryPriority: categoryPriority
            });
        }
    }
    
    // Sort by:
    // 1. Highest match percentage (descending)
    // 2. Category priority (lower number = higher priority)
    candidates.sort((a, b) => {
        if (a._score !== b._score) {
            return b._score - a._score;
        }
        return a._categoryPriority - b._categoryPriority;
    });
    
    const suggestions = candidates.slice(0, limit);
    
    if (suggestions.length === 0) {
        return {
            success: true,
            suggestions: [],
            count: 0,
            message: "No recipes found with 40% or higher ingredient match"
        };
    }
    
    return {
        success: true,
        suggestions,
        count: suggestions.length,
        message: `Found ${suggestions.length} recipe suggestions`
    };
};

const getSuggestionsForPantry = async (pantryItems, recipes, limit = 5) => {
    const userIngredients = pantryItems.map(item => item.ingredient);
    return getSuggestionsForIngredients(userIngredients, recipes, limit);
};

module.exports = {
    getSuggestionsForPantry,
    getSuggestionsForIngredients
};
