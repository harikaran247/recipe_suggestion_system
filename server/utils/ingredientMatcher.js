/**
 * Smart Ingredient Matching Utilities
 * 
 * Features:
 * - Normalizes ingredient names (handles singular/plural variations)
 * - Fuzzy matching for similar ingredients
 * - Efficient set-based operations
 * - Expiring ingredient detection
 * - Sweet/savory taste profile detection
 * - Category-aware sorting (desserts for sweet, meals for savory)
 */

// Common singular/plural mappings
const SINGULAR_PLURAL_MAP = {
    'egg': ['eggs', 'egg'],
    'tomato': ['tomatoes', 'tomato'],
    'potato': ['potatoes', 'potato'],
    'onion': ['onions', 'onion'],
    'carrot': ['carrots', 'carrot'],
    'chicken': ['chickens', 'chicken'],
    'fish': ['fishes', 'fish'],
    'leaf': ['leaves', 'leaf'],
    'loaf': ['loaves', 'loaf'],
    'slice': ['slices', 'slice'],
    'piece': ['pieces', 'piece'],
    'clove': ['cloves', 'clove'],
    'stalk': ['stalks', 'stalk'],
    'bunch': ['bunches', 'bunch'],
    'handful': ['handfuls', 'handful'],
    'cup': ['cups', 'cup'],
    'tablespoon': ['tablespoons', 'tablespoon'],
    'teaspoon': ['teaspoons', 'teaspoon'],
    'pinch': ['pinches', 'pinch'],
    'dash': ['dashes', 'dash'],
    'sprig': ['sprigs', 'sprig'],
    'cube': ['cubes', 'cube'],
    'slice': ['slices', 'slice'],
    'can': ['cans', 'can'],
    'bottle': ['bottles', 'bottle'],
    'package': ['packages', 'package'],
    'packet': ['packets', 'packet'],
    'jar': ['jars', 'jar'],
    'bag': ['bags', 'bag'],
    'box': ['boxes', 'box'],
    'head': ['heads', 'head'],
    'stalk': ['stalks', 'stalk'],
    'stem': ['stems', 'stem'],
    'fillets': ['fillet', 'fillets'],
    'breast': ['breasts', 'breast'],
    'thigh': ['thighs', 'thigh'],
    'wing': ['wings', 'wing'],
    'leg': ['legs', 'leg'],
    'strip': ['strips', 'strip'],
    'ball': ['balls', 'ball'],
    'chunk': ['chunks', 'chunk'],
    'scoop': ['scoops', 'scoop'],
    'drop': ['drops', 'drop'],
    'strand': ['strands', 'strand'],
    'stick': ['sticks', 'stick'],
    'sheet': ['sheets', 'sheet'],
    'band': ['bands', 'band'],
    'strip': ['strips', 'strip'],
    'flake': ['flakes', 'flake'],
    'crumbs': ['crumb', 'crumbs'],
    'chips': ['chip', 'chips'],
    'slices': ['slice', 'slices'],
    'rings': ['ring', 'rings'],
    'wedges': ['wedge', 'wedges'],
    'chunks': ['chunk', 'chunks'],
    'pieces': ['piece', 'pieces'],
    'spears': ['spear', 'spears'],
    'leaves': ['leaf', 'leaves'],
    'halves': ['half', 'halves'],
    'quarters': ['quarter', 'quarters'],
};

// Sweet ingredient keywords - indicates dessert/drink preference
const SWEET_INGREDIENTS = new Set([
    'sugar', 'honey', 'chocolate', 'vanilla', 'cinnamon', 'nutmeg', 'almond', 'cashew',
    'raisin', 'berry', 'strawberry', 'blueberry', 'raspberry', 'cherry', 'apple', 'banana',
    'mango', 'coconut', 'condensed milk', 'syrup', 'maple', 'caramel', 'toffee', 'marshmallow',
    'frosting', 'icing', 'jam', 'jelly', 'preserve', 'cocoa', 'coffee', 'espresso',
    'lime', 'lemon', 'orange', 'citrus', 'peppermint', 'mint', 'liqueur', 'rum',
    'yogurt', 'curd', 'custard', 'pudding', 'ice cream', 'sorbet', 'cake', 'cookie',
    'biscuit', 'pastry', 'dough', 'yeast', 'baking powder', 'baking soda', 'flour'
]);

