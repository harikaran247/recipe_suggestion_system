import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUtensils, FaBars, FaTimes, FaHeart, FaUserShield, FaMagic, FaFire } from 'react-icons/fa';
import { useState } from 'react';
import { isAdmin } from '../services/adminApi';
import { getWhatCanICookNow } from '../services/pantryApi';
import { toast } from 'react-toastify';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [cooking, setCooking] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleMenu = () => setIsOpen(!isOpen);

    const handleWhatCanICook = async () => {
        try {
            setCooking(true);
            const result = await getWhatCanICookNow();
            
            if (result.emptyPantry) {
                toast.info('Your pantry is empty. Add ingredients first!');
                navigate('/pantry');
            } else if (result.suggestions?.length > 0) {
                navigate('/ai-recipe');
                setTimeout(() => {
                    toast.success(`Found ${result.count} recipes you can cook!`);
                }, 500);
            } else {
                toast.info('No recipes found. Try adding more ingredients to your pantry.');
            }
        } catch (error) {
            toast.error('Could not find recipes. Add more ingredients to pantry.');
        } finally {
            setCooking(false);
        }
    };

    const checkIsAdmin = user ? isAdmin(user.email) : false;

    return (
        <nav className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-primary flex items-center gap-2">
                    <FaUtensils /> RecipeSuggest
                </Link>

                {/* Desktop Menu */}
                <div className="hidden md:flex items-center space-x-6">
                    <Link to="/" className="text-gray-700 hover:text-primary transition">Home</Link>
                    <Link to="/recipes" className="text-gray-700 hover:text-primary transition">Recipes</Link>
                    {/* AI Recipe feature temporarily disabled */}
                    {/* <Link to="/ai-recipe" className="text-gray-700 hover:text-primary transition font-semibold text-purple-600 flex items-center gap-1"><FaMagic /> AI Recipe</Link> */}
                    {user ? (
                        <>
                            <button 
                                onClick={handleWhatCanICook}
                                disabled={cooking}
                                className="flex items-center gap-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:bg-gray-400"
                            >
                                <FaFire className={cooking ? 'animate-spin' : ''} />
                                {cooking ? 'Finding...' : 'What Can I Cook?'}
                            </button>
                            <Link to="/add-recipe" className="text-gray-700 hover:text-primary transition">Add Recipe</Link>
                            <Link to="/my-recipes" className="text-gray-700 hover:text-primary transition">My Recipes</Link>
                            <Link to="/favorites" className="text-gray-700 hover:text-primary transition flex items-center gap-1"><FaHeart className="text-red-500" /> Favorites</Link>
                            <Link to="/pantry" className="text-gray-700 hover:text-primary transition">Pantry</Link>
                            {/* Admin Dashboard Link - Only visible to admin */}
                            {checkIsAdmin && (
                                <Link to="/admin-dashboard" className="text-purple-600 hover:text-purple-800 transition flex items-center gap-1 font-semibold">
                                    <FaUserShield /> Admin
                                </Link>
                            )}
                            <div className="flex items-center gap-4">
                                <span className="text-sm font-semibold text-secondary">Hi, {user.name}</span>
                                <button onClick={handleLogout} className="btn btn-outline text-sm">Logout</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-700 hover:text-primary transition">Login</Link>
                            <Link to="/register" className="btn btn-primary text-sm">Register</Link>
                        </>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <div className="md:hidden">
                    <button onClick={toggleMenu} className="text-gray-700 text-2xl focus:outline-none">
                        {isOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Dropdown */}
            {isOpen && (
                <div className="md:hidden bg-white border-t p-4 flex flex-col space-y-4 shadow-lg">
                    <Link to="/" className="text-gray-700 hover:text-primary" onClick={toggleMenu}>Home</Link>
                    <Link to="/recipes" className="text-gray-700 hover:text-primary" onClick={toggleMenu}>Recipes</Link>
                    {/* AI Recipe feature temporarily disabled */}
                    {/* <Link to="/ai-recipe" className="text-gray-700 hover:text-primary font-semibold text-purple-600 flex items-center gap-1" onClick={toggleMenu}><FaMagic /> AI Recipe</Link> */}
                    {user ? (
                        <>
                            <button 
                                onClick={() => { handleWhatCanICook(); toggleMenu(); }}
                                disabled={cooking}
                                className="flex items-center justify-center gap-2 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:bg-gray-400"
                            >
                                <FaFire /> {cooking ? 'Finding...' : 'What Can I Cook?'}
                            </button>
                            <Link to="/add-recipe" className="text-gray-700 hover:text-primary" onClick={toggleMenu}>Add Recipe</Link>
                            <Link to="/my-recipes" className="text-gray-700 hover:text-primary" onClick={toggleMenu}>My Recipes</Link>
                            <Link to="/favorites" className="text-gray-700 hover:text-primary flex items-center gap-1" onClick={toggleMenu}><FaHeart className="text-red-500" /> Favorites</Link>
                            <Link to="/pantry" className="text-gray-700 hover:text-primary" onClick={toggleMenu}>Pantry</Link>
                            <button onClick={() => { handleLogout(); toggleMenu(); }} className="btn btn-primary w-full">Logout</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-700 hover:text-primary" onClick={toggleMenu}>Login</Link>
                            <Link to="/register" className="btn btn-primary w-full text-center" onClick={toggleMenu}>Register</Link>
                        </>
                    )}
                </div>
            )}
        </nav>
    );
};

export default Navbar;

