// Wishlist logic
let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');

function saveWishlist() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function isInWishlist(imdbID) {
    return wishlist.some(m => m.imdbID === imdbID);
}

function addToWishlist(movie) {
    if (!isInWishlist(movie.imdbID)) {
        wishlist.push(movie);
        saveWishlist();
    }
}

function removeFromWishlist(imdbID) {
    wishlist = wishlist.filter(m => m.imdbID !== imdbID);
    saveWishlist();
}

function renderWishlist() {
    const modal = document.getElementById('wishlist-modal');
    const list = document.getElementById('wishlist-list');
    list.innerHTML = '';
    if (wishlist.length === 0) {
        list.innerHTML = '<p style="color:#888;">No movies in wishlist.</p>';
        return;
    }
    wishlist.forEach(movie => {
        const wrapper = document.createElement('div');
        wrapper.className = 'wishlist-movie-wrapper';
        const poster = document.createElement('img');
        poster.src = movie.Poster !== 'N/A' ? movie.Poster : 'https://via.placeholder.com/60x90?text=No+Image';
        poster.alt = movie.Title;
        poster.title = movie.Title;
        poster.className = 'wishlist-poster';
        // Unwish button
        const unwishBtn = document.createElement('button');
        unwishBtn.className = 'unwish-btn';
        unwishBtn.title = 'Remove from wishlist';
        unwishBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e53935" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        unwishBtn.onclick = function(e) {
            removeFromWishlist(movie.imdbID);
            renderWishlist();
            // Also update main movie cards
            if (typeof showMovies === 'function') showMovies(wishlist);
        };
        wrapper.appendChild(poster);
        wrapper.appendChild(unwishBtn);
        list.appendChild(wrapper);
    });
}

const wishlistModal = document.getElementById('wishlist-modal');
const wishlistToggle = document.getElementById('wishlist-toggle');
const wishlistBtn = document.getElementById('wishlist-btn');

function openWishlistModal() {
    renderWishlist();
    wishlistModal.style.display = 'flex';
    if (wishlistToggle) wishlistToggle.checked = true;
}
function closeWishlistModal() {
    wishlistModal.style.display = 'none';
    if (wishlistToggle) wishlistToggle.checked = false;
}

wishlistBtn.addEventListener('click', openWishlistModal);
document.getElementById('close-wishlist-modal').addEventListener('click', closeWishlistModal);
if (wishlistToggle) {
    wishlistToggle.addEventListener('change', function() {
        // Theme toggle logic only
        document.body.classList.toggle('light-theme', this.checked);
    });
}
const OMDB_API_KEY = 'bdfcfada';
const OMDB_BASE_URL = 'http://www.omdbapi.com/';
const CORS_PROXY = 'https://api.allorigins.win/get?url=';
const API_URL = `${CORS_PROXY}${encodeURIComponent(`${OMDB_BASE_URL}?s=batman&apikey=${OMDB_API_KEY}`)}`; // Default search
const SEARCH_API = `${CORS_PROXY}${encodeURIComponent(`${OMDB_BASE_URL}?apikey=${OMDB_API_KEY}&s=`)}`; // Will append search term
const form = document.getElementById('form')
const search = document.getElementById('search')
const main = document.getElementById('main')

//Get inicial movies  

getMovies(API_URL)

async function getMovies(url) {
    // Show loader
    main.innerHTML = '<div class="loader-container"><div class="loader"></div></div>';
    const minDelay = 1000; // 1 second
    const start = Date.now();
    try {
        const res = await fetch(url);
        const result = await res.json();
        // AllOrigins returns { contents: "...json..." }
        let data;
        try {
            data = JSON.parse(result.contents);
        } catch (e) {
            const elapsed = Date.now() - start;
            if (elapsed < minDelay) await new Promise(r => setTimeout(r, minDelay - elapsed));
            main.innerHTML = '<p style="color:red;">Failed to load movies.</p>';
            return;
        }
        const elapsed = Date.now() - start;
        if (elapsed < minDelay) await new Promise(r => setTimeout(r, minDelay - elapsed));
        if (data.Search) {
            // Delay already handled above, now show results
            showMovies(data.Search);
        } else {
            main.innerHTML = '<p style="color:red;">No movies found.</p>';
        }
    } catch (err) {
        const elapsed = Date.now() - start;
        if (elapsed < minDelay) await new Promise(r => setTimeout(r, minDelay - elapsed));
        main.innerHTML = '<p style="color:red;">Failed to load movies.</p>';
    }
}

