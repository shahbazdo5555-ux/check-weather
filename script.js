(function () {
      // ----- DOM elements -----
      const cityInput = document.getElementById('cityInput');
      const searchBtn = document.getElementById('searchBtn');
      const locationBtn = document.getElementById('locationBtn');
      const loadingIndicator = document.getElementById('loadingIndicator');
      const errorMessageDiv = document.getElementById('errorMessage');
      const errorText = document.getElementById('errorText');
      const weatherCard = document.getElementById('weatherCard');

      // weather card fields
      const cityNameSpan = document.getElementById('cityName');
      const temperatureSpan = document.getElementById('temperature');
      const descriptionSpan = document.getElementById('description');
      const weatherIconImg = document.getElementById('weatherIcon');
      const humiditySpan = document.getElementById('humidity');
      const windSpeedSpan = document.getElementById('windSpeed');
      const feelsLikeSpan = document.getElementById('feelsLike');
      const pressureSpan = document.getElementById('pressure');

      // openweather api key (demo key, suitable for testing)
      const API_KEY = 'bd5e378503939ddaee76f12ad7a97608';   // free test key (public)
      const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

      function showLoading() {
        loadingIndicator.classList.remove('hidden');
        errorMessageDiv.classList.add('hidden');
        weatherCard.classList.add('hidden');
      }

      function showError(message) {
        loadingIndicator.classList.add('hidden');
        errorMessageDiv.classList.remove('hidden');
        errorText.innerText = message;
        weatherCard.classList.add('hidden');
      }

      function showWeatherCard() {
        loadingIndicator.classList.add('hidden');
        errorMessageDiv.classList.add('hidden');
        weatherCard.classList.remove('hidden');
      }

      function populateWeather(data) {
        cityNameSpan.innerText = data.name || '---';
        const tempC = Math.round(data.main.temp - 273.15);
        temperatureSpan.innerText = tempC;
        const feelsLikeC = Math.round(data.main.feels_like - 273.15);
        feelsLikeSpan.innerText = feelsLikeC;
        descriptionSpan.innerText = data.weather[0].description;
        const iconCode = data.weather[0].icon;
        weatherIconImg.src = `https://openweathermap.org/img/wn/${iconCode}@4x.png`;
        weatherIconImg.alt = data.weather[0].description;
        humiditySpan.innerText = data.main.humidity;
        windSpeedSpan.innerText = data.wind.speed.toFixed(1);
        pressureSpan.innerText = data.main.pressure;
      }

      async function fetchWeather(query) {
        showLoading();
        try {
          let url = `${BASE_URL}?${query}&appid=${API_KEY}`;
          const response = await fetch(url);

          if (!response.ok) {
            let errorMsg = `Error ${response.status}`;
            if (response.status === 404) errorMsg = 'City not found 🌧️';
            else if (response.status === 401) errorMsg = 'API key invalid';
            else errorMsg = 'Weather fetch failed';
            throw new Error(errorMsg);
          }

          const weatherData = await response.json();
          populateWeather(weatherData);
          showWeatherCard();
        } catch (err) {
          showError(err.message || 'Unable to load');
          console.warn(err);
        }
      }

      function searchCity(city) {
        if (!city.trim()) {
          showError('Enter a city name');
          return;
        }
        const query = `q=${encodeURIComponent(city.trim())}`;
        fetchWeather(query);
      }

      function getLocationAndFetch() {
        if (!navigator.geolocation) {
          showError('Geolocation not supported');
          return;
        }
        showLoading();
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const query = `lat=${latitude}&lon=${longitude}`;
            fetchWeather(query);
          },
          (err) => {
            let msg = 'Location access denied';
            if (err.code === 1) msg = 'Please allow location';
            else if (err.code === 2) msg = 'Position unavailable';
            else msg = 'Geolocation error';
            showError(msg);
          }
        );
      }

      // Event listeners (mobile friendly)
      searchBtn.addEventListener('click', () => {
        searchCity(cityInput.value);
      });

      cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          searchCity(cityInput.value);
        }
      });

      locationBtn.addEventListener('click', getLocationAndFetch);

      // initial load with London
      window.addEventListener('load', () => {
        searchCity('London');
      });
    })();