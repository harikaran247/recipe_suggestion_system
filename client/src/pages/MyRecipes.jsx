import { useState, useEffect } from 'react';
import api from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const MyRecipes = () => {
    const [recipes, setRecipes] = useState([]);
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyRecipes = async () => {
            try {
                const { data } = await api.get('/recipes');
                const myRecipes = data.filter(recipe => recipe.createdBy?._id === user._id || recipe.createdBy === user._id);
                setRecipes(myRecipes);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };
        if (user) fetchMyRecipes();
    }, [user]);

    if (loading) return <div className="text-center py-20">Loading...</div>;

    return (
        <div className="container mx-auto px-4 py-8 min-h-screen">
            <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">My Recipes</h1>

            {recipes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {recipes.map(recipe => (
                        <RecipeCard key={recipe._id} recipe={recipe} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 bg-white rounded-xl shadow-sm">
                    <p className="text-xl text-gray-500 mb-4">You haven't added any recipes yet.</p>
                    <Link to="/add-recipe" className="btn btn-primary">Add Your First Recipe</Link>
                </div>
            )}
        </div>
    );
};

export default MyRecipes;