function showMovies(movies) {
    main.innerHTML = '';
    movies.forEach((movie) => {
        const { Title, Poster, Year, imdbID } = movie;
        const movieEl = document.createElement('div');
        movieEl.classList.add('movie');
        movieEl.innerHTML = `
            <img src="${Poster !== 'N/A' ? Poster : 'https://via.placeholder.com/300x450?text=No+Image'}" alt="${Title}">
            <div class="movie-info">
                <h3>${Title}</h3>
                <span>${Year}</span>
                <button class="add-wishlist-btn" aria-label="Add to wishlist" title="Add to wishlist">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" stroke="#ff4081" stroke-width="2" fill="#fff"/>
                    </svg>
                </button>
            </div>
            <div class="overview">
                <h3>About</h3>
                <span class="movie-plot">Hover to load...</span>
                <div class="movie-review"></div>
            </div>
        `;
        // Wishlist button logic
        const wishlistBtn = movieEl.querySelector('.add-wishlist-btn');
        function updateWishlistBtn() {
            if (isInWishlist(imdbID)) {
                wishlistBtn.classList.add('in-wishlist');
                wishlistBtn.title = 'Remove from wishlist';
            } else {
                wishlistBtn.classList.remove('in-wishlist');
                wishlistBtn.title = 'Add to wishlist';
            }
        }
        updateWishlistBtn();
        wishlistBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isInWishlist(imdbID)) {
                removeFromWishlist(imdbID);
            } else {
                addToWishlist({ Title, Poster, Year, imdbID });
                // Animate icon
                wishlistBtn.classList.add('animated');
                setTimeout(() => wishlistBtn.classList.remove('animated'), 400);
            }
            updateWishlistBtn();
        });

        // Double-tap logic for image
        const img = movieEl.querySelector('img');
        let lastTap = 0;
        img.addEventListener('touchend', function(e) {
            const now = new Date().getTime();
            if (now - lastTap < 400) {
                showMovieSitesPopup(Title);
            }
            lastTap = now;
        });
        // Also support double-click for desktop
        img.addEventListener('dblclick', function(e) {
            showMovieSitesPopup(Title);
        });

        // Hover logic to fetch and show plot and review
        const overviewDiv = movieEl.querySelector('.overview');
        movieEl.addEventListener('mouseenter', async function () {
            const plotSpan = overviewDiv.querySelector('.movie-plot');
            const reviewDiv = overviewDiv.querySelector('.movie-review');
            plotSpan.textContent = 'Loading...';
            reviewDiv.textContent = '';
            try {
                const url = `${CORS_PROXY}${encodeURIComponent(`${OMDB_BASE_URL}?i=${imdbID}&apikey=${OMDB_API_KEY}`)}`;
                const res = await fetch(url);
                const result = await res.json();
                const data = JSON.parse(result.contents);
                plotSpan.textContent = data.Plot || 'No plot available.';
                // Show IMDb rating as review
                if (data.imdbRating && data.imdbRating !== 'N/A') {
                    reviewDiv.innerHTML = `<strong>IMDb Rating:</strong> ${data.imdbRating} / 10`;
                } else {
                    reviewDiv.textContent = 'No review available.';
                }
            } catch (err) {
                plotSpan.textContent = 'Failed to load.';
                reviewDiv.textContent = '';
            }
        });
        movieEl.addEventListener('mouseleave', function () {
            const plotSpan = overviewDiv.querySelector('.movie-plot');
            const reviewDiv = overviewDiv.querySelector('.movie-review');
            plotSpan.textContent = 'Hover to load...';
            reviewDiv.textContent = '';
        });

        main.appendChild(movieEl);
    });
}

// Show popup with movie sites
function showMovieSitesPopup(title) {
    // Remove existing popup if any
    const old = document.getElementById('movie-sites-popup');
    if (old) old.remove();
    const popup = document.createElement('div');
    popup.id = 'movie-sites-popup';
    popup.className = 'movie-sites-popup';
    popup.innerHTML = `
        <strong>Where to watch "${title}"?</strong><br>
        <a href="https://vegamovies.ly/" target="_blank">Vegamovies</a> |
        <a href="https://movies4u.je/" target="_blank">Movies4u</a> |
        <a href="https://themoviesflix.md/" target="_blank">Moviesflix</a> |
        <a href="https://bollyflix.faith//" target="_blank">Bollyflix</a> |
        <a href="https://themoviesverse.click/" target="_blank">Moviesverse</a> |
        <a href="https://uhdmovies.cat/" target="_blank">UHDMovies</a> |
        
        <br><button id="close-movie-sites-popup">Close</button>
    `;
    document.body.appendChild(popup);
    setTimeout(() => { popup.classList.add('show'); }, 10);
    document.getElementById('close-movie-sites-popup').onclick = function() {
        popup.classList.remove('show');
        setTimeout(() => popup.remove(), 300);
    };
}

function getClassByRate(vote) {
    if(vote >= 8){
        return 'green'
    } else if(vote >= 5) {
        return'orange'
    } else {
        return 'red'
    }
    
}

form.addEventListener('submit', (e) => {
    e.preventDefault();
    const searchTerm = search.value;
    // Show loader immediately and ensure main is visible
    main.style.display = 'flex';
    main.innerHTML = '<div class="loader-container"><div class="loader"></div></div>';
    if (searchTerm && searchTerm !== '') {
        // SEARCH_API already has CORS proxy and base, just append search term and closing backtick
        getMovies(SEARCH_API + encodeURIComponent(searchTerm) + '`');
    } else {
        window.location.reload();
    }
});


       // Show movies button logic with animation
document.getElementById('show-movies-btn').addEventListener('click', function() {
    document.getElementById('about-section').classList.add('hide-section');
    setTimeout(function() {
        document.getElementById('about-section').style.display = 'none';
        document.getElementById('main').style.display = 'flex';
        document.getElementById('form').style.display = 'flex';
        document.getElementById('feedback-btn').classList.add('show');
    }, 600);
});

            // Feedback modal logic
            document.getElementById('feedback-btn').addEventListener('click', function() {
                document.getElementById('feedback-modal').style.display = 'flex';
            });
            document.getElementById('close-modal').addEventListener('click', function() {
                document.getElementById('feedback-modal').style.display = 'none';
            });
document.querySelector('.feedback-form').addEventListener('submit', function(e) {
    // Do not preventDefault, allow Web3Forms to submit
    // Optionally, you can show a loading spinner or disable the button here
});