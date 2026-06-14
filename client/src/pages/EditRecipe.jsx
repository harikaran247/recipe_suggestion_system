import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const EditRecipe = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [ingredients, setIngredients] = useState('');
    const [steps, setSteps] = useState('');
    const [cookingTime, setCookingTime] = useState('');
    const [category, setCategory] = useState('Veg');
    const [image, setImage] = useState(null);
    const [currentImage, setCurrentImage] = useState('');

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const { data } = await api.get(`/recipes/${id}`);
                // Check authorization
                if (user && data.createdBy?._id !== user._id && data.createdBy !== user._id) {
                    toast.error('Not authorized to edit this recipe');
                    navigate('/');
                    return;
                }

                setTitle(data.title);
                setDescription(data.description);
                // Join array back to string for textarea
                setIngredients(data.ingredients.join('\n'));
                setSteps(data.steps.join('\n'));
                setCookingTime(data.cookingTime);
                setCategory(data.category);
                setCurrentImage(data.imageUrl);

            } catch (error) {
                toast.error('Failed to load recipe');
                navigate('/recipes');
            }
        };
        fetchRecipe();
    }, [id, user, navigate]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);

        const ingredientsArray = ingredients.split('\n').filter(item => item.trim() !== '');
        formData.append('ingredients', JSON.stringify(ingredientsArray));

        const stepsArray = steps.split('\n').filter(item => item.trim() !== '');
        formData.append('steps', JSON.stringify(stepsArray));

        formData.append('cookingTime', cookingTime);
        formData.append('category', category);
        if (image) {
            formData.append('image', image);
        }

        try {
            await api.put(`/recipes/${id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            toast.success('Recipe Updated Successfully');
            navigate(`/recipes/${id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update recipe');
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
                <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">Edit Recipe</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Recipe Title</label>
                        <input
                            type="text"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Description</label>
                        <textarea
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            rows="3"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Category</label>
                            <select
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="Veg">Veg</option>
                                <option value="Non-Veg">Non-Veg</option>
                                <option value="Desserts">Desserts</option>
                                <option value="Drinks">Drinks</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Cooking Time (mins)</label>
                            <input
                                type="number"
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                                value={cookingTime}
                                onChange={(e) => setCookingTime(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Ingredients (One per line)</label>
                        <textarea
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            rows="5"
                            value={ingredients}
                            onChange={(e) => setIngredients(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Preparation Steps (One per line)</label>
                        <textarea
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                            rows="5"
                            value={steps}
                            onChange={(e) => setSteps(e.target.value)}
                            required
                        ></textarea>
                    </div>

                    <div>
                        <label className="block text-gray-700 font-medium mb-2">Recipe Image</label>
                        {currentImage && (
                            <img src={`http://localhost:5000${currentImage}`} alt="Current" className="w-32 h-32 object-cover rounded mb-2" />
                        )}
                        <input
                            type="file"
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:border-primary"
                            accept="image/*"
                            onChange={(e) => setImage(e.target.files[0])}
                        />
                    </div>

                    <button type="submit" className="w-full btn btn-primary py-3 text-lg rounded-lg shadow-md hover:shadow-lg transform active:scale-95 transition">
                        Update Recipe
                    </button>
                </form>
            </div>
        </div>
    );
};

export default EditRecipe;