// Savory ingredient keywords - indicates meal/main dish preference
const SAVORY_INGREDIENTS = new Set([
    'salt', 'pepper', 'garlic', 'ginger', 'onion', 'cumin', 'coriander', 'turmeric',
    'chili', 'paprika', 'oregano', 'basil', 'thyme', 'rosemary', 'bay leaf', 'clove',
    'mustard', 'vinegar', 'soy sauce', 'worcestershire', 'hot sauce', 'salsa',
    'broth', 'stock', 'bouillon', 'gravy', 'sauce', 'pesto', 'marinara', 'masala',
    'curry', 'stew', 'soup', 'chili', 'kebab', 'taco', 'burrito', 'burger',
    'pizza', 'pasta', 'noodle', 'rice', 'quinoa', 'barley', 'oats', 'cereal',
    'bread', 'toast', 'cracker', 'chip', 'fries', 'potato', 'carrot', 'celery',
    'bell pepper', 'mushroom', 'olive', 'pickle', 'cauliflower', 'broccoli',
    'asparagus', 'green bean', 'pea', 'corn', 'squash', 'pumpkin', 'eggplant',
    'zucchini', 'cucumber', 'lettuce', 'spinach', 'kale', 'arugula', 'cabbage',
    'collard', 'mustard green', 'chard', 'beet', 'radish', 'turnip', 'parsnip',
    'yam', 'sweet potato', 'plantain', 'chickpea', 'lentil', 'bean', 'tofu',
    'tempeh', 'seitan', 'meat', 'beef', 'pork', 'lamb', 'turkey', 'duck', 'ham',
    'bacon', 'sausage', 'pepperoni', 'salami', 'prosciutto', 'pancetta', 'fish',
    'salmon', 'tuna', 'cod', 'halibut', 'shrimp', 'crab', 'lobster', 'clam',
    'mussel', 'oyster', 'scallop', 'squid', 'octopus', 'seaweed', 'nori'
]);

/**
 * Normalize a single ingredient name
 * - Convert to lowercase
 * - Remove extra spaces
 * - Handle common variations
 * @param {string} ingredient - The ingredient name
 * @returns {string} - Normalized ingredient name
 */
const normalizeIngredient = (ingredient) => {
    if (!ingredient) return '';
    
    // Convert to lowercase and trim
    let normalized = ingredient.toLowerCase().trim();
    
    // Remove extra whitespace
    normalized = normalized.replace(/\s+/g, ' ');
    
    return normalized;
};

/**
 * Get all variations of an ingredient (singular and plural)
 * @param {string} ingredient - The ingredient name
 * @returns {Set<string>} - Set of all variations
 */
const getIngredientVariations = (ingredient) => {
    const normalized = normalizeIngredient(ingredient);
    const variations = new Set([normalized]);
    
    // Check if we have mappings for this ingredient
    const lowerNormalized = normalized.toLowerCase();
    
    // Add all variations from the map
    for (const [singular, plurals] of Object.entries(SINGULAR_PLURAL_MAP)) {
        if (plurals.includes(lowerNormalized)) {
            variations.add(singular);
            plurals.forEach(p => variations.add(p));
        }
    }
    
    // Also check reverse - if input is plural, add singular
    for (const [singular, plurals] of Object.entries(SINGULAR_PLURAL_MAP)) {
        if (lowerNormalized === singular) {
            plurals.forEach(p => variations.add(p));
        }
    }
    
    return variations;
};

/**
 * Classify an ingredient as sweet or savory based on keyword matching
 * @param {string} ingredient - The ingredient name
 * @returns {string} - 'sweet', 'savory', or 'neutral'
 */
const classifyIngredientTaste = (ingredient) => {
    const normalized = normalizeIngredient(ingredient);
    
    // Check sweet ingredients
    for (const sweet of SWEET_INGREDIENTS) {
        if (normalized.includes(sweet) || sweet.includes(normalized)) {
            return 'sweet';
        }
    }
    
    // Check savory ingredients
    for (const savory of SAVORY_INGREDIENTS) {
        if (normalized.includes(savory) || savory.includes(normalized)) {
            return 'savory';
        }
    }
    
    return 'neutral';
};

/**
 * Determine user's overall taste profile from ingredients
 * @param {string[]} ingredients - Array of ingredient names
 * @returns {string} - 'sweet', 'savory', or 'neutral'
 */
const getUserTasteProfile = (ingredients) => {
    let sweetCount = 0;
    let savoryCount = 0;
    
    for (const ing of ingredients) {
        const taste = classifyIngredientTaste(ing);
        if (taste === 'sweet') sweetCount++;
        else if (taste === 'savory') savoryCount++;
    }
    
    if (sweetCount > savoryCount) return 'sweet';
    if (savoryCount > sweetCount) return 'savory';
    return 'neutral';
};

/**
 * Get category priority based on taste profile
 * Desserts/Drinks get higher priority for sweet ingredients
 * Veg/Non-Veg/Other get higher priority for savory ingredients
 * @param {string} recipeCategory - Recipe category
 * @param {string[]} userIngredients - User's ingredient list
 * @returns {number} - Priority score (1 = highest, 3 = lowest)
 */
