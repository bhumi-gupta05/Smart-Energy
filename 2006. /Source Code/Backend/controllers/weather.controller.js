// controllers/weather.controller.js
import axios from 'axios';
import { ENERGY_SAVING_TIPS } from '../utils/constants.js';

// API key should be in environment variables
const API_KEY = process.env.WEATHER_API_KEY || '1ee0657fd712fcef913849c912b9a64a';
const COUNTRY = 'singapore';

// Energy saving advice based on temperature
const getEnergyAdvice = (temp) => {
  const coldAdvice = [
    'It is quite cool today! Consider turning off the aircon and opening windows.',
    'You may not need a fan or aircon. Enjoy the natural cool air!',
  ];

  const moderateAdvice = [
    'The temperature is moderate. A fan should be enough to keep you comfortable.',
    'Try using a fan instead of aircon to save energy.',
    'Keep the aircon at 25-26°C if needed, but a fan is a better option.',
  ];

  const hotAdvice = [
    'It is hot today! If using aircon, set it to 25-26°C for efficiency.',
    'Close curtains to block out heat and reduce cooling needs.',
    'Consider using a fan along with the aircon to save energy.',
  ];

  if (temp < 25) {
    return coldAdvice;
  } else if (temp < 28) {
    return moderateAdvice;
  } else {
    return hotAdvice;
  }
};

// Get weather data for a specific region
export const getWeatherData = async (req, res) => {
  try {
    // Extract region from query parameters
    const { region } = req.query;

    if (!region) {
      return res.status(400).json({
        success: false,
        message: "Region parameter is required"
      });
    }

    const query = `${region},${COUNTRY}`;
    const weatherResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${query}&appid=${API_KEY}&units=metric`
    );

    const weatherData = weatherResponse.data;
    const adviceList = getEnergyAdvice(weatherData.main.temp);

    // Return weather data with energy advice as JSON
    res.json({
      success: true,
      data: {
        location: weatherData.name,
        coordinates: weatherData.coord,
        weather: {
          condition: weatherData.weather[0].main,
          description: weatherData.weather[0].description,
          icon: weatherData.weather[0].icon,
        },
        temperature: {
          current: weatherData.main.temp,
          feelsLike: weatherData.main.feels_like,
          min: weatherData.main.temp_min,
          max: weatherData.main.temp_max,
        },
        humidity: weatherData.main.humidity,
        wind: {
          speed: weatherData.wind.speed,
          direction: weatherData.wind.deg,
        },
        clouds: weatherData.clouds.all,
        visibility: weatherData.visibility,
        sunrise: weatherData.sys.sunrise,
        sunset: weatherData.sys.sunset,
        timestamp: weatherData.dt,
        timezone: weatherData.timezone,
        energyAdvice: adviceList
      }
    });
  } catch (error) {
    console.error('Weather API error:', error);

    // Return error as JSON
    res.status(500).json({
      success: false,
      message: "Failed to fetch weather data",
      error: error.message
    });
  }
};

// Export controller functions
export const WeatherController = {
  getWeatherData
};