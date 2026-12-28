
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const weatherResult = document.getElementById("weatherResult");

// Weather code information
function getWeatherInfo(code) {
    if (code === 0) return { text: "Clear Sky", icon: "☀️", class: "weather-sunny" };
    if (code <= 2) return { text: "Partly Cloudy", icon: "🌤️", class: "weather-cloudy" };
    if (code === 3) return { text: "Cloudy", icon: "☁️", class: "weather-cloudy" };
    if ([45, 48].includes(code)) return { text: "Foggy", icon: "🌫️", class: "weather-foggy" };
    if ([51, 53, 55, 56, 57].includes(code)) return { text: "Drizzle", icon: "🌦️", class: "weather-rainy" };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { text: "Rainy", icon: "🌧️", class: "weather-rainy" };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { text: "Snowy", icon: "❄️", class: "weather-snowy" };
    if ([95, 96, 99].includes(code)) return { text: "Thunderstorm", icon: "⛈️", class: "weather-stormy" };

    return { text: "Unknown Weather", icon: "🌡️", class: "weather-cloudy" };
}


// Loading button
function setLoading(isLoading) {
    searchBtn.disabled = isLoading;
    searchBtn.textContent = isLoading ? "Loading..." : "Search";

    locationBtn.disabled = isLoading;
    locationBtn.textContent = isLoading
        ? "Getting Location..."
        : "📍 Use My Location";
}

// Save last searched location
function saveLastCity(cityName, latitude, longitude) {
    try {
        const locationData = {
            cityName: cityName,
            latitude: latitude,
            longitude: longitude
        };

        localStorage.setItem(
            "lastWeatherLocation",
            JSON.stringify(locationData)
        );

    } catch (error) {
        console.error("Unable to save location:", error);
    }
}


async function loadLastCity() {
    const savedLocation = localStorage.getItem(
        "lastWeatherLocation"
    );

    if (!savedLocation) return;

    try {
        const locationData = JSON.parse(savedLocation);

        if (
            !locationData.cityName ||
            !Number.isFinite(locationData.latitude) ||
            !Number.isFinite(locationData.longitude)
        ) {
            throw new Error("Invalid saved location.");
        }

        setLoading(true);

        weatherResult.innerHTML =
            "<h2>Loading your last searched city...</h2>";

        await getWeatherByCoordinates(
            locationData.latitude,
            locationData.longitude,
            locationData.cityName
        );

    } catch (error) {
        console.error("Saved location error:", error);

        weatherResult.innerHTML =
            "<h2>Please search for a city.</h2>";

    } finally {
        setLoading(false);
    }
}


// Load last searched location
async function loadLastCity() {

    const savedLocation = localStorage.getItem(
        "lastWeatherLocation"
    );

    if (!savedLocation) return;

    try {
        const locationData = JSON.parse(savedLocation);

        if (
            !locationData.cityName ||
            !Number.isFinite(locationData.latitude) ||
            !Number.isFinite(locationData.longitude)
        ) {
            throw new Error("Invalid saved location.");
        }

        setLoading(true);

        weatherResult.innerHTML =
            "<h2>Loading your last searched city...</h2>";

        await getWeatherByCoordinates(
            locationData.latitude,
            locationData.longitude,
            locationData.cityName
        );

    } catch (error) {
        console.error("Saved location error:", error);

        weatherResult.innerHTML =
            "<h2>Please search for a city.</h2>";

    } finally {
        setLoading(false);
    }
}

// City search
async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        weatherResult.innerHTML =
            "<h2>Please enter a city name!</h2>";
        return;
    }

    setLoading(true);

    weatherResult.innerHTML =
        "<h2>Searching weather...</h2>";

    try {

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(
                "City not found. Please enter a valid city name."
            );
        }

        const place = geoData.results[0];

        const cityName = [
            place.name,
            place.admin1,
            place.country
        ].filter(Boolean).join(", ");

        await getWeatherByCoordinates(
            place.latitude,
            place.longitude,
            cityName
        );

    } catch (error) {

        weatherResult.innerHTML =
            `<h2>${error.message}</h2>`;

        document.body.className = "";

    } finally {
        setLoading(false);
    }
}


// Animated weather illustration
function getAnimatedWeatherIcon(weatherClass) {

    const animations = {
        "weather-sunny": `
            <div class="weather-art sunny-art">
                <div class="sun"></div>
            </div>
        `,

        "weather-cloudy": `
            <div class="weather-art cloudy-art">
                <div class="sun"></div>
                <div class="cloud"></div>
            </div>
        `,

        "weather-rainy": `
            <div class="weather-art rainy-art">
                <div class="cloud"></div>
                <div class="raindrops">
                    <span></span><span></span><span></span>
                    <span></span><span></span>
                </div>
            </div>
        `,

        "weather-snowy": `
            <div class="weather-art snowy-art">
                <div class="cloud"></div>
                <div class="snowflakes">
                    <span>❄</span><span>❄</span>
                    <span>❄</span><span>❄</span>
                </div>
            </div>
        `,

        "weather-stormy": `
            <div class="weather-art stormy-art">
                <div class="cloud"></div>
                <div class="lightning">ϟ</div>
                <div class="raindrops">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `,

        "weather-foggy": `
            <div class="weather-art foggy-art">
                <div class="cloud"></div>
                <div class="fog-lines">
                    <span></span><span></span><span></span>
                </div>
            </div>
        `
    };

    return animations[weatherClass] || animations["weather-cloudy"];
}