const getCategoryPriority = (recipeCategory, userIngredients) => {
    const tasteProfile = getUserTasteProfile(userIngredients);
    const category = recipeCategory.toLowerCase();
    
    if (tasteProfile === 'sweet') {
        // Sweet ingredients -> prioritize desserts and drinks
        if (category === 'desserts' || category === 'drinks') return 1;
        return 3;
    } else if (tasteProfile === 'savory') {
        // Savory ingredients -> prioritize meals (veg, non-veg, other)
        if (category === 'veg' || category === 'non-veg' || category === 'other') return 1;
        return 3;
    }
    
    return 2; // neutral
};

/**
 * Check if two ingredients match (with fuzzy matching)
 * @param {string} ingredient1 - First ingredient
 * @param {string} ingredient2 - Second ingredient
 * @returns {boolean} - True if they match
 */
const ingredientsMatch = (ingredient1, ingredient2) => {
    const norm1 = normalizeIngredient(ingredient1);
    const norm2 = normalizeIngredient(ingredient2);
    
    // Exact match after normalization
    if (norm1 === norm2) return true;
    
    // Get variations and check
    const variations1 = getIngredientVariations(norm1);
    const variations2 = getIngredientVariations(norm2);
    
    // Check if any variation matches
    for (const v1 of variations1) {
        if (variations2.has(v1)) return true;
    }
    
    // Partial match - one contains the other (e.g., "green onion" matches "onion")
    if (norm1.includes(norm2) || norm2.includes(norm1)) {
        // But make sure it's a meaningful match (not just "a" matching everything)
        if (norm1.length > 2 && norm2.length > 2) {
            return true;
        }
    }
    
    return false;
};

/**
 * Find matched ingredients between user pantry and recipe
 * @param {string[]} userIngredients - Array of user's available ingredients
 * @param {string[]} recipeIngredients - Array of recipe ingredients
 * @returns {object} - Object with matched array and normalized user ingredients
 */
const findMatchedIngredients = (userIngredients, recipeIngredients) => {
    // Normalize user ingredients once and cache
    const normalizedUserIngredients = userIngredients.map(normalizeIngredient);
    
    const matched = [];
    
    for (const recipeIng of recipeIngredients) {
        const normalizedRecipe = normalizeIngredient(recipeIng);
        
        // Check against all normalized user ingredients
        for (let i = 0; i < normalizedUserIngredients.length; i++) {
            if (ingredientsMatch(normalizedUserIngredients[i], normalizedRecipe)) {
                // Use original ingredient name (first match)
                matched.push(userIngredients[i]);
                break;
            }
        }
    }
    
    return matched;
};

/**
 * Find missing ingredients
 * @param {string[]} matched - Array of matched ingredients
 * @param {string[]} recipeIngredients - Array of recipe ingredients
 * @param {string[]} originalUserIngredients - Original user ingredients
 * @returns {string[]} - Array of missing ingredients
 */
const findMissingIngredients = (matched, recipeIngredients, originalUserIngredients) => {
    const missing = [];
    const normalizedUserIngredients = originalUserIngredients.map(normalizeIngredient);
    
    for (const recipeIng of recipeIngredients) {
        const normalizedRecipe = normalizeIngredient(recipeIng);
        let isMatched = false;
        
        for (const userIng of normalizedUserIngredients) {
            if (ingredientsMatch(userIng, normalizedRecipe)) {
                isMatched = true;
                break;
            }
        }
        
        if (!isMatched) {
            missing.push(recipeIng);
        }
    }
    
    return missing;
};

/**
 * Calculate match percentage
 * @param {number} matchedCount - Number of matched ingredients
 * @param {number} totalCount - Total recipe ingredients
 * @returns {number} - Match percentage (0-100)
 */
const calculateMatchPercentage = (matchedCount, totalCount) => {
    if (totalCount === 0) return 0;
    return Math.round((matchedCount / totalCount) * 100);
};

/**
 * Get expiring ingredients from pantry items
 * @param {object[]} pantryItems - Array of pantry items with expiryDate
 * @param {number} daysAhead - Days to consider as "expiring soon"
 * @returns {Set<string>} - Set of expiring ingredient names
 */
const getExpiringIngredients = (pantryItems, daysAhead = 3) => {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    
    const expiringIngredients = new Set();
    
    for (const item of pantryItems) {
        const expiryDate = new Date(item.expiryDate);
        if (expiryDate <= futureDate && expiryDate >= now) {
            expiringIngredients.add(item.ingredient.toLowerCase().trim());
        }
    }
    
    return expiringIngredients;
};

/**
 * Check if a recipe uses expiring ingredients
 * @param {string[]} recipeIngredients - Recipe ingredients
 * @param {Set<string>} expiringIngredients - Set of expiring ingredient names
 * @returns {string[]} - Array of expiring ingredients used in recipe
 */
