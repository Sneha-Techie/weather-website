const cityInput = document.querySelector(".city-input");
const searchButton = document.querySelector(".search-btn");
const locationButton = document.querySelector(".location-btn");
const currentWeatherDiv = document.querySelector(".current-weather");
const weatherCardsDiv = document.querySelector(".weather-cards");

const API_KEY = "3da301f156bb5f1e5e5a425af22dcb15";

// Function to show loading effect
const showLoading = (element) => {
    element.innerHTML = '<div class="loading">Loading...</div>';
};

// Function to update background based on weather
const updateBackground = (weatherCondition) => {
    let body = document.body;
    
    const weatherBackgrounds = {
        "Clear": "url('https://source.unsplash.com/1600x900/?sunny')",
        "Clouds": "url('https://source.unsplash.com/1600x900/?cloudy')",
        "Rain": "url('https://source.unsplash.com/1600x900/?rain')",
        "Snow": "url('https://source.unsplash.com/1600x900/?snow')",
        "Thunderstorm": "url('https://source.unsplash.com/1600x900/?storm')",
        "Haze": "url('https://source.unsplash.com/1600x900/?haze')",
        "Fog": "url('https://source.unsplash.com/1600x900/?fog')",
        "Mist": "url('https://source.unsplash.com/1600x900/?mist')",
        "Drizzle": "url('https://source.unsplash.com/1600x900/?drizzle')",
        "Hot": "url('https://source.unsplash.com/1600x900/?desert')",
        "Cold": "url('https://source.unsplash.com/1600x900/?winter')"
    };

    body.style.background = weatherBackgrounds[weatherCondition] || weatherBackgrounds["Clear"];
    body.style.backgroundSize = "cover";
    body.style.backgroundPosition = "center";
    body.style.transition = "background 0.5s ease-in-out";
};

// Function to create weather card
const createWeatherCard = (cityName, weatherItem, index) => {
    if(index === 0) {
        updateBackground(weatherItem.weather[0].main);  // Update background based on weather
        return `
            <div class="details fade-in">
                <h2>${cityName} (${weatherItem.dt_txt.split(" ")[0]})</h2>
                <h6>🌡️ Temperature: ${(weatherItem.main.temp - 273.15).toFixed(2)}°C</h6>
                <h6>💨 Wind: ${weatherItem.wind.speed} M/S</h6>
                <h6>💧 Humidity: ${weatherItem.main.humidity}%</h6>
            </div>
            <div class="icon">
                <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@4x.png" alt="weather-icon" class="fade-in">
                <h6>${weatherItem.weather[0].description}</h6>
            </div>`;
    } else {
        return `
            <li class="card fade-in">
                <h3>${weatherItem.dt_txt.split(" ")[0]}</h3>
                <img src="https://openweathermap.org/img/wn/${weatherItem.weather[0].icon}@4x.png" alt="weather-icon">
                <h6>🌡️ Temp: ${(weatherItem.main.temp - 273.15).toFixed(2)}°C</h6>
                <h6>💨 Wind: ${weatherItem.wind.speed} M/S</h6>
                <h6>💧 Humidity: ${weatherItem.main.humidity}%</h6>
            </li>`;
    }
};

// Function to fetch weather details
const getWeatherDetails = (cityName, latitude, longitude) => {
    const WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`;
    
    showLoading(currentWeatherDiv);
    showLoading(weatherCardsDiv);
    
    fetch(WEATHER_API_URL)
        .then(response => response.json())
        .then(data => {
            const uniqueForecastDays = [];
            const fiveDaysForecast = data.list.filter(forecast => {
                const forecastDate = new Date(forecast.dt_txt).getDate();
                if (!uniqueForecastDays.includes(forecastDate)) {
                    return uniqueForecastDays.push(forecastDate);
                }
            });

            cityInput.value = "";
            currentWeatherDiv.innerHTML = "";
            weatherCardsDiv.innerHTML = "";
            
            fiveDaysForecast.forEach((weatherItem, index) => {
                const html = createWeatherCard(cityName, weatherItem, index);
                if (index === 0) {
                    currentWeatherDiv.insertAdjacentHTML("beforeend", html);
                } else {
                    weatherCardsDiv.insertAdjacentHTML("beforeend", html);
                }
            });
        })
        .catch(() => {
            alert("❌ Error fetching weather data!");
        });
};

// Function to get city coordinates
const getCityCoordinates = () => {
    const cityName = cityInput.value.trim();
    if (cityName === "") return;
    const API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${API_KEY}`;
    
    fetch(API_URL)
        .then(response => response.json())
        .then(data => {
            if (!data.length) return alert(`❌ No coordinates found for ${cityName}`);
            const { lat, lon, name } = data[0];
            getWeatherDetails(name, lat, lon);
        })
        .catch(() => {
            alert("❌ Error fetching coordinates!");
        });
};

// Function to get user's location
const getUserCoordinates = () => {
    navigator.geolocation.getCurrentPosition(
        position => {
            const { latitude, longitude } = position.coords;
            const API_URL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`;
            
            fetch(API_URL)
                .then(response => response.json())
                .then(data => {
                    const { name } = data[0];
                    getWeatherDetails(name, latitude, longitude);
                })
                .catch(() => {
                    alert("❌ Error fetching city name!");
                });
        },
        error => {
            alert("❌ Location permission denied. Enable it for accurate results.");
        }
    );
};

// Event listeners
locationButton.addEventListener("click", getUserCoordinates);
searchButton.addEventListener("click", getCityCoordinates);
cityInput.addEventListener("keyup", e => e.key === "Enter" && getCityCoordinates());

function switchTheme(themeName) {
  document.body.className = themeName;
}