// Reverse geocoding for current location
async function getCityName(latitude, longitude) {

    try {

        const url =
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Location name unavailable");
        }

        const data = await response.json();
        const address = data.address || {};

        const city =
            address.city ||
            address.town ||
            address.village ||
            address.municipality ||
            address.county ||
            address.state_district;

        const state = address.state || "";
        const country = address.country || "";

        return [city, state, country]
            .filter(Boolean)
            .join(", ") || "Your Location";

    } catch (error) {

        console.log(
            "Reverse geocoding error:",
            error.message
        );

        return "Your Location";
    }
}

// Get weather using coordinates
async function getWeatherByCoordinates(
    latitude,
    longitude,
    cityName = "Your Location"
) {

    const weatherURL =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

    const response = await fetch(weatherURL);

    if (!response.ok) {
        throw new Error(
            "Weather data is unavailable. Please try again."
        );
    }

    const weatherData = await response.json();

    if (!weatherData.current || !weatherData.daily) {
        throw new Error("Invalid weather data received.");
    }

    displayWeather(weatherData, cityName);

    // Automatically save every successful location
    saveLastCity(cityName, latitude, longitude);
}

// Display current weather and forecast
function displayWeather(data, cityName) {

    const current = data.current;
    const daily = data.daily;

    const weather = getWeatherInfo(current.weather_code);

    // Change background
    document.body.className = weather.class;

    // Current date and time
    const localTime = new Date(current.time).toLocaleString(
        "en-IN",
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    );

    // Five-day forecast
    let forecastHTML = "";

    for (let i = 0; i < daily.time.length; i++) {

        const forecastWeather =
            getWeatherInfo(daily.weather_code[i]);

        const date = new Date(
            daily.time[i] + "T00:00:00"
        );

        const day = date.toLocaleDateString(
            "en-IN",
            {
                weekday: "short"
            }
        );

        forecastHTML += `
            <div class="forecast-card">

                <p>${day}</p>

                <div class="forecast-icon">
                    ${getAnimatedWeatherIcon(forecastWeather.class)}
                </div>

                <p>${forecastWeather.text}</p>

                <h3>
                    ${Math.round(daily.temperature_2m_max[i])}°C
                </h3>

                <p>
                    ${Math.round(daily.temperature_2m_min[i])}°C
                </p>

            </div>
        `;
    }

    weatherResult.innerHTML = `
        <div class="weather-info">

            <h2>${cityName}</h2>

            <p>${localTime}</p>

            <div class="weather-icon">
                ${getAnimatedWeatherIcon(weather.class)}
            </div>

            <h1 class="temperature">
                ${Math.round(current.temperature_2m)}°C
            </h1>

            <p class="weather-condition">
                ${weather.text}
            </p>

            <div class="weather-details">

                <div class="detail-card">
                    <h3>💧 ${current.relative_humidity_2m}%</h3>
                    <p>Humidity</p>
                </div>

                <div class="detail-card">
                    <h3>🌡️ ${Math.round(current.apparent_temperature)}°C</h3>
                    <p>Feels Like</p>
                </div>

                <div class="detail-card">
                    <h3>💨 ${current.wind_speed_10m} km/h</h3>
                    <p>Wind Speed</p>
                </div>

                <div class="detail-card">
                    <h3>🌡️ ${Math.round(current.temperature_2m)}°C</h3>
                    <p>Temperature</p>
                </div>

            </div>

            <h2 class="forecast-heading">
                5-Day Forecast
            </h2>

            <div class="forecast-container">
                ${forecastHTML}
            </div>

        </div>
    `;
}

// Current location
function getCurrentLocation() {

    if (!navigator.geolocation) {

        weatherResult.innerHTML =
            "<h2>Location is not supported by your browser.</h2>";

        return;
    }

    setLoading(true);

    weatherResult.innerHTML =
        "<h2>Getting your location...</h2>";

    navigator.geolocation.getCurrentPosition(

        async function (position) {

            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;

            console.log("Latitude:", latitude);
            console.log("Longitude:", longitude);

            console.log(
                "Accuracy:",
                position.coords.accuracy,
                "meters"
            );

            try {

                const cityName = await getCityName(
                    latitude,
                    longitude
                );

                await getWeatherByCoordinates(
                    latitude,
                    longitude,
                    cityName
                );

            } catch (error) {

                console.error("Weather Error:", error);

                weatherResult.innerHTML =
                    `<h2>${error.message}</h2>`;

            } finally {

                setLoading(false);
            }
        },

        function (error) {

            console.error(
                "Location Error:",
                error.message
            );

            let message =
                "Unable to detect your location.";

            if (error.code === 1) {
                message =
                    "Location permission denied. Please allow location access.";
            } else if (error.code === 2) {
                message =
                    "Location information is unavailable.";
            } else if (error.code === 3) {
                message =
                    "Location request timed out. Please try again.";
            }

            weatherResult.innerHTML = `
                <h2>${message}</h2>
                <p>You can search for a city manually.</p>
            `;

            setLoading(false);
        },

        {
            enableHighAccuracy: true,
            timeout: 20000,
            maximumAge: 0
        }
    );
}

// Button events
searchBtn.addEventListener("click", getWeather);

locationBtn.addEventListener(
    "click",
    getCurrentLocation
);

// Enter key support
cityInput.addEventListener("keypress", function (event) {

    if (event.key === "Enter") {
        getWeather();
    }
});

// Automatically load last searched city
window.addEventListener("DOMContentLoaded", function () {
    loadLastCity();
});