const getRecipeExpiringIngredients = (recipeIngredients, expiringIngredients) => {
    const usedExpiring = [];
    
    for (const ing of recipeIngredients) {
        const normalized = normalizeIngredient(ing);
        for (const expIng of expiringIngredients) {
            if (ingredientsMatch(normalized, expIng)) {
                usedExpiring.push(ing);
                break;
            }
        }
    }
    
    return usedExpiring;
};

/**
 * Get match category based on percentage
 * @param {number} percentage - Match percentage
 * @returns {object} - Category info with label, color, and priority
 */
const getMatchCategory = (percentage) => {
    if (percentage >= 80) {
        return { 
            label: 'Best Match', 
            color: 'green',
            priority: 1 
        };
    }
    if (percentage >= 50) {
        return { 
            label: 'Good Match', 
            color: 'yellow',
            priority: 2 
        };
    }
    return { 
        label: 'Low Match', 
        color: 'red',
        priority: 3 
    };
};

/**
 * Main function to match recipes with pantry ingredients
 * @param {object[]} pantryItems - Array of pantry items
 * @param {object[]} recipes - Array of recipe objects
 * @param {number} limit - Maximum recipes to return
 * @returns {object[]} - Matched recipes with detailed info
 */
const matchRecipesWithPantry = (pantryItems, recipes, limit = 10) => {
    // Extract ingredient names from pantry
    const userIngredients = pantryItems.map(item => item.ingredient);
    
    // Get expiring ingredients
    const expiringIngredients = getExpiringIngredients(pantryItems);
    
    // Process each recipe
    const matchedRecipes = recipes.map(recipe => {
        // Get recipe ingredients
        const recipeIngredients = recipe.ingredients || [];
        
        // Find matched ingredients
        const matched = findMatchedIngredients(userIngredients, recipeIngredients);
        
        // Find missing ingredients
        const missing = findMissingIngredients(matched, recipeIngredients, userIngredients);
        
        // Calculate match percentage
        const matchPercentage = calculateMatchPercentage(matched.length, recipeIngredients.length);
        
        // Check for expiring ingredients usage
        const usedExpiring = getRecipeExpiringIngredients(recipeIngredients, expiringIngredients);
        const hasExpiringIngredients = usedExpiring.length > 0;
        
        // Get match category
        const category = getMatchCategory(matchPercentage);
        
        // Get category priority based on taste profile
        const categoryPriority = getCategoryPriority(recipe.category, userIngredients);
        
        return {
            // Recipe basic info
            _id: recipe._id,
            title: recipe.title,
            description: recipe.description,
            imageUrl: recipe.imageUrl,
            category: recipe.category,
            cookingTime: recipe.cookingTime,
            
            // Match details
            match_percentage: matchPercentage,
            category_info: category,
            matched: matched,
            missing: missing,
            
            // Expiring ingredients info
            has_expiring_ingredients: hasExpiringIngredients,
            expiring_ingredients: usedExpiring,
            
            // Helper flags
            can_make: missing.length === 0,
            missing_count: missing.length,
            
            // Sort helpers
            _categoryPriority: categoryPriority,
            _hasCoreMatch: matched.length > 0
        };
    });
    
    // Filter out recipes below 40% match
    const filteredRecipes = matchedRecipes.filter(r => r.match_percentage >= 40);
    
    // Sort by priority:
    // 1. Can make (no missing ingredients)
    // 2. Uses expiring ingredients
    // 3. Category priority (sweet/drinks for sweet taste, meals for savory)
    // 4. Highest match percentage
    const sortedRecipes = filteredRecipes.sort((a, b) => {
        // First: Can make comes first
        if (a.can_make && !b.can_make) return -1;
        if (!a.can_make && b.can_make) return 1;
        
        // Second: Expiring ingredients priority
        if (a.has_expiring_ingredients && !b.has_expiring_ingredients) return -1;
        if (!a.has_expiring_ingredients && b.has_expiring_ingredients) return 1;
        
        // Third: Category priority (lower number = higher priority)
        if (a._categoryPriority !== b._categoryPriority) {
            return a._categoryPriority - b._categoryPriority;
        }
        
        // Fourth: Highest match percentage
        return b.match_percentage - a.match_percentage;
    });
    
    // Return top results
    return sortedRecipes.slice(0, limit);
};

module.exports = {
    normalizeIngredient,
    getIngredientVariations,
    ingredientsMatch,
    findMatchedIngredients,
    findMissingIngredients,
    calculateMatchPercentage,
    getExpiringIngredients,
    getRecipeExpiringIngredients,
    getMatchCategory,
    matchRecipesWithPantry,
    classifyIngredientTaste,
    getUserTasteProfile,
    getCategoryPriority,
    SWEET_INGREDIENTS,
    SAVORY_INGREDIENTS
};
