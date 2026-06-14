/**
 * Admin Dashboard Page
 * 
 * Features:
 * - View all users (name, email)
 * - View all recipes
 * - Delete any recipe
 * - View system statistics
 * - Recent activity (latest recipes)
 * 
 * Access: Only for admin email (admin@gmail.com)
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { 
    FaUsers, 
    FaUtensils, 
    FaChartBar, 
    FaTrash, 
    FaUserShield,
    FaTimes
} from 'react-icons/fa';
import { 
    getAllUsers, 
    getAllRecipes, 
    deleteAnyRecipe, 
    getSystemStats,
    isAdmin 
} from '../services/adminApi';

const AdminDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    // State for data
    const [users, setUsers] = useState([]);
    const [recipes, setRecipes] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    
    // State for active tab
    const [activeTab, setActiveTab] = useState('stats'); // 'stats', 'users', 'recipes'
    
    // Check if user is admin - redirect if not
    useEffect(() => {
        if (!user || !isAdmin(user.email)) {
            toast.error('Access Denied: Admin only');
            navigate('/');
        } else {
            fetchData();
        }
    }, [user]);
    
    // Fetch all admin data
    const fetchData = async () => {
        try {
            setLoading(true);
            const [usersData, recipesData, statsData] = await Promise.all([
                getAllUsers(),
                getAllRecipes(),
                getSystemStats()
            ]);
            setUsers(usersData);
            setRecipes(recipesData);
            setStats(statsData);
        } catch (error) {
            console.error('Failed to fetch admin data:', error);
            toast.error('Failed to load admin data');
        } finally {
            setLoading(false);
        }
    };
    
    // Handle recipe deletion
    const handleDeleteRecipe = async (recipeId) => {
        if (window.confirm('Are you sure you want to delete this recipe?')) {
            try {
                await deleteAnyRecipe(recipeId);
                toast.success('Recipe deleted successfully');
                // Refresh recipes list
                const updatedRecipes = await getAllRecipes();
                setRecipes(updatedRecipes);
                // Refresh stats
                const updatedStats = await getSystemStats();
                setStats(updatedStats);
            } catch (error) {
                toast.error('Failed to delete recipe');
            }
        }
    };
    
    // Redirect if not logged in
    if (!user) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <h2 className="text-2xl font-bold text-gray-700">Please login to access admin dashboard</h2>
            </div>
        );
    }
    
    // Check admin access
    if (!isAdmin(user.email)) {
        return (
            <div className="container mx-auto px-4 py-12 text-center">
                <h2 className="text-2xl font-bold text-red-700">Access Denied</h2>
                <p className="text-gray-600 mt-2">Only admin can access this page</p>
            </div>
        );
    }
    
    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-6 px-4">
                <div className="container mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <FaUserShield className="text-3xl" />
                            <div>
                                <h1 className="text-3xl font-bold">Admin Dashboard</h1>
                                <p className="text-purple-200">Manage your recipe application</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-purple-200">Logged in as:</p>
                            <p className="font-semibold">{user.email}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="container mx-auto px-4 py-8">
                {/* Tab Navigation */}
                <div className="flex gap-4 mb-8">
                    <button
                        onClick={() => setActiveTab('stats')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                            activeTab === 'stats' 
                                ? 'bg-purple-600 text-white' 
                                : 'bg-white text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <FaChartBar /> Statistics
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                            activeTab === 'users' 
                                ? 'bg-purple-600 text-white' 
                                : 'bg-white text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <FaUsers /> Users ({users.length})
                    </button>
                    <button
                        onClick={() => setActiveTab('recipes')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition ${
                            activeTab === 'recipes' 
                                ? 'bg-purple-600 text-white' 
                                : 'bg-white text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        <FaUtensils /> Recipes ({recipes.length})
                    </button>
                </div>
                
                {loading ? (
                    <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto"></div>
                        <p className="text-gray-600 mt-4">Loading admin data...</p>
                    </div>
                ) : (
                    <>
                        {/* Statistics Tab */}
                        {activeTab === 'stats' && stats && (
                            <div className="space-y-6">
                                {/* Stats Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="bg-white rounded-xl shadow-lg p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Users</p>
                                                <p className="text-4xl font-bold text-purple-600">{stats.totalUsers}</p>
                                            </div>
                                            <FaUsers className="text-4xl text-purple-200" />
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-xl shadow-lg p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Recipes</p>
                                                <p className="text-4xl font-bold text-indigo-600">{stats.totalRecipes}</p>
                                            </div>
                                            <FaUtensils className="text-4xl text-indigo-200" />
                                        </div>
                                    </div>
                                    <div className="bg-white rounded-xl shadow-lg p-6">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Favorites</p>
                                                <p className="text-4xl font-bold text-pink-600">{stats.totalFavorites}</p>
                                            </div>
                                            <FaChartBar className="text-4xl text-pink-200" />
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Recent Activity */}
                                <div className="bg-white rounded-xl shadow-lg p-6">
                                    <h3 className="text-xl font-bold text-gray-800 mb-4">Recent Recipes Added</h3>
                                    {stats.recentRecipes.length > 0 ? (
                                        <div className="space-y-3">
                                            {stats.recentRecipes.map((recipe) => (
                                                <div key={recipe._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <div>
                                                        <p className="font-medium text-gray-800">{recipe.title}</p>
                                                        <p className="text-sm text-gray-500">{recipe.category}</p>
                                                    </div>
                                                    <span className="text-sm text-gray-400">
                                                        {new Date(recipe.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-gray-500">No recent recipes</p>
                                    )}
                                </div>
                            </div>
                        )}
                        
                        {/* Users Tab */}
                        {activeTab === 'users' && (
                            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                <div className="p-6 border-b">
                                    <h3 className="text-xl font-bold text-gray-800">All Users</h3>
                                    <p className="text-gray-500 text-sm">Registered users in the system</p>
                                </div>
                                {users.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {users.map((u) => (
                                                    <tr key={u._id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                                                                    {u.name.charAt(0).toUpperCase()}
                                                                </div>
                                                                <span className="ml-3 font-medium text-gray-800">{u.name}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">{u.email}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-gray-500 text-sm">
                                                            {new Date(u.createdAt).toLocaleDateString()}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="p-6 text-center text-gray-500">No users found</div>
                                )}
                            </div>
                        )}
                        
                        {/* Recipes Tab */}
                        {activeTab === 'recipes' && (
                            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                                <div className="p-6 border-b">
                                    <h3 className="text-xl font-bold text-gray-800">All Recipes</h3>
                                    <p className="text-gray-500 text-sm">Manage all recipes in the system</p>
                                </div>
                                {recipes.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created By</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {recipes.map((r) => (
                                                    <tr key={r._id} className="hover:bg-gray-50">
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center">
                                                                {r.imageUrl && (
                                                                    <img 
                                                                        src={`http://localhost:5000${r.imageUrl}`} 
                                                                        alt={r.title}
                                                                        className="h-10 w-10 rounded-lg object-cover mr-3"
                                                                    />
                                                                )}
                                                                <span className="font-medium text-gray-800">{r.title}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700">
                                                                {r.category}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                                            {r.createdBy?.name || 'Unknown'}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <button
                                                                onClick={() => handleDeleteRecipe(r._id)}
                                                                className="text-red-500 hover:text-red-700 p-2 rounded hover:bg-red-50"
                                                                title="Delete Recipe"
                                                            >
                                                                <FaTrash />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="p-6 text-center text-gray-500">No recipes found</div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;