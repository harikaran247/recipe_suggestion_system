import { useState, useEffect } from 'react';
import api from '../services/api';
import RecipeCard from '../components/RecipeCard';
import { FaSearch } from 'react-icons/fa';
import { useLocation } from 'react-router-dom';

const RecipeList = () => {
    const [recipes, setRecipes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const initialCategory = queryParams.get('category') || '';
    const [category, setCategory] = useState(initialCategory);

    useEffect(() => {
        setCategory(initialCategory);
    }, [initialCategory]);

    useEffect(() => {
        const fetchRecipes = async () => {
            try {
                let url = '/recipes?';
                if (searchTerm) url += `keyword=${searchTerm}&`;
                if (category) url += `category=${category}&`;

                const { data } = await api.get(url);
                setRecipes(data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchRecipes();
    }, [searchTerm, category]);

    const categories = ['All', 'Veg', 'Non-Veg', 'Desserts', 'Drinks'];

    return (
        <div className="container mx-auto px-4 py-8 min-h-screen">
            <h1 className="text-3xl font-bold mb-8 text-center text-gray-800">Discover Recipes</h1>

            {/* Filter and Search */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div className="relative w-full md:w-1/3">
                    <input
                        type="text"
                        placeholder="Search recipes..."
                        className="w-full pl-10 pr-4 py-2 border rounded-full focus:outline-none focus:border-primary shadow-sm"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FaSearch className="absolute left-3 top-3 text-gray-400" />
                </div>

                <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setCategory(cat === 'All' ? '' : cat)}
                            className={`px-4 py-2 rounded-full whitespace-nowrap transition ${(cat === 'All' && !category) || category === cat
                                    ? 'bg-primary text-white shadow-md'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Recipe Grid */}
            {recipes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {recipes.map(recipe => (
                        <RecipeCard key={recipe._id} recipe={recipe} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <p className="text-xl text-gray-500">No recipes found matching your criteria.</p>
                </div>
            )}
        </div>
    );
};

export default RecipeList;
