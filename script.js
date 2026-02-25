
const API_KEY = 'dda2740df45b7c162fcd790c017149c7'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL = 'https://image.tmdb.org/t/p/w500';

const grid = document.getElementById('movieGrid');
const searchResults = document.getElementById('searchResults');
const clearBtn = document.getElementById('clearSearch');
const movieSearchInput = document.getElementById('movieSearch');
const homeView = document.getElementById('homeView');
const genreView = document.getElementById('genreView');
const genreGrid = document.getElementById('genreGrid');

let currentPage = 1;
let currentGenreId = null;
let currentGenreName = "";
let searchTimer;
let slideIndex = 0;

const homeCategories = [
    { name: "Anime Hits", api: `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=16` },
    { name: "Hollywood HITS", api: `${BASE_URL}/movie/popular?api_key=${API_KEY}` },
    { name: "TOP Choices", api: `${BASE_URL}/movie/top_rated?api_key=${API_KEY}` }
];

async function renderHomeRows() {
    if (API_KEY === 'YOUR_TMDB_API_KEY_HERE') {
        grid.innerHTML = "<p style='color:red; text-align:center;'>Enter API Key in script.js</p>";
        return;
    }

    grid.innerHTML = "";
    for (let cat of homeCategories) {
        try {
            const res = await fetch(cat.api);
            const data = await res.json();
            const section = document.createElement('div');
            section.innerHTML = `
                <h2 class="section-title">${cat.name}</h2>
                <div class="movie-row">
                    ${data.results.slice(0, 10).map(m => `
                        <div class="movie-card">
                            <img src="${m.poster_path ? IMG_URL + m.poster_path : 'https://via.placeholder.com/180x270'}" alt="${m.title}">
                            <p style="text-align:center; padding-top:10px; font-size:14px;">${m.title || m.name}</p>
                        </div>
                    `).join('')}
                </div>
            `;
            grid.appendChild(section);
        } catch (err) {
            console.error("Error loading home rows:", err);
        }
    }
}

function showHome() {
    homeView.style.display = 'block';
    genreView.style.display = 'none';
    updateActiveButton('All');
    window.scrollTo(0, 0);
}

async function filterCategory(categoryName) {
    if (categoryName === 'All') { showHome(); return; }

    homeView.style.display = 'none';
    genreView.style.display = 'block';
    document.getElementById('genreTitle').innerText = categoryName;
    updateActiveButton(categoryName);

    const genreMap = { "Anime": 16, "Action": 28, "Fantasy": 14, "Drama": 18 };
    currentGenreId = genreMap[categoryName];
    currentGenreName = categoryName;
    currentPage = 1;

    fetchGenreData();
}

async function fetchGenreData() {
    genreGrid.innerHTML = "<p style='text-align:center; padding: 50px;'>Loading...</p>";
    document.getElementById('pageNumber').innerText = `Page ${currentPage}`;

    try {
        const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${currentGenreId}&page=${currentPage}`);
        const data = await res.json();

        genreGrid.innerHTML = data.results.map(m => `
            <div class="movie-card" style="width: auto;">
                <img src="${m.poster_path ? IMG_URL + m.poster_path : 'https://via.placeholder.com/180x270'}" alt="${m.title}">
                <p style="text-align:center; padding-top:10px;">${m.title}</p>
            </div>
        `).join('');

        document.getElementById('prevPage').disabled = (currentPage === 1);
        window.scrollTo(0, 0);
    } catch (err) {
        console.error("Error fetching genre page:", err);
    }
}

function changePage(step) {
    currentPage += step;
    fetchGenreData();
}

function debouncedSearch() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(liveSearch, 300);
}

async function liveSearch() {
    const query = movieSearchInput.value.trim();
    if (query.length < 2) {
        searchResults.innerHTML = "";
        searchResults.style.display = "none";
        clearBtn.style.display = "none";
        return;
    }

    clearBtn.style.display = "block";
    searchResults.style.display = "block";

    try {
        const res = await fetch(`${BASE_URL}/search/multi?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
        const data = await res.json();
        const results = data.results.filter(m => m.poster_path).slice(0, 6);

        if (results.length === 0) {
            searchResults.innerHTML = `<div class="search-item"><h4>No results found</h4></div>`;
            return;
        }

        searchResults.innerHTML = results.map(m => `
            <div class="search-item" onclick="selectResult('${m.title || m.name}')">
                <img src="${IMG_URL + m.poster_path}">
                <div>
                    <h4>${m.title || m.name}</h4>
                    <small>${m.media_type.toUpperCase()} • ${m.release_date ? m.release_date.split('-')[0] : 'N/A'}</small>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error("Search Error:", err);
    }
}

function clearInput() {
    movieSearchInput.value = "";
    liveSearch();
}

function selectResult(name) {
    movieSearchInput.value = name;
    searchResults.innerHTML = "";
    searchResults.style.display = "none";
}

function updateActiveButton(name) {
    const buttons = document.querySelectorAll('.cat-btn');
    buttons.forEach(btn => btn.classList.toggle('active', btn.innerText === name));
}

function showSlides() {
    if (homeView.style.display !== 'none') {
        let slides = document.getElementsByClassName("slide");
        for (let i = 0; i < slides.length; i++) slides[i].style.display = "none";
        slideIndex++;
        if (slideIndex > slides.length) slideIndex = 1;
        if (slides[slideIndex - 1]) slides[slideIndex - 1].style.display = "block";
    }
    setTimeout(showSlides, 4000);
}

document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) searchResults.style.display = "none";
});

renderHomeRows();
showSlides();