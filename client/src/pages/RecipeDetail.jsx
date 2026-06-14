import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { FaClock, FaUser, FaStar, FaTrash } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const RecipeDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [recipe, setRecipe] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const { data } = await api.get(`/recipes/${id}`);
                setRecipe(data);
            } catch (error) {
                console.error(error);
                toast.error('Failed to load recipe');
            } finally {
                setLoading(false);
            }
        };
        fetchRecipe();
    }, [id]);

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this recipe?')) {
            try {
                await api.delete(`/recipes/${id}`);
                toast.success('Recipe deleted successfully');
                navigate('/recipes');
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete');
            }
        }
    };

    if (loading) return <div className="text-center py-20">Loading...</div>;
    if (!recipe) return <div className="text-center py-20">Recipe not found</div>;

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                {/* Image Header */}
                <div className="h-[400px] w-full relative">
                    <img
                        src={recipe.imageUrl ? `http://localhost:5000${recipe.imageUrl}` : 'https://via.placeholder.com/800x400?text=No+Image'}
                        alt={recipe.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/60 to-transparent flex items-end">
                        <div className="p-8 text-white w-full">
                            <h1 className="text-4xl font-bold mb-2">{recipe.title}</h1>
                            <div className="flex items-center gap-6 text-sm md:text-base">
                                <span className="flex items-center gap-2"><FaUser /> {recipe.createdBy?.name || 'Unknown'}</span>
                                <span className="flex items-center gap-2"><FaClock /> {recipe.cookingTime} min</span>
                                <span className="bg-primary px-3 py-1 rounded-full text-xs font-semibold">{recipe.category}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 grid md:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-8">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Description</h2>
                            <p className="text-gray-600 leading-relaxed text-lg">{recipe.description}</p>
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">Preparation Steps</h2>
                            <div className="space-y-4">
                                {recipe.steps && recipe.steps.length > 0 ? (
                                    recipe.steps.map((step, index) => (
                                        <div key={index} className="flex gap-4">
                                            <span className="flex-shrink-0 w-8 h-8 bg-orange-100 text-primary rounded-full flex items-center justify-center font-bold">{index + 1}</span>
                                            <p className="text-gray-700 mt-1">{step}</p>
                                        </div>
                                    ))
                                ) : (
                                    <p>No steps provided.</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                        <div className="bg-orange-50 p-6 rounded-xl">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Ingredients</h2>
                            <ul className="space-y-2">
                                {recipe.ingredients && recipe.ingredients.length > 0 ? (
                                    recipe.ingredients.map((item, index) => (
                                        <li key={index} className="flex items-center text-gray-700">
                                            <span className="w-2 h-2 bg-primary rounded-full mr-3"></span>
                                            {item}
                                        </li>
                                    ))
                                ) : (
                                    <li>No ingredients listed.</li>
                                )}
                            </ul>
                        </div>

                        {/* Actions */}
                        {user && user._id === recipe.createdBy?._id && (
                            <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-3">
                                <h3 className="font-semibold text-gray-700 mb-2">Manage Recipe</h3>
                                <button
                                    onClick={() => navigate(`/edit-recipe/${id}`)}
                                    className="w-full btn bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center gap-2"
                                >
                                    Edit Recipe
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="w-full btn bg-red-500 hover:bg-red-600 text-white flex items-center justify-center gap-2"
                                >
                                    <FaTrash /> Delete Recipe
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecipeDetail;
