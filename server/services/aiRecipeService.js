/**
 * AI Recipe Generator Service
 * 
 * Uses Hugging Face Inference API for free recipe generation
 * No billing or rate limit issues
 */

const axios = require('axios');

const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;
const HF_API_URL = 'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.1';

const generateRecipe = async (ingredients) => {
    const prompt = `<s>[INST] You are a helpful recipe generator. Generate a simple recipe using these ingredients: ${ingredients}.

Respond ONLY with valid JSON in this exact format, no other text:
{"title": "Recipe Name", "description": "Brief description", "ingredients": ["item 1", "item 2"], "steps": ["Step 1", "Step 2"]} [/INST]`;

    try {
        const response = await axios.post(
            HF_API_URL,
            { inputs: prompt },
            {
                headers: {
                    'Authorization': `Bearer ${HUGGINGFACE_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                timeout: 120000
            }
        );

        const generatedText = response.data[0]?.generated_text || '';
        
        const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('No valid JSON in response');
        }

        const recipe = JSON.parse(jsonMatch[0]);

        if (!recipe.title || !recipe.ingredients || !recipe.steps) {
            throw new Error('Invalid recipe format');
        }

        return {
            success: true,
            recipe: {
                title: recipe.title,
                description: recipe.description || '',
                ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
                steps: Array.isArray(recipe.steps) ? recipe.steps : [],
                generatedBy: 'AI',
                generatedAt: new Date().toISOString()
            }
        };

    } catch (error) {
        console.error('AI Recipe Generation Error:', error.message);
        return {
            success: false,
            error: error.message || 'Failed to generate recipe'
        };
    }
};

const generateMultipleRecipes = async (ingredients, count = 3) => {
    const recipes = [];
    
    for (let i = 0; i < count; i++) {
        const result = await generateRecipe(ingredients);
        if (result.success) {
            recipes.push(result.recipe);
        }
    }
    
    return {
        success: recipes.length > 0,
        recipes,
        count: recipes.length
    };
};

module.exports = {
    generateRecipe,
    generateMultipleRecipes
};