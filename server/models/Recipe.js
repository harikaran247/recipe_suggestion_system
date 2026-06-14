const mongoose = require('mongoose');

const recipeSchema = mongoose.Schema(
    {
        title: { type: String, required: true },
        description: { type: String, required: true },
        ingredients: [String],
        steps: [String],
        cookingTime: { type: Number, required: true }, // in minutes
        category: {
            type: String,
            required: true,
            enum: ['Veg', 'Non-Veg', 'Desserts', 'Drinks', 'Other'],
        },
        imageUrl: { type: String },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        likes: { type: Number, default: 0 },
        rating: { type: Number, default: 0 },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Recipe', recipeSchema);
