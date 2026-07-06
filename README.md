# 🍽️ Recipe Suggestion System

A modern Full Stack Recipe Management System built with **React, Node.js, Express, and MongoDB** that helps users discover, manage, and organize recipes. The application includes a Smart Pantry, AI-like Recipe Recommendation System, Favorites, and a dedicated Admin Dashboard.

---

## 📌 Features

### 👤 User Authentication
- User Registration & Login
- JWT Authentication
- Protected Routes

### 🍲 Recipe Management
- Add New Recipes
- Browse All Recipes
- View Recipe Details
- Manage Personal Recipes
- Upload Recipe Images

### ❤️ Favorites
- Save Favorite Recipes
- View Favorite Recipes
- Remove Favorites

### 🥕 Smart Pantry
- Add Pantry Ingredients
- Track Ingredient Quantity
- Monitor Expiry Dates
- Edit & Delete Pantry Items

### 🤖 Smart AI-like Recipe Recommendation
Instead of using external AI APIs, the system intelligently recommends recipes using an internal ingredient matching algorithm.

Features:
- Ingredient Matching
- Match Percentage
- Best Match Label
- Missing Ingredients
- Matched Ingredients
- "You Can Cook This Now" Suggestions
- Smart Recommendation Summary

### 👨‍💼 Admin Dashboard
- View Total Users
- View Total Recipes
- View Total Favorites
- Monitor Recent Activity
- System Statistics

---

# 🛠 Tech Stack

## Frontend
- React (Vite)
- React Router
- Axios
- CSS

## Backend
- Node.js
- Express.js
- JWT Authentication

## Database
- MongoDB
- Mongoose

---

# 📂 Project Structure

```
recipe_suggestion_system/
│
├── client/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   └── server.js
│
├── package.json
└── README.md
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/harikaran247/recipe_suggestion_system.git
```

## Navigate

```bash
cd recipe_suggestion_system
```

## Install Dependencies

### Root

```bash
npm install
```

### Client

```bash
cd client
npm install
```

### Server

```bash
cd ../server
npm install
```

---

# ⚙️ Environment Variables

Create a `.env` file inside the **server** folder.

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
```

---

# ▶️ Run Project

## Backend

```bash
cd server
npm start
```

## Frontend

```bash
cd client
npm run dev
```

---

# ✨ Smart Recommendation Workflow

1. User adds pantry ingredients.
2. System compares pantry ingredients with recipe ingredients.
3. Calculates ingredient match percentage.
4. Finds matched and missing ingredients.
5. Displays recipes sorted by highest match.
6. Highlights recipes that can be cooked immediately.

---

# 📸 Screenshots

> Add screenshots of:

- Home Page
- Recipe List
- Add Recipe
- Pantry
- Smart Recommendation
- Favorites
- Admin Dashboard

---

# 📈 Future Improvements

- Recipe Ratings & Reviews
- Shopping List Generator
- Meal Planner
- Nutrition Information
- Recipe Sharing
- Dark Mode
- Voice Search
- Barcode Ingredient Scanner

---

# 👨‍💻 Developer

**Harikaran J**

B.Tech Information Technology

Sri Eshwar College of Engineering

GitHub: https://github.com/harikaran247

---

# 📄 License

This project is developed for educational and portfolio purposes.
