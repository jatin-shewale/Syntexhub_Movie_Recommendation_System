// DOM Elements
const movieInput = document.getElementById('movieInput');
const searchBtn = document.getElementById('searchBtn');
const suggestionsDropdown = document.getElementById('suggestions');
const loadingSpinner = document.getElementById('loadingSpinner');
const recommendationsSection = document.getElementById('recommendationsSection');
const recommendationsContainer = document.getElementById('recommendationsContainer');
const recommendationTitle = document.getElementById('recommendationTitle');
const movieTitle = document.getElementById('movieTitle');
const trendingContainer = document.getElementById('trendingContainer');
const errorToast = document.getElementById('errorToast');
const successToast = document.getElementById('successToast');
const movieModal = document.getElementById('movieModal');
const closeModalBtn = document.querySelector('.close-modal');
const getRecommendationsBtn = document.getElementById('getRecommendationsBtn');

let currentMovieForModal = '';

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadTrendingMovies();
    setupSearchHandlers();
    setupModalHandlers();
});

movieInput.addEventListener('input', handleSearchInput);
searchBtn.addEventListener('click', performSearch);
movieInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSearch();
});

closeModalBtn.addEventListener('click', closeModal);
getRecommendationsBtn.addEventListener('click', () => {
    if (currentMovieForModal) {
        movieInput.value = currentMovieForModal;
        closeModal();
        performSearch();
    }
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === movieModal) closeModal();
});

// Search Input Handler
async function handleSearchInput(e) {
    const query = e.target.value.trim();
    
    if (query.length < 2) {
        suggestionsDropdown.classList.remove('active');
        return;
    }

    try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const suggestions = await response.json();
        
        if (suggestions.length > 0) {
            displaySuggestions(suggestions);
        } else {
            suggestionsDropdown.classList.remove('active');
        }
    } catch (error) {
        console.error('Search error:', error);
    }
}

// Display Suggestions
function displaySuggestions(suggestions) {
    suggestionsDropdown.innerHTML = '';
    
    suggestions.forEach(movie => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.textContent = movie;
        div.onclick = () => {
            movieInput.value = movie;
            suggestionsDropdown.classList.remove('active');
            performSearch();
        };
        suggestionsDropdown.appendChild(div);
    });
    
    suggestionsDropdown.classList.add('active');
}

// Perform Search
async function performSearch() {
    const movieName = movieInput.value.trim();
    
    if (!movieName) {
        showErrorToast('Please enter a movie name');
        return;
    }

    suggestionsDropdown.classList.remove('active');
    showLoadingSpinner();

    try {
        const response = await fetch('/api/recommend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                movie_name: movieName,
                num_recommendations: 5
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showErrorToast(data.error || 'An error occurred');
            return;
        }

        displayRecommendations(movieName, data.recommendations);
        showSuccessToast('Recommendations loaded!');
    } catch (error) {
        console.error('Error:', error);
        showErrorToast('Failed to get recommendations. Please try again.');
    } finally {
        hideLoadingSpinner();
    }
}

// Display Recommendations
function displayRecommendations(movieName, recommendations) {
    movieTitle.textContent = movieName;
    recommendationsContainer.innerHTML = '';

    recommendations.forEach(movie => {
        const movieCard = createMovieCard(movie, true);
        recommendationsContainer.appendChild(movieCard);
    });

    // Scroll to recommendations section
    setTimeout(() => {
        recommendationsSection.classList.remove('hidden');
        recommendationsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
}

// Create Movie Card
function createMovieCard(movie, isRecommendation = false) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterUrl = movie.poster_path && movie.poster_path !== '/static/default-poster.jpg'
        ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
        : '/static/default-poster.jpg';
    
    const ratingHtml = movie.vote_average ? 
        `<div class="movie-rating">
            <i class="fas fa-star"></i>
            ${movie.vote_average.toFixed(1)}
        </div>` : '';
    
    card.innerHTML = `
        <img src="${posterUrl}" alt="${movie.title}" class="movie-poster" onerror="this.src='/static/default-poster.jpg'">
        <div class="movie-overlay">
            <div class="movie-title">${movie.title}</div>
            ${ratingHtml}
            ${isRecommendation ? `<div class="movie-similarity">Match: ${movie.score}%</div>` : ''}
            <div class="movie-action">
                <button class="movie-btn movie-btn-primary" data-title="${movie.title}">Details</button>
                <button class="movie-btn movie-btn-secondary" data-title="${movie.title}">
                    <i class="fas fa-arrow-right"></i>
                </button>
            </div>
        </div>
    `;

    // Add event listeners to buttons
    const detailsBtn = card.querySelector('.movie-btn-primary');
    const arrowBtn = card.querySelector('.movie-btn-secondary');
    
    detailsBtn.addEventListener('click', () => showMovieDetail(movie));
    arrowBtn.addEventListener('click', () => {
        movieInput.value = movie.title;
        performSearch();
    });

    return card;
}

// Show Movie Detail Modal
function showMovieDetail(movie) {
    currentMovieForModal = movie.title;
    
    document.getElementById('modalPoster').src = movie.poster_path && movie.poster_path !== '/static/default-poster.jpg'
        ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
        : '/static/default-poster.jpg';
    document.getElementById('modalTitle').textContent = movie.title;
    document.getElementById('modalDate').textContent = movie.release_date || 'N/A';
    document.getElementById('modalRating').textContent = movie.vote_average || 'N/A';
    document.getElementById('modalOverview').textContent = movie.overview || 'No overview available';
    
    movieModal.classList.remove('hidden');
}

// Close Modal
function closeModal() {
    movieModal.classList.add('hidden');
    currentMovieForModal = '';
}

// Load Trending Movies
async function loadTrendingMovies() {
    try {
        const response = await fetch('/api/popular?num=12');
        const popularMovies = await response.json();
        
        trendingContainer.innerHTML = '';
        popularMovies.forEach(movie => {
            const card = createMovieCard(movie, false);
            trendingContainer.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading trending movies:', error);
    }
}

// UI Helper Functions
function showLoadingSpinner() {
    loadingSpinner.classList.remove('hidden');
}

function hideLoadingSpinner() {
    loadingSpinner.classList.add('hidden');
}

function showErrorToast(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorToast.classList.remove('hidden');
    
    setTimeout(() => {
        errorToast.classList.add('hidden');
    }, 4000);
}

function showSuccessToast(message) {
    const successMessage = document.getElementById('successMessage');
    successMessage.textContent = message;
    successToast.classList.remove('hidden');
    
    setTimeout(() => {
        successToast.classList.add('hidden');
    }, 3000);
}

// Setup Modal Handlers
function setupModalHandlers() {
    // Already handled above
}

// Setup Search Handlers
function setupSearchHandlers() {
    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-wrapper')) {
            suggestionsDropdown.classList.remove('active');
        }
    });
}

// Focus effects
movieInput.addEventListener('focus', () => {
    document.querySelector('.search-wrapper').style.boxShadow = '0 20px 60px rgba(229, 9, 20, 0.5)';
});

movieInput.addEventListener('blur', () => {
    document.querySelector('.search-wrapper').style.boxShadow = '0 20px 60px rgba(229, 9, 20, 0.3)';
});
