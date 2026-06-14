import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard';
import { FaHeart, FaPlus } from 'react-icons/fa';
import * as favoritesApi from '../services/favoritesApi';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const Favorites = () => {
    const { user } = useAuth();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch favorite recipes
    const fetchFavorites = async () => {
        if (!user) {
            setLoading(false);
            return;
        }

        try {
            const data = await favoritesApi.getFavorites();
            setFavorites(data);
        } catch (error) {
            console.error('Error fetching favorites:', error);
            toast.error('Failed to load favorites');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();
    }, [user]);

    // Refresh favorites (called when a recipe is unfavorited on this page)
    const handleRefreshFavorites = () => {
        fetchFavorites();
    };

    if (!user) {
        return (
            <div className="container mx-auto px-4 py-16 min-h-screen">
                <div className="text-center">
                    <FaHeart className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">Login Required</h2>
                    <p className="text-gray-500 mb-6">Please login to view your saved recipes.</p>
                    <Link to="/login" className="btn btn-primary">
                        Login
                    </Link>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="container mx-auto px-4 py-16 min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 min-h-screen">
            <div className="flex items-center justify-center gap-3 mb-8">
                <FaHeart className="text-3xl text-red-500" />
                <h1 className="text-3xl font-bold text-gray-800">My Favorites</h1>
            </div>

            {favorites.length > 0 ? (
                <>
                    <p className="text-center text-gray-600 mb-8">
                        You have saved {favorites.length} recipe{favorites.length !== 1 ? 's' : ''} to your favorites
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {favorites.map(recipe => (
                            <RecipeCard 
                                key={recipe._id} 
                                recipe={recipe} 
                                refreshFavorites={handleRefreshFavorites}
                            />
                        ))}
                    </div>
                </>
            ) : (
                <div className="text-center py-16">
                    <FaHeart className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-700 mb-2">No Favorites Yet</h2>
                    <p className="text-gray-500 mb-6">
                        Start saving your favorite recipes by clicking the heart icon on any recipe card.
                    </p>
                    <Link to="/recipes" className="btn btn-primary inline-flex items-center gap-2">
                        <FaPlus /> Browse Recipes
                    </Link>
                </div>
            )}
        </div>
    );
};

export default Favorites;
