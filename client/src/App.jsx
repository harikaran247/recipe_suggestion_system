import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RecipeList from './pages/RecipeList';
import RecipeDetail from './pages/RecipeDetail';
import AddRecipe from './pages/AddRecipe';
import EditRecipe from './pages/EditRecipe';
// import AIRecipeGenerator from './pages/AIRecipeGenerator'; // AI feature disabled
import MyRecipes from './pages/MyRecipes';
import Favorites from './pages/Favorites';
import Pantry from './pages/Pantry';
import AdminDashboard from './pages/AdminDashboard';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="font-sans text-gray-900 bg-gray-50 min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/recipes" element={<RecipeList />} />
              {/* AI feature disabled - route temporarily unavailable */}\n              {/* <Route path="/ai-recipe" element={<AIRecipeGenerator />} /> */}
              <Route path="/recipes/:id" element={<RecipeDetail />} />
              <Route path="/add-recipe" element={<AddRecipe />} />
              <Route path="/edit-recipe/:id" element={<EditRecipe />} />
              <Route path="/my-recipes" element={<MyRecipes />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/pantry" element={<Pantry />} />
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
            </Routes>
          </main>
          <footer className="bg-gray-800 text-white py-8 text-center">
            <p>&copy; {new Date().getFullYear()} Recipe Suggestion Platform. All rights reserved.</p>
          </footer>
          <ToastContainer position="bottom-right" />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;


