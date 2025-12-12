// ============================================
// CONFIGURATION - ADD YOUR API KEY HERE
// ============================================
const API_KEY = "6f2c3f9074130c4251bdba8b37bd795e"; // Replace with your OpenWeatherMap API key
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const suggestionsDiv = document.getElementById('suggestions');
const weatherCard = document.getElementById('weather-card');

// Update UI Elements
const cityNameElement = document.getElementById('city-name');
const currentDateElement = document.getElementById('current-date');
const temperatureElement = document.getElementById('temperature');
const humidityElement = document.getElementById('humidity');
const rainChanceElement = document.getElementById('rain-chance');
const windSpeedElement = document.getElementById('wind-speed');
const weatherIconElement = document.getElementById('weather-icon');
const weatherDescriptionElement = document.getElementById('weather-description');

// Popular cities for suggestions
const popularCities = [
    "New York", "London", "Tokyo", "Paris", "Sydney",
    "Berlin", "Moscow", "Dubai", "Singapore", "Mumbai",
    "Beijing", "Toronto", "Los Angeles", "Chicago", "Miami"
];

// Set current date
function updateCurrentDate() {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElement.textContent = now.toLocaleDateString('en-US', options);
}

// Get weather icon based on weather condition
function getWeatherIcon(weatherCondition) {
    const iconMap = {
        'clear': 'fa-sun',
        'clouds': 'fa-cloud',
        'rain': 'fa-cloud-rain',
        'drizzle': 'fa-cloud-rain',
        'thunderstorm': 'fa-bolt',
        'snow': 'fa-snowflake',
        'mist': 'fa-smog',
        'fog': 'fa-smog',
        'haze': 'fa-smog'
    };
    
    const condition = weatherCondition.toLowerCase();
    for (const [key, icon] of Object.entries(iconMap)) {
        if (condition.includes(key)) {
            return icon;
        }
    }
    return 'fa-cloud';
}

