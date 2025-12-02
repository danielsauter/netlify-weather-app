// Frontend JavaScript for Weather App
// Calls Netlify serverless function instead of external API directly

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherInfo = document.getElementById('weatherInfo');
const loading = document.getElementById('loading');
const error = document.getElementById('error');

// Get Netlify function URL
// When deployed, this will be: https://your-site.netlify.app/.netlify/functions/weather
// During local development: http://localhost:8888/.netlify/functions/weather
const FUNCTION_URL = '/.netlify/functions/weather';

// Fetch weather data via Netlify function
async function getWeather(city) {
    try {
        // Show loading state
        loading.classList.add('show');
        weatherInfo.classList.remove('show');
        error.classList.remove('show');
        searchBtn.disabled = true;

        // Call your Netlify function (not the external API!)
        // The function handles the API key securely on the server
        const response = await fetch(FUNCTION_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ city })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to fetch weather data');
        }

        // Display weather data
        displayWeather(data);

    } catch (err) {
        console.error('Error:', err);
        showError(err.message || 'Failed to fetch weather data. Please try again.');
    } finally {
        loading.classList.remove('show');
        searchBtn.disabled = false;
    }
}

// Display weather information
function displayWeather(data) {
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('description').textContent = data.weather[0].description;
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°C`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;

    weatherInfo.classList.add('show');
}

// Show error message
function showError(message) {
    error.textContent = message;
    error.classList.add('show');
    weatherInfo.classList.remove('show');
}

// Event listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        showError('Please enter a city name');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Load initial weather on page load
window.addEventListener('load', () => {
    const initialCity = cityInput.value.trim();
    if (initialCity) {
        getWeather(initialCity);
    }
});
