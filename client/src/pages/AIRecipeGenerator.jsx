/**
 * AI Recipe Suggestions Page
 * 
 * Features:
 * - Input ingredients to get smart recipe suggestions
 * - Display matched recipes from database
 * - Show match percentage and missing ingredients
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { FaMagic, FaUtensils, FaCheck, FaTimes } from 'react-icons/fa';
import api from '../services/api';

const AIRecipeGenerator = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [ingredients, setIngredients] = useState('');
    const [loading, setLoading] = useState(false);
    const [suggestions, setSuggestions] = useState([]);
    const [error, setError] = useState('');
    
    const handleGetSuggestions = async (e) => {
        e.preventDefault();
        
        if (!ingredients.trim()) {
            toast.error('Please enter some ingredients');
            return;
        }
        
        try {
            setLoading(true);
            setError('');
            setSuggestions([]);
            
            const ingredientParam = ingredients.split(',').map(i => i.trim()).filter(i => i).join(',');
            const response = await api.get(`/recipes/ai-suggest?ingredients=${encodeURIComponent(ingredientParam)}`);
            
            if (response.data.success && response.data.suggestions?.length > 0) {
                setSuggestions(response.data.suggestions);
                toast.success(`Found ${response.data.suggestions.length} recipe suggestions!`);
            } else {
                setError('No recipes found. Try different ingredients!');
            }
        } catch (err) {
            console.error('Error:', err);
            setError(err.response?.data?.message || 'Failed to get suggestions');
            toast.error(err.response?.data?.message || 'Failed to get suggestions');
        } finally {
            setLoading(false);
        }
    };
    
    const getLabelClass = (label) => {
        if (label?.includes('Best')) return 'bg-green-100 text-green-700 border-green-500';
        if (label?.includes('Good')) return 'bg-yellow-100 text-yellow-700 border-yellow-500';
        return 'bg-orange-100 text-orange-700 border-orange-500';
    };
    
    const getProgressColor = (pct) => {
        if (pct >= 80) return 'bg-green-500';
        if (pct >= 60) return 'bg-yellow-500';
        return 'bg-orange-500';
    };
    
    if (!user) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <h2 className="text-2xl font-bold text-gray-700">Please login to use AI Recipe Generator</h2>
                <button 
                    onClick={() => navigate('/login')}
                    className="btn btn-primary mt-4"
                >
                    Login
                </button>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 py-8">
            <div className="container mx-auto px-4">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                        <FaMagic className="text-3xl text-purple-600" />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">AI Recipe Suggestions</h1>
                    <p className="text-gray-600">
                        Enter your ingredients and let AI find the perfect recipes for you!
                    </p>
                </div>
                
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                        <form onSubmit={handleGetSuggestions}>
                            <div className="mb-4">
                                <label className="block text-gray-700 font-medium mb-2">
                                    What ingredients do you have?
                                </label>
                                <textarea
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                                    rows="3"
                                    placeholder="Enter ingredients separated by commas (e.g., rice, egg, onion, tomato)"
                                    value={ingredients}
                                    onChange={(e) => setIngredients(e.target.value)}
                                ></textarea>
                                <p className="text-sm text-gray-500 mt-2">
                                    Tip: Separate ingredients with commas
                                </p>
                            </div>
                            
                            <button
                                type="submit"
                                disabled={loading || !ingredients.trim()}
                                className={`w-full py-3 px-6 rounded-lg font-medium text-white transition-all ${
                                    loading 
                                        ? 'bg-gray-400 cursor-not-allowed' 
                                        : 'bg-purple-600 hover:bg-purple-700 shadow-lg hover:shadow-xl'
                                }`}
                            >
                                {loading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        AI is thinking...
                                    </span>
                                ) : (
                                    <span className="flex items-center justify-center gap-2">
                                        <FaMagic /> Get AI Suggestions
                                    </span>
                                )}
                            </button>
                        </form>
                    </div>
                    
                    {suggestions.length > 0 && (
                        <div className="mb-6">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Recipe Suggestions</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {suggestions.map((recipe, index) => {
                                    const ai = recipe.ai_suggestion || {};
                                    const matchPct = ai.match_percentage || 0;
                                    const label = ai.label || 'Match';
                                    
                                    return (
                                        <div 
                                            key={index}
                                            className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all"
                                        >
                                            <div className="relative h-32 overflow-hidden">
                                                <img
                                                    src={recipe.imageUrl ? `http://localhost:5000${recipe.imageUrl}` : 'https://via.placeholder.com/400x200?text=No+Image'}
                                                    alt={recipe.title}
                                                    className="w-full h-full object-cover"
                                                />
                                                <div className="absolute top-2 right-2">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-bold text-white ${getProgressColor(matchPct)}`}>
                                                        {matchPct}% Match
                                                    </span>
                                                </div>
                                                <div className="absolute top-2 left-2">
                                                    <span className={`px-2 py-1 rounded text-xs font-medium border ${getLabelClass(label)}`}>
                                                        {label}
                                                    </span>
                                                </div>
                                            </div>
                                            
                                            <div className="p-4">
                                                <h3 className="text-lg font-bold text-gray-800 mb-2">{recipe.title}</h3>
                                                
                                                {ai.can_make && (
                                                    <div className="bg-green-100 text-green-700 px-3 py-2 rounded-lg mb-3 flex items-center gap-2 text-sm font-medium">
                                                        <FaCheck /> You can cook this now!
                                                    </div>
                                                )}
                                                
                                                {ai.summary && (
                                                    <p className="text-sm text-gray-600 mb-3">{ai.summary}</p>
                                                )}
                                                
                                                <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                                                    <div 
                                                        className={`h-2 rounded-full ${getProgressColor(matchPct)}`}
                                                        style={{ width: `${matchPct}%` }}
                                                    ></div>
                                                </div>
                                                
                                                {ai.matched_ingredients?.length > 0 && (
                                                    <div className="mb-2">
                                                        <p className="text-xs font-medium text-gray-500 mb-1">You have:</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {ai.matched_ingredients.map((ing, idx) => (
                                                                <span key={idx} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                                                                    {ing}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                {ai.missing_ingredients?.length > 0 && (
                                                    <div>
                                                        <p className="text-xs font-medium text-gray-500 mb-1">Missing:</p>
                                                        <div className="flex flex-wrap gap-1">
                                                            {ai.missing_ingredients.map((ing, idx) => (
                                                                <span key={idx} className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded">
                                                                    {ing}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                                
                                                <a 
                                                    href={`/recipes/${recipe._id}`}
                                                    className="block text-center py-2 rounded-lg font-medium mt-4 bg-purple-600 text-white hover:bg-purple-700"
                                                >
                                                    View Recipe
                                                </a>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                    
                    {!loading && suggestions.length === 0 && !error && (
                        <div className="text-center py-12">
                            <FaUtensils className="text-6xl text-gray-200 mx-auto mb-4" />
                            <p className="text-gray-500">Enter your ingredients above to get AI suggestions!</p>
                        </div>
                    )}
                    
                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                            <p className="text-red-600">{error}</p>
                            <p className="text-sm text-gray-500 mt-2">Try adding more ingredients to your pantry!</p>
                        </div>
                    )}
                </div>
                
                <div className="max-w-2xl mx-auto mt-8">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-semibold text-blue-800 mb-2">💡 Tips for best results:</h4>
                        <ul className="text-sm text-blue-700 space-y-1">
                            <li>• Include 3-5 main ingredients for better recipe suggestions</li>
                            <li>• Be specific (e.g., "chicken breast" instead of "chicken")</li>
                            <li>• Add ingredients to your pantry for more suggestions</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIRecipeGenerator;