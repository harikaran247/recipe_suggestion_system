/**
 * Pantry Model - Stores user's ingredients with quantities and expiry dates
 * 
 * Schema:
 * - user: Reference to User model
 * - ingredient: Name of the ingredient
 * - quantity: Amount and unit (e.g., "500g", "2 cups")
 * - expiryDate: Date when ingredient expires
 * - category: Optional category (vegetables, dairy, meat, etc.)
 */

const mongoose = require('mongoose');

const pantryItemSchema = mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        ingredient: {
            type: String,
            required: true,
            trim: true
        },
        quantity: {
            type: String,
            required: true,
            trim: true
        },
        expiryDate: {
            type: Date,
            required: true
        },
        category: {
            type: String,
            default: 'general',
            trim: true
        }
    },
    { 
        timestamps: true 
    }
);

// Index for efficient querying by user and expiry date
pantryItemSchema.index({ user: 1, expiryDate: 1 });

module.exports = mongoose.model('PantryItem', pantryItemSchema);