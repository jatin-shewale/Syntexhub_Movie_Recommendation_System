from flask import Flask, render_template, request, jsonify
import pickle
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

# Load the pre-trained model and data
new_df = pickle.load(open('movies.pkl', 'rb'))
similarity = pickle.load(open('similarity.pkl', 'rb'))

# Load additional movie data for display
movies_df = pd.read_csv('tmdb_5000_movies.csv')

def get_recommendations(movie_name, num_recommendations=5):
    """
    Get movie recommendations based on similarity
    """
    try:
        # Find the movie index
        movie_indices = new_df[new_df['title'].str.lower() == movie_name.lower()].index
        
        if len(movie_indices) == 0:
            return None, "Movie not found in database"
        
        movie_index = movie_indices[0]
        
        # Get similarity scores
        distances = similarity[movie_index]
        
        # Get top recommendations (excluding the movie itself)
        movies_list = sorted(list(enumerate(distances)), reverse=True, key=lambda x: x[1])[1:num_recommendations+1]
        
        # Prepare recommendation data
        recommendations = []
        for idx, score in movies_list:
            movie_title = new_df.iloc[idx]['title']
            
            # Get additional movie details
            movie_details = movies_df[movies_df['title'] == movie_title]
            if not movie_details.empty:
                recommendations.append({
                    'title': movie_title,
                    'score': round(float(score) * 100, 1),
                    'overview': movie_details.iloc[0].get('overview', 'No overview available'),
                    'poster_path': movie_details.iloc[0].get('poster_path', '/static/default-poster.jpg'),
                    'release_date': str(movie_details.iloc[0].get('release_date', 'N/A')),
                    'vote_average': float(movie_details.iloc[0].get('vote_average', 0))
                })
            else:
                recommendations.append({
                    'title': movie_title,
                    'score': round(float(score) * 100, 1),
                    'overview': 'No overview available',
                    'poster_path': '/static/default-poster.jpg',
                    'release_date': 'N/A',
                    'vote_average': 0
                })
        
        return recommendations, None
    
    except Exception as e:
        return None, str(e)

def get_all_movies():
    """Get all available movies for the search dropdown"""
    return sorted(new_df['title'].tolist())

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/search', methods=['GET'])
def search():
    """Search for movies"""
    query = request.args.get('q', '').lower()
    if not query:
        return jsonify([])
    
    movies = get_all_movies()
    results = [m for m in movies if query in m.lower()][:10]
    return jsonify(results)

@app.route('/api/recommend', methods=['POST'])
def recommend():
    """Get recommendations for a movie"""
    data = request.json
    movie_name = data.get('movie_name', '').strip()
    num_recommendations = data.get('num_recommendations', 5)
    
    if not movie_name:
        return jsonify({'error': 'Please enter a movie name'}), 400
    
    recommendations, error = get_recommendations(movie_name, num_recommendations)
    
    if error:
        return jsonify({'error': error}), 404
    
    return jsonify({'recommendations': recommendations})

@app.route('/api/popular', methods=['GET'])
def get_popular():
    """Get popular movies"""
    num = request.args.get('num', 10, type=int)
    popular_movies = movies_df.nlargest(num, 'vote_average')
    
    result = []
    for _, movie in popular_movies.iterrows():
        if movie['title'] in new_df['title'].values:
            result.append({
                'title': movie['title'],
                'poster_path': movie.get('poster_path', '/static/default-poster.jpg'),
                'vote_average': float(movie.get('vote_average', 0)),
                'overview': movie.get('overview', 'No overview available')[:100] + '...'
            })
    
    return jsonify(result[:num])

if __name__ == '__main__':
    app.run(debug=True, port=5000)
