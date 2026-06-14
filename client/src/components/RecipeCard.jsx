import { Link } from 'react-router-dom';
import { FaClock, FaStar, FaUser, FaHeart, FaRegHeart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import * as favoritesApi from '../services/favoritesApi';
import { toast } from 'react-toastify';

const RecipeCard = ({ recipe, refreshFavorites }) => {
    const { user } = useAuth();
    const [isFavorite, setIsFavorite] = useState(false);
    const [loading, setLoading] = useState(false);

    // Check if recipe is favorited on component mount
    useEffect(() => {
        const checkFavoriteStatus = async () => {
            if (user) {
                try {
                    const { isFavorite: favorited } = await favoritesApi.checkFavorite(recipe._id);
                    setIsFavorite(favorited);
                } catch (error) {
                    // Silently handle error - recipe just won't show as favorited
                }
            }
        };
        checkFavoriteStatus();
    }, [recipe._id, user]);

    // Toggle favorite status
    const handleFavoriteToggle = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (!user) {
            toast.error('Please login to save recipes to favorites');
            return;
        }

        setLoading(true);
        try {
            if (isFavorite) {
                await favoritesApi.removeFavorite(recipe._id);
                setIsFavorite(false);
                toast.success('Recipe removed from favorites');
            } else {
                await favoritesApi.addFavorite(recipe._id);
                setIsFavorite(true);
                toast.success('Recipe added to favorites');
            }
            
            // Call refresh callback if provided (for Favorites page)
            if (refreshFavorites) {
                refreshFavorites();
            }
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to update favorite';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition duration-300">
            <div className="relative">
                <img
                    src={recipe.imageUrl ? `http://localhost:5000${recipe.imageUrl}` : 'https://via.placeholder.com/400x300?text=No+Image'}
                    alt={recipe.title}
                    className="w-full h-48 object-cover"
                />
                {/* Favorite button overlay */}
                <button
                    onClick={handleFavoriteToggle}
                    disabled={loading}
                    className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:scale-110 transition duration-200 focus:outline-none"
                    title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                    {isFavorite ? (
                        <FaHeart className="text-red-500 text-xl" />
                    ) : (
                        <FaRegHeart className="text-gray-400 text-xl hover:text-red-500" />
                    )}
                </button>
            </div>
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <span className="bg-orange-100 text-primary text-xs font-semibold px-2 py-1 rounded-full uppercase tracking-wide">
                        {recipe.category}
                    </span>
                    <div className="flex items-center text-yellow-500 text-sm">
                        <FaStar className="mr-1" /> {recipe.rating || 0}
                    </div>
                </div>
                <Link to={`/recipes/${recipe._id}`}>
                    <h3 className="text-xl font-bold text-gray-800 mb-2 hover:text-primary transition">{recipe.title}</h3>
                </Link>
                <p className="text-gray-600 text-sm line-clamp-2 mb-4">
                    {recipe.description}
                </p>
                <div className="flex justify-between items-center text-gray-500 text-sm border-t pt-3">
                    <div className="flex items-center">
                        <FaClock className="mr-1" /> {recipe.cookingTime} min
                    </div>
                    <div className="flex items-center">
                        <FaUser className="mr-1" /> {recipe.createdBy?.name || 'Unknown'}
                    </div>
                </div>
                <Link to={`/recipes/${recipe._id}`} className="block mt-4 text-center btn btn-outline w-full py-2 rounded-lg hover:bg-primary hover:text-white transition">
                    View Recipe
                </Link>
            </div>
        </div>
    );
};

export default RecipeCard;
