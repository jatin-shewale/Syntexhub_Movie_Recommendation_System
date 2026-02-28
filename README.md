# CineMatch - Movie Recommendation System

A Netflix-style movie recommendation web application built with Flask, Python, and machine learning. This system uses content-based filtering with cosine similarity to deliver personalized movie suggestions based on your preferences.

## 🎬 Features

- **Beautiful Netflix-style UI** - Dark theme with modern, responsive design
- **Smart Movie Search** - Autocomplete suggestions as you type
- **AI-powered Recommendations** - Content-based filtering using cosine similarity
- **Movie Details** - Ratings, release dates, overviews, and poster images
- **Trending Movies** - Discover popular movies in the database
- **Fully Responsive** - Works seamlessly on mobile, tablet, and desktop
- **Fast Performance** - Efficient similarity matrix-based recommendations
- **Smooth Animations** - Beautiful transitions and UI interactions

## 🖼️ Application Preview

![CineMatch Frontend](static/cinematch.png)

## 🛠 Tech Stack

- **Backend**: Flask 3.0+, Python 3.8+
- **Data Processing**: Pandas 2.0+, NumPy 1.24+
- **Machine Learning**: scikit-learn 1.3+ (cosine similarity)
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Data Source**: TMDB 5000 Movies Dataset

## 🚀 Quick Start


**Run the Application**
```bash
python app.py
```

**Open in Browser**
Navigate to: `http://localhost:5000`

## 📖 How to Use

1. **Search for a Movie**
   - Type any movie name in the search box
   - The app shows autocomplete suggestions
   - Click a suggestion or press Enter to select

2. **Get Recommendations**
   - The app displays 5 movies similar to your selection
   - Each card shows the match percentage (similarity score)
   - View detailed information about each recommendation

3. **Explore More**
   - Click individual movie cards to see full details
   - Based on any recommendation, you can get further suggestions
   - Check the "Trending Now" section for most-watched movies

## 🧠 How It Works

### Recommendation Algorithm

The system uses **Content-Based Filtering** with **Cosine Similarity**:

1. **Data Preprocessing** (Jupyter Notebook)
   - Processes movie features (genres, keywords, cast, crew, plot)
   - Creates a feature matrix for all movies
   - Computes cosine similarity between all movie pairs
   - Outputs `movies.pkl` and `similarity.pkl`

2. **Similarity Matching** (Flask Backend)
   - When you select a movie, the app finds its similarity scores with all other movies
   - Returns the top 5 most similar movies (highest cosine similarity scores)
   - Similarity scores range from 0 (no similarity) to 1 (identical)

3. **Display** (Frontend)
   - Shows recommendations with match percentages
   - Presents movie poster, title, rating, and overview
