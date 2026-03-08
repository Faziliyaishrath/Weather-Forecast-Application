const temp = document.getElementById("temp"),
  date = document.getElementById("date-time"),
  currentLocation = document.getElementById("location"),
  condition = document.getElementById("condition"),
  rain = document.getElementById("rain"),
  mainIcon = document.getElementById("icon"),
  uvIndex = document.querySelector(".uv-index"),
  uvText = document.querySelector(".uv-text"),
  windSpeed = document.querySelector(".wind-speed"),
  sunRise = document.querySelector(".sun-rise"),
  sunSet = document.querySelector(".sun-set"),
  humidity = document.querySelector(".humidity"),
  visibility = document.querySelector(".visibility"),
  humidityStatus = document.querySelector(".humidity-status"),
  airQuality = document.querySelector(".air-quality"),
  airQualityStatus = document.querySelector(".air-quality-status"),
  visibilityStatus = document.querySelector(".visibility-status"),
  weatherCards = document.querySelector("#weather-cards"),
  celciusBtn = document.querySelector(".celcius"),
  fahrenheitBtn = document.querySelector(".fahrenheit"),
  hourlyBtn = document.querySelector(".hourly"),
  weekBtn = document.querySelector(".week"),
  tempUnit = document.querySelectorAll(".temp-unit"),
  searchForm = document.querySelector("#search"),
  search = document.querySelector("#query");

const loader = document.getElementById("loader");

let currentCity = "";
let currentUnit = "c";
let hourlyorWeek = "week";


// function to get date and time
function getDateTime() {
  let now = new Date(),
    hour = now.getHours(),
    minute = now.getMinutes();

  let days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  hour = hour % 12;

  if (hour < 10) hour = "0" + hour;
  if (minute < 10) minute = "0" + minute;

  let dayString = days[now.getDay()];

  return `${dayString}, ${hour}:${minute}`;
}

date.innerText = getDateTime();

setInterval(() => {
  date.innerText = getDateTime();
}, 1000);


// function to get public ip address
function getPublicIp() {

  if (loader) loader.style.display = "block";

  fetch("https://geolocation-db.com/json/", {
    method: "GET",
  })
    .then((response) => response.json())
    .then((data) => {
      currentCity = data.city;
      getWeatherData(data.city, currentUnit, hourlyorWeek);
    });
}

getPublicIp();


// function to get weather data
function getWeatherData(city, unit, hourlyorWeek) {

  if (loader) loader.style.display = "block";

  const apiKey = "MWPUNU52NX9U3GFXF9QFSW768";

  fetch(
    `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${city}?unitGroup=metric&key=${apiKey}&contentType=json`,
    {
      method: "GET",
    }
  )
    .then((response) => response.json())
    .then((data) => {

      if (loader) loader.style.display = "none";

      let today = data.currentConditions;

      if (unit === "c") {
        temp.innerText = today.temp;
      } else {
        temp.innerText = celciusToFahrenheit(today.temp);
      }

      currentLocation.innerText = data.resolvedAddress;
      condition.innerText = today.conditions;
      rain.innerText = "Perc - " + today.precip + "%";
      uvIndex.innerText = today.uvindex;
      measureUvIndex(today.uvindex);
      windSpeed.innerText = today.windspeed;
      humidity.innerText = today.humidity + "%";
      updateHumidityStatus(today.humidity);
      visibility.innerText = today.visibility;
      updateVisibiltyStatus(today.visibility);
      airQuality.innerText = today.winddir;
      updateAirQualityStatus(today.winddir);
      sunRise.innerText = convertTimeTo12HourFormat(today.sunrise);
      sunSet.innerText = convertTimeTo12HourFormat(today.sunset);
      mainIcon.src = getIcon(today.icon);
      changeBackground(today.icon);

      if (hourlyorWeek === "hourly") {
        updateForecast(data.days[0].hours, unit, "day");
      } else {
        updateForecast(data.days, unit, "week");
      }
    })
    .catch((err) => {

      if (loader) loader.style.display = "none";

      alert("City not found in our database");
    });
}


// function to convert celcius to fahrenheit
function celciusToFahrenheit(temp) {
  return ((temp * 9) / 5 + 32).toFixed(1);
}

function measureUvIndex(uvIndex) {
  if (uvIndex <= 2) uvText.innerText = "Low";
  else if (uvIndex <= 5) uvText.innerText = "Moderate";
  else if (uvIndex <= 7) uvText.innerText = "High";
  else if (uvIndex <= 10) uvText.innerText = "Very High";
  else uvText.innerText = "Extreme";
}

function updateHumidityStatus(humidity) {
  if (humidity <= 30) humidityStatus.innerText = "Low";
  else if (humidity <= 60) humidityStatus.innerText = "Moderate";
  else humidityStatus.innerText = "High";
}

function updateVisibiltyStatus(visibility) {

  if (visibility <= 0.03) visibilityStatus.innerText = "Dense Fog";
  else if (visibility <= 0.16) visibilityStatus.innerText = "Moderate Fog";
  else if (visibility <= 0.35) visibilityStatus.innerText = "Light Fog";
  else if (visibility <= 1.13) visibilityStatus.innerText = "Very Light Fog";
  else if (visibility <= 2.16) visibilityStatus.innerText = "Light Mist";
  else if (visibility <= 5.4) visibilityStatus.innerText = "Very Light Mist";
  else if (visibility <= 10.8) visibilityStatus.innerText = "Clear Air";
  else visibilityStatus.innerText = "Very Clear Air";
}

function updateAirQualityStatus(airquality) {

  if (airquality <= 50) airQualityStatus.innerText = "Good👌";
  else if (airquality <= 100) airQualityStatus.innerText = "Moderate😐";
  else if (airquality <= 150)
    airQualityStatus.innerText = "Unhealthy for Sensitive Groups😷";
  else if (airquality <= 200) airQualityStatus.innerText = "Unhealthy😷";
  else if (airquality <= 250) airQualityStatus.innerText = "Very Unhealthy😨";
  else airQualityStatus.innerText = "Hazardous😱";
}

function convertTimeTo12HourFormat(time) {
  let hour = time.split(":")[0];
  let minute = time.split(":")[1];

  let ampm = hour >= 12 ? "pm" : "am";

  hour = hour % 12;
  hour = hour ? hour : 12;

  hour = hour < 10 ? "0" + hour : hour;
  minute = minute < 10 ? "0" + minute : minute;

  return hour + ":" + minute + " " + ampm;
}


/* ---------- EXTRA PROFESSIONAL FEATURES ---------- */

// Enter key search support
search.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    searchForm.dispatchEvent(new Event("submit"));
  }
});

// prevent empty search
searchForm.addEventListener("submit", function (e) {
  if (search.value.trim() === "") {
    e.preventDefault();
  }
});

// auto refresh every 10 minutes
setInterval(function () {
  if (currentCity !== "") {
    getWeatherData(currentCity, currentUnit, hourlyorWeek);
  }
}, 600000);