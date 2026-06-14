import { Link } from 'react-router-dom';
import { FaSearch } from 'react-icons/fa';
import { useState, useEffect } from 'react';
import api from '../services/api';
import RecipeCard from '../components/RecipeCard';

const Home = () => {
    const [recipes, setRecipes] = useState([]);

    useEffect(() => {
        const fetchRecipes = async () => {
            try {
                const { data } = await api.get('/recipes');
                setRecipes(data.slice(0, 6)); // Show top 6
            } catch (error) {
                console.error(error);
            }
        };
        fetchRecipes();
    }, []);

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <header className="bg-orange-50 relative h-[500px] flex items-center justify-center text-center px-4 overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1543353071-10c8ba85a904?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80')" }}></div>
                <div className="relative z-10 max-w-3xl mx-auto">
                    <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-6 leading-tight">
                        Find Recipes with <span className="text-primary">What You Have</span>
                    </h1>
                    <p className="text-xl text-gray-600 mb-8">
                        Join our community to discover, share, and organize your favorite recipes.
                    </p>
                    <div className="flex justify-center gap-4">
                        <Link to="/recipes" className="btn btn-primary text-lg px-8 py-3 rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition">
                            Explore Recipes
                        </Link>
                        <Link to="/add-recipe" className="btn btn-outline text-lg px-8 py-3 rounded-full bg-white hover:bg-orange-50 transition">
                            Share Your Own
                        </Link>
                    </div>
                </div>
            </header>

            {/* Categories */}
            <section className="py-16 container mx-auto px-4">
                <h2 className="text-3xl font-bold text-center mb-12">Browse by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                    {['Veg', 'Non-Veg', 'Desserts', 'Drinks'].map((cat) => (
                        <Link key={cat} to={`/recipes?category=${cat}`} className="group block">
                            <div className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition cursor-pointer border border-transparent hover:border-primary group-hover:-translate-y-2 transform duration-300">
                                <h3 className="text-xl font-bold text-gray-800 group-hover:text-primary transition">{cat}</h3>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Featured Recipes */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-800">Featured Recipes</h2>
                        <Link to="/recipes" className="text-primary font-semibold hover:underline">View All</Link>
                    </div>

                    {recipes.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {recipes.map(recipe => (
                                <RecipeCard key={recipe._id} recipe={recipe} />
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-gray-500">No recipes found. Be the first to add one!</p>
                    )}
                </div>
            </section>
        </div>
    );
};

export default Home;
