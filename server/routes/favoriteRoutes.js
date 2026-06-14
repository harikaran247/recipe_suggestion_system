const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    getFavorites,
    addFavorite,
    removeFavorite,
    checkFavorite
} = require('../controllers/favoriteController');

// All routes are protected - require authentication
router.use(protect);

// Routes
router.route('/')
    .get(getFavorites)
    .post(addFavorite);

router.delete('/:recipeId', removeFavorite);
router.get('/check/:recipeId', checkFavorite);

module.exports = router;