// Fetch weather data
async function fetchWeatherData(city) {
    try {
        // Show loading state
        weatherDescriptionElement.textContent = "Loading weather data...";
        weatherDescriptionElement.style.color = "#1e90ff";
        
        const response = await fetch(`${BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("City not found. Please check the city name.");
            } else if (response.status === 401) {
                throw new Error("Invalid API key. Please check your configuration.");
            } else {
                throw new Error(`Error: ${response.status}`);
            }
        }
        
        const data = await response.json();
        displayWeatherData(data);
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        weatherDescriptionElement.textContent = error.message;
        weatherDescriptionElement.style.color = "#ff6b6b";
        
        // Reset other values
        temperatureElement.textContent = "--";
        humidityElement.textContent = "--%";
        rainChanceElement.textContent = "--%";
        windSpeedElement.textContent = "-- km/h";
        weatherIconElement.className = "fas fa-exclamation-triangle";
    }
}

// Display weather data
function displayWeatherData(data) {
    // Update city name
    cityNameElement.textContent = `${data.name}, ${data.sys.country}`;
    
    // Update temperature
    temperatureElement.textContent = Math.round(data.main.temp);
    
    // Update humidity
    humidityElement.textContent = `${data.main.humidity}%`;
    
    // Update wind speed (convert m/s to km/h)
    const windSpeedKmh = Math.round(data.wind.speed * 3.6);
    windSpeedElement.textContent = `${windSpeedKmh} km/h`;
    
    // Update rain chance (pop is probability of precipitation)
    const rainChance = data.rain ? (data.rain["1h"] || 0) * 10 : 0;
    rainChanceElement.textContent = `${Math.min(Math.round(rainChance), 100)}%`;
    
    // Update weather icon and description
    const weatherCondition = data.weather[0].main;
    const weatherDesc = data.weather[0].description;
    const iconClass = getWeatherIcon(weatherCondition.toLowerCase());
    
    weatherIconElement.className = `fas ${iconClass}`;
    weatherDescriptionElement.textContent = weatherDesc.charAt(0).toUpperCase() + weatherDesc.slice(1);
    weatherDescriptionElement.style.color = "#0a2a5f";
    
    // Change card color based on weather
    updateCardTheme(weatherCondition.toLowerCase());
}

// Update card theme based on weather
function updateCardTheme(weatherCondition) {
    const card = document.querySelector('.weather-card');
    
    // Remove previous theme classes
    card.classList.remove('sunny-theme', 'rainy-theme', 'cloudy-theme');
    
    // Add new theme class
    if (weatherCondition.includes('clear') || weatherCondition.includes('sun')) {
        card.classList.add('sunny-theme');
    } else if (weatherCondition.includes('rain') || weatherCondition.includes('drizzle')) {
        card.classList.add('rainy-theme');
    } else if (weatherCondition.includes('cloud')) {
        card.classList.add('cloudy-theme');
    }
}

// Show city suggestions
function showSuggestions(input) {
    suggestionsDiv.innerHTML = '';
    
    if (input.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }
    
    const filteredCities = popularCities.filter(city => 
        city.toLowerCase().startsWith(input.toLowerCase())
    );
    
    if (filteredCities.length === 0) {
        suggestionsDiv.style.display = 'none';
        return;
    }
    
    filteredCities.forEach(city => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'suggestion-item';
        suggestionItem.textContent = city;
        suggestionItem.addEventListener('click', () => {
            cityInput.value = city;
            suggestionsDiv.style.display = 'none';
            fetchWeatherData(city);
        });
        suggestionsDiv.appendChild(suggestionItem);
    });
    
    suggestionsDiv.style.display = 'block';
}

// Add CSS for weather themes
function addThemeStyles() {
    const style = document.createElement('style');
    style.textContent = `
        .sunny-theme {
            background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
            border-color: #ffd54f;
        }
        
        .rainy-theme {
            background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
            border-color: #64b5f6;
        }
        
        .cloudy-theme {
            background: linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%);
            border-color: #bdbdbd;
        }
    `;
    document.head.appendChild(style);
}

// Event Listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
        suggestionsDiv.style.display = 'none';
    } else {
        weatherDescriptionElement.textContent = "Please enter a city name";
        weatherDescriptionElement.style.color = "#ff6b6b";
    }
});

cityInput.addEventListener('input', (e) => {
    showSuggestions(e.target.value);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeatherData(city);
            suggestionsDiv.style.display = 'none';
        }
    }
});

// Close suggestions when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
        suggestionsDiv.style.display = 'none';
    }
});

// Initialize
function init() {
    updateCurrentDate();
    addThemeStyles();
    
    // Set default city or use geolocation
    fetchWeatherData("London"); // Default city
    
    // Optional: Add geolocation feature
    if (navigator.geolocation) {
        const geoBtn = document.createElement('button');
        geoBtn.id = 'geo-btn';
        geoBtn.innerHTML = '<i class="fas fa-location-arrow"></i> Use My Location';
        geoBtn.style.cssText = `
            width: 100%;
            margin-top: 10px;
            padding: 15px;
            background: linear-gradient(to right, #4CAF50, #45a049);
            color: white;
            border: none;
            border-radius: 15px;
            font-size: 1rem;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
        `;
        
        geoBtn.addEventListener('mouseenter', () => {
            geoBtn.style.transform = 'translateY(-2px)';
            geoBtn.style.boxShadow = '0 8px 20px rgba(76, 175, 80, 0.3)';
        });
        
        geoBtn.addEventListener('mouseleave', () => {
            geoBtn.style.transform = 'translateY(0)';
            geoBtn.style.boxShadow = 'none';
        });
        
        geoBtn.addEventListener('click', () => {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`)
                        .then(response => response.json())
                        .then(data => displayWeatherData(data))
                        .catch(error => {
                            console.error('Geolocation error:', error);
                            weatherDescriptionElement.textContent = "Unable to get your location";
                        });
                },
                (error) => {
                    console.error('Geolocation error:', error);
                    weatherDescriptionElement.textContent = "Please allow location access or enter a city manually";
                }
            );
        });
        
        searchBtn.parentNode.insertBefore(geoBtn, searchBtn.nextSibling);
    }
}

// Start the app
init();