/**
 * Pantry Page - Smart Pantry and Expiry Tracker
 * 
 * Features:
 * - Add, edit, delete pantry items with quantity and expiry date
 * - Color-coded expiry status (green=fresh, yellow=expiring soon, red=expired)
 * - Sort by expiry date (soonest first)
 * - Recipe matching based on available ingredients
 * - "Cook Now" suggestions for recipes using expiring ingredients
 * - Missing ingredients display for each recipe
 * - Filter recipes by pantry availability
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { 
    FaPlus, 
    FaEdit, 
    FaTrash, 
    FaExclamationTriangle, 
    FaCheck, 
    FaClock,
    FaShoppingCart,
    FaFilter
} from 'react-icons/fa';
import { 
    getPantryItems, 
    addPantryItem, 
    updatePantryItem, 
    deletePantryItem,
    getMatchingRecipes,
    getCanMakeRecipes,
    getSuggestedRecipesFromPantry
} from '../services/pantryApi';

// Category options for pantry items
const CATEGORIES = [
    'vegetables', 
    'fruits', 
    'dairy', 
    'meat', 
    'seafood', 
    'grains', 
    'spices', 
    'condiments', 
    'frozen', 
    'canned',
    'general'
];

const Pantry = () => {
    const { user } = useAuth();
    const [pantryItems, setPantryItems] = useState([]);
    const [matchingRecipes, setMatchingRecipes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [showRecipes, setShowRecipes] = useState(false);
    const [filterMode, setFilterMode] = useState('all'); // 'all', 'can-make', 'expiring'
    const [expiringAlert, setExpiringAlert] = useState([]);

    // New state for suggested recipes feature
    const [suggestedRecipes, setSuggestedRecipes] = useState([]);
    const [isFindingRecipes, setIsFindingRecipes] = useState(false);
    const [showSuggested, setShowSuggested] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        ingredient: '',
        quantity: '',
        expiryDate: '',
        category: 'general'
    });

    // Fetch pantry items and matching recipes on mount
    useEffect(() => {
        if (user) {
            fetchPantryItems();
            fetchMatchingRecipes();
        }
    }, [user]);

    // Fetch pantry items
    const fetchPantryItems = async () => {
        try {
            setLoading(true);
            const data = await getPantryItems();
            setPantryItems(data);
            
            // Check for expiring items and set alert
            const expiring = data.filter(item => 
                item.expiryStatus.status === 'expiring_soon' || 
                item.expiryStatus.status === 'expired'
            );
            setExpiringAlert(expiring);
        } catch (error) {
            toast.error('Failed to fetch pantry items');
        } finally {
            setLoading(false);
        }
    };

    // Fetch matching recipes
    const fetchMatchingRecipes = async () => {
        try {
            const data = await getMatchingRecipes();
            setMatchingRecipes(data.matchingRecipes || []);
        } catch (error) {
            console.error('Failed to fetch matching recipes:', error);
        }
    };

    // Fetch suggested recipes from pantry (new endpoint)
    const fetchSuggestedRecipes = async () => {
        try {
            setIsFindingRecipes(true);
            const data = await getSuggestedRecipesFromPantry();
            setSuggestedRecipes(data);
            setShowSuggested(true);
        } catch (error) {
            console.error('Failed to fetch suggested recipes:', error);
            toast.error('Failed to find recipes');
        } finally {
            setIsFindingRecipes(false);
        }
    };

    // Handle form input changes
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Submit form - add or update pantry item
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await updatePantryItem(editingItem._id, formData);
                toast.success('Pantry item updated successfully');
            } else {
                await addPantryItem(formData);
                toast.success('Pantry item added successfully');
            }
            setFormData({ ingredient: '', quantity: '', expiryDate: '', category: 'general' });
            setShowForm(false);
            setEditingItem(null);
            fetchPantryItems();
            fetchMatchingRecipes();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save pantry item');
        }
    };

    // Edit pantry item
    const handleEdit = (item) => {
        setEditingItem(item);
        setFormData({
            ingredient: item.ingredient,
            quantity: item.quantity,
            expiryDate: item.expiryDate.split('T')[0],
            category: item.category
        });
        setShowForm(true);
    };

    // Delete pantry item
    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await deletePantryItem(id);
                toast.success('Pantry item deleted');
                fetchPantryItems();
                fetchMatchingRecipes();
            } catch (error) {
                toast.error('Failed to delete pantry item');
            }
        }
    };

    // Cancel edit
    const handleCancel = () => {
        setFormData({ ingredient: '', quantity: '', expiryDate: '', category: 'general' });
        setShowForm(false);
        setEditingItem(null);
    };

    // Get color class based on expiry status
    const getExpiryColor = (status) => {
        switch (status) {
            case 'expired':
                return 'bg-red-100 border-red-500 text-red-700';
            case 'expiring_soon':
                return 'bg-yellow-100 border-yellow-500 text-yellow-700';
            case 'fresh':
            default:
                return 'bg-green-100 border-green-500 text-green-700';
        }
    };

    // Get badge class based on expiry status
    const getStatusBadge = (status) => {
        switch (status) {
            case 'expired':
                return 'bg-red-500 text-white';
            case 'expiring_soon':
                return 'bg-yellow-500 text-white';
            case 'fresh':
            default:
                return 'bg-green-500 text-white';
        }
    };

    /**
     * Get match category based on percentage
     * - Best Match: 80-100%
     * - Good Match: 50-79%
     * - Low Match: <50%
     */
    const getMatchCategory = (percentage) => {
        if (percentage >= 80) return 'Best Match';
        if (percentage >= 50) return 'Good Match';
        return 'Low Match';
    };

    /**
     * Get color class for match percentage badge
     * - Green: 80-100%
     * - Yellow: 50-79%
     * - Red: <50%
     */
    const getMatchColorClass = (percentage) => {
        if (percentage >= 80) return 'bg-green-500 text-white';
        if (percentage >= 50) return 'bg-yellow-500 text-white';
        return 'bg-red-500 text-white';
    };

    /**
     * Get badge for match category
     */
    const getMatchBadge = (percentage) => {
        const category = getMatchCategory(percentage);
        const colorClass = getMatchColorClass(percentage);
        return { category, colorClass };
    };

    // Filter recipes based on mode
    const filteredRecipes = matchingRecipes.filter(recipe => {
        if (filterMode === 'can-make') return recipe.canMake;
        if (filterMode === 'expiring') return recipe.hasExpiringIngredients;
        return true;
    });

    // Redirect if not logged in
    if (!user) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <h2 className="text-2xl font-bold text-gray-700">Please login to access your pantry</h2>
                <p className="text-gray-600 mt-2">Login to start tracking your ingredients</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Page Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">My Smart Pantry</h1>
                    <p className="text-gray-600 mt-1">Track ingredients and get recipe suggestions</p>
                </div>
                <button 
                    onClick={fetchSuggestedRecipes}
                    disabled={isFindingRecipes}
                    className={`btn flex items-center gap-2 ${isFindingRecipes ? 'bg-gray-400' : 'btn-primary'}`}
                >
                    {isFindingRecipes ? (
                        <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            AI is thinking...
                        </>
                    ) : (
                        <>
                            <FaClock />
                            AI Suggest Recipes
                        </>
                    )}
                </button>
            </div>

            {/* Expiring Items Alert */}
            {expiringAlert.length > 0 && (
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6 rounded-lg">
                    <div className="flex items-center">
                        <FaExclamationTriangle className="text-yellow-500 mr-3 text-xl" />
                        <div>
                            <p className="font-semibold text-yellow-700">
                                {expiringAlert.filter(i => i.expiryStatus.status === 'expired').length > 0 
                                    ? 'Expired Items!' 
                                    : 'Items Expiring Soon!'}
                            </p>
                            <p className="text-sm text-yellow-600">
                                You have {expiringAlert.length} item(s) that need attention
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Form */}
            {showForm && (
                <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-4">
                        {editingItem ? 'Edit Pantry Item' : 'Add New Ingredient'}
                    </h2>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Ingredient</label>
                            <input
                                type="text"
                                name="ingredient"
                                value={formData.ingredient}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                placeholder="e.g., Tomatoes"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                            <input
                                type="text"
                                name="quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                placeholder="e.g., 500g, 2 cups"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                            <input
                                type="date"
                                name="expiryDate"
                                value={formData.expiryDate}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            >
                                {CATEGORIES.map(cat => (
                                    <option key={cat} value={cat}>
                                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="flex items-end gap-2">
                            <button type="submit" className="btn btn-primary flex-1">
                                {editingItem ? 'Update' : 'Add'}
                            </button>
                            <button 
                                type="button" 
                                onClick={handleCancel}
                                className="btn btn-outline px-4"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Pantry Items Grid */}
            <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        Pantry Items ({pantryItems.length})
                    </h2>
                    {!showForm && (
                        <button 
                            onClick={() => setShowForm(true)}
                            className="btn btn-primary flex items-center gap-2"
                        >
                            <FaPlus /> Add Ingredient
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                        <p className="text-gray-600 mt-2">Loading pantry items...</p>
                    </div>
                ) : pantryItems.length === 0 ? (
                    <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                        <FaShoppingCart className="text-gray-300 text-5xl mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-700">Your pantry is empty</h3>
                        <p className="text-gray-500 mt-2">Add ingredients to start tracking and get recipe suggestions</p>
                        <button 
                            onClick={() => setShowForm(true)}
                            className="btn btn-primary mt-4"
                        >
                            <FaPlus className="mr-2" /> Add Your First Ingredient
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {pantryItems.map((item) => (
                            <div 
                                key={item._id}
                                className={`bg-white rounded-xl shadow-lg p-4 border-l-4 ${getExpiryColor(item.expiryStatus.status)}`}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(item.expiryStatus.status)}`}>
                                        {item.expiryStatus.label}
                                    </span>
                                    <div className="flex gap-1">
                                        <button 
                                            onClick={() => handleEdit(item)}
                                            className="text-gray-500 hover:text-primary p-1"
                                            title="Edit"
                                        >
                                            <FaEdit />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(item._id)}
                                            className="text-gray-500 hover:text-red-500 p-1"
                                            title="Delete"
                                        >
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                                <h3 className="text-lg font-bold text-gray-800 mb-1">{item.ingredient}</h3>
                                <p className="text-gray-600 text-sm mb-2">{item.quantity}</p>
                                <div className="flex items-center text-xs text-gray-500">
                                    <span className="bg-gray-100 px-2 py-1 rounded">
                                        {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Recipe Matching Section - New Improved UI */}
            {showSuggested && (
                <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">AI Recipe Suggestions</h2>
                            <p className="text-gray-600 text-sm mt-1">
                                Smart recommendations based on your pantry ingredients
                            </p>
                        </div>
                        <button 
                            onClick={() => setShowSuggested(false)}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ✕ Close
                        </button>
                    </div>

                    {/* Show pantry ingredients used */}
                    {suggestedRecipes.length > 0 && suggestedRecipes[0].ai_suggestion && (
                        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 mb-6">
                            <p className="text-sm text-purple-700 font-medium">
                                🧠 AI found {suggestedRecipes[0].ai_suggestion.matched_ingredients?.length || 0} matching ingredients in your pantry
                            </p>
                        </div>
                    )}

                    {isFindingRecipes ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
                            <p className="text-gray-600">Finding best recipes for you...</p>
                        </div>
                    ) : suggestedRecipes.length === 0 ? (
                        <div className="text-center py-8 bg-gray-50 rounded-lg">
                            <p className="text-gray-500">No recipes found. Try adding more ingredients to your pantry!</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {suggestedRecipes.map((recipe, index) => {
                                const ai = recipe.ai_suggestion || {};
                                const matchPct = ai.match_percentage || 0;
                                const label = ai.label || getMatchCategory(matchPct);
                                const labelColor = ai.label_color || (matchPct >= 80 ? 'green' : matchPct >= 60 ? 'yellow' : 'red');
                                const isPerfectMatch = ai.can_make || ai.missing_ingredients?.length === 0;
                                
                                const colorMap = {
                                    green: 'bg-green-500 text-white',
                                    emerald: 'bg-emerald-500 text-white',
                                    yellow: 'bg-yellow-500 text-white',
                                    orange: 'bg-orange-500 text-white',
                                    red: 'bg-red-500 text-white'
                                };
                                const borderMap = {
                                    green: 'border-green-500',
                                    emerald: 'border-emerald-500',
                                    yellow: 'border-yellow-300',
                                    orange: 'border-orange-300',
                                    red: 'border-gray-200'
                                };
                                
                                return (
                                    <div 
                                        key={index}
                                        className={`bg-white border-2 rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300 ${
                                            isPerfectMatch 
                                                ? 'border-green-500' 
                                                : matchPct >= 80 
                                                    ? 'border-green-300'
                                                    : matchPct >= 50
                                                        ? 'border-yellow-300'
                                                        : 'border-gray-200'
                                        }`}
                                    >
                                        {/* Recipe Image */}
                                        <div className="relative h-40 overflow-hidden">
                                            <img
                                                src={recipe.imageUrl ? `http://localhost:5000${recipe.imageUrl}` : 'https://via.placeholder.com/400x200?text=No+Image'}
                                                alt={recipe.title}
                                                className="w-full h-full object-cover"
                                            />
                                            {/* Match Percentage Badge */}
                                            <div className="absolute top-2 right-2">
                                                <span className={`px-3 py-1 rounded-full text-sm font-bold ${colorMap[labelColor] || colorMap.red}`}>
                                                    {matchPct}%
                                                </span>
                                            </div>
                                            {/* AI Label Badge */}
                                            <div className="absolute top-2 left-2">
                                                <span className={`px-2 py-1 rounded text-xs font-medium ${
                                                    isPerfectMatch
                                                        ? 'bg-green-100 text-green-700'
                                                        : matchPct >= 80
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : matchPct >= 60
                                                                ? 'bg-yellow-100 text-yellow-700'
                                                                : 'bg-orange-100 text-orange-700'
                                                }`}>
                                                    {label}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Recipe Content */}
                                        <div className="p-4">
                                            <h3 className="text-lg font-bold text-gray-800 mb-2">{recipe.title}</h3>
                                            
                                            {/* Dynamic Description from AI */}
                                            {ai.summary && (
                                                <div className="bg-purple-50 border border-purple-200 text-purple-700 px-3 py-2 rounded-lg mb-3">
                                                    <p className="text-sm font-medium">{ai.summary}</p>
                                                </div>
                                            )}

                                            {/* Perfect Match Message */}
                                            {isPerfectMatch && (
                                                <div className="bg-green-100 border border-green-400 text-green-700 px-3 py-2 rounded-lg mb-3 flex items-center gap-2">
                                                    <span>✅</span>
                                                    <span className="font-medium text-sm">You can cook this now!</span>
                                                </div>
                                            )}

                                            {/* Progress Bar */}
                                            <div className="mb-4">
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div 
                                                        className={`h-2 rounded-full transition-all duration-500 ${
                                                            matchPct >= 80 
                                                                ? 'bg-green-500'
                                                                : matchPct >= 60
                                                                    ? 'bg-yellow-500'
                                                                    : 'bg-red-500'
                                                        }`}
                                                        style={{ width: `${matchPct}%` }}
                                                    ></div>
                                                </div>
                                            </div>

                                            {/* Available Ingredients */}
                                            {ai.matched_ingredients && ai.matched_ingredients.length > 0 && (
                                                <div className="mb-3">
                                                    <p className="text-sm font-medium text-gray-700 mb-1">
                                                        ✓ You have: 
                                                    </p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {ai.matched_ingredients.map((ing, idx) => (
                                                            <span key={idx} className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                                                                {ing}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Missing Ingredients */}
                                            {ai.missing_ingredients && ai.missing_ingredients.length > 0 && (
                                                <div className="mb-3">
                                                    <p className="text-sm font-medium text-gray-700 mb-1">
                                                        🔗 You need {ai.missing_ingredients.length} more ingredient{ai.missing_ingredients.length > 1 ? 's' : ''}:
                                                    </p>
                                                    <div className="flex flex-wrap gap-1">
                                                        {ai.missing_ingredients.map((ing, idx) => (
                                                            <span key={idx} className="bg-red-100 text-red-700 text-xs px-2 py-1 rounded">
                                                                {ing}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* View Recipe Button */}
                                            <a 
                                                href={`/recipes/${recipe._id}`}
                                                className={`block text-center py-2 rounded-lg font-medium mt-4 transition-all duration-200 ${
                                                    isPerfectMatch 
                                                        ? 'bg-green-500 text-white hover:bg-green-600' 
                                                        : 'bg-primary text-white hover:bg-primary-dark'
                                                }`}
                                            >
                                                {isPerfectMatch ? 'Start Cooking!' : 'View Recipe'}
                                            </a>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* Cook Now Section - Quick access to recipes using expiring ingredients */}
            {pantryItems.some(item => item.expiryStatus.status === 'expiring_soon') && (
                <div className="mt-8 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
                    <div className="flex items-center mb-4">
                        <FaExclamationTriangle className="text-yellow-500 text-2xl mr-3" />
                        <h2 className="text-xl font-bold text-gray-800">Cook Now - Use Expiring Ingredients</h2>
                    </div>
                    <p className="text-gray-600 mb-4">
                        These recipes use ingredients that are expiring soon. Cook them to avoid waste!
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {matchingRecipes
                            .filter(r => r.hasExpiringIngredients)
                            .slice(0, 3)
                            .map(recipe => (
                                <div key={recipe._id} className="bg-white rounded-lg shadow p-4 border-l-4 border-yellow-500">
                                    <h3 className="font-bold text-gray-800">{recipe.title}</h3>
                                    <p className="text-sm text-gray-600 mt-1">
                                        Uses: {recipe.usesExpiringIngredients.join(', ')}
                                    </p>
                                    <a 
                                        href={`/recipes/${recipe._id}`}
                                        className="inline-block mt-2 text-primary font-medium hover:underline"
                                    >
                                        View Recipe →
                                    </a>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Pantry;