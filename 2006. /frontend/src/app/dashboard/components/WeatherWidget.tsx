'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { CloudIcon, InformationCircleIcon } from '@heroicons/react/24/solid';
import { auth, db } from '@/firebaseClient';
import { collection, getDocs, query, orderBy, limit, doc, getDoc } from 'firebase/firestore';

interface WeatherWidgetProps {
  selectedHomeId?: string;
}

export default function WeatherWidget({ selectedHomeId }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<any>(null);
  const [location, setLocation] = useState('Singapore');
  const [showTips, setShowTips] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUserLocation() {
      try {
        const user = auth.currentUser;
        if (!user) {
          await fetchWeather('Singapore');
          return;
        }

        let userLocation = 'Singapore';

        if (selectedHomeId) {
          const homeDocRef = doc(db, "users", user.uid, "homes", selectedHomeId);
          const homeSnapshot = await getDoc(homeDocRef);

          if (homeSnapshot.exists()) {
            const homeData = homeSnapshot.data();
            userLocation = homeData.planningArea || homeData.region || 'Singapore';
          }
        } else {
          const homesCollectionRef = collection(db, "users", user.uid, "homes");
          const homesQuery = query(homesCollectionRef, orderBy("createdAt", "desc"), limit(1));
          const homesSnapshot = await getDocs(homesQuery);

          if (!homesSnapshot.empty) {
            const homeData = homesSnapshot.docs[0].data();
            userLocation = homeData.planningArea || homeData.region || 'Singapore';
          }
        }

        setLocation(userLocation);
        await fetchWeather(userLocation);
      } catch (error) {
        setError("Failed to fetch your location data");
        await fetchWeather('Singapore');
      }
    }

    async function fetchWeather(loc: string) {
      try {
        setLoading(true);
        const cleanLocation = loc.replace(/\s+Region$/, '');
        const weatherQuery = `${cleanLocation}${cleanLocation.toLowerCase() === 'singapore' ? '' : ',singapore'}`;

        const response = await axios.get(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(weatherQuery)}&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY || '1ee0657fd712fcef913849c912b9a64a'}&units=metric`
        );

        setWeather(response.data);
        setLoading(false);
      } catch (error) {
        if (loc !== 'Singapore') {
          try {
            const fallback = await axios.get(
              `https://api.openweathermap.org/data/2.5/weather?q=Singapore&appid=${process.env.NEXT_PUBLIC_WEATHER_API_KEY || '1ee0657fd712fcef913849c912b9a64a'}&units=metric`
            );
            setWeather(fallback.data);
            setError(`Could not find weather for ${loc}. Showing Singapore instead.`);
            setLoading(false);
            return;
          } catch (_) {}
        }
        setError("Could not load weather data.");
        setLoading(false);
      }
    }

    fetchUserLocation();
  }, [selectedHomeId]);

  if (loading) {
    return (
      <div className="bg-[#E1F5FE] border border-gray-400 rounded-lg p-6 text-black text-center">
        <div className="animate-pulse">
          <div className="h-4 bg-blue-200 rounded w-3/4 mx-auto mb-4"></div>
          <div className="h-8 bg-blue-200 rounded w-1/2 mx-auto mb-4"></div>
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-blue-200 rounded-full"></div>
          </div>
          <div className="h-4 bg-blue-200 rounded w-1/2 mx-auto mt-4"></div>
        </div>
        <p className="mt-4">Loading weather for {location}...</p>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="bg-[#E1F5FE] border border-gray-400 rounded-lg p-6 text-black text-center">
        No weather data available
      </div>
    );
  }

  // ✅ Destructure safely after loading check
  const { temp, feels_like, humidity, temp_min, temp_max } = weather.main;
  const { speed: windSpeed } = weather.wind;
  const { main: condition, icon } = weather.weather[0];
  const sunrise = new Date(weather.sys.sunrise * 1000).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' });
  const sunset = new Date(weather.sys.sunset * 1000).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' });

  const tips: string[] = [];

  if (temp < 25) {
    tips.push("🧥 It's cool today — consider turning off the aircon and opening windows.");
  } else if (temp >= 25 && temp < 28) {
    tips.push("🌡️ Try setting your aircon to 25-26°C for optimal efficiency.");
  } else {
    tips.push("☀️ It's warm — set your aircon to 25-26°C for best efficiency.");
  }

  switch (condition.toLowerCase()) {
    case "rain":
      tips.push("🌧 Rainy weather is good for your electricity bill — no need for AC!");
      break;
    case "clouds":
      tips.push("⛅ Overcast skies — great time to air out your home without the heat.");
      break;
    case "clear":
      tips.push("🌞 Sunny weather — consider using solar-powered devices.");
      break;
    case "thunderstorm":
      tips.push("⚡ Thunderstorm alert — unplug sensitive electronics.");
      break;
    default:
      tips.push("🌍 Adjust usage based on current conditions.");
  }

  return (
    <div className="relative bg-[#E1F5FE] border border-gray-400 rounded-lg p-6 text-black w-full h-full hover:shadow-lg hover:scale-[1.01] transition-transform duration-200 ease-in-out">
      {error && (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-2 mb-4 text-sm rounded">
          <p>{error}</p>
        </div>
      )}

      {/* Tips */}
      <div className="absolute top-3 right-3">
        <button onClick={() => setShowTips(!showTips)} className="text-gray-600 hover:text-black">
          <InformationCircleIcon className="w-6 h-6" />
        </button>
        {showTips && (
          <div className="absolute top-8 right-0 w-80 bg-[#fffbea] p-4 border border-gray-300 rounded shadow-lg z-10">
            <h4 className="font-bold text-base text-yellow-800 mb-2">🌟 Smart Energy Tips</h4>
            <div className="space-y-2">
              {tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2 bg-[#fff5d1] p-2 rounded-md text-sm shadow">
                  <span className="text-lg">💡</span>
                  <span>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Date & Icon */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="font-semibold text-xl">
            {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
          </p>
          <p className="text-md">
            {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
          </p>
          <p className="text-sm text-gray-700 mt-1">Location: {weather.name || location}</p>
        </div>
        <div className="bg-white rounded-full p-2 shadow-lg">
          <img
            src={`https://openweathermap.org/img/wn/${icon}@4x.png`}
            alt={condition}
            className="w-28 h-28 drop-shadow-lg brightness-110"
          />
        </div>
      </div>

      {/* Temperature */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <p className="text-5xl font-extrabold">{Math.round(temp)}°C</p>
          <p className="text-md">High: {Math.round(temp_max)}° Low: {Math.round(temp_min)}°</p>
        </div>
        <div className="flex flex-col items-end">
          <p className="text-2xl font-bold">{condition}</p>
          <p className="text-sm text-gray-700">Feels like {Math.round(feels_like)}°C</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 text-base">
        <div className="flex flex-col items-center justify-center bg-white px-4 py-3 rounded shadow text-center">
          <span className="font-semibold">Humidity:</span>
          <div className="flex items-center gap-1">
            <CloudIcon className="w-5 h-5 text-blue-400" />
            {humidity}%
          </div>
        </div>
        <div className="flex flex-col items-center justify-center bg-white px-4 py-3 rounded shadow text-center">
          <span className="font-semibold">Wind:</span>
          <span>{windSpeed} m/s</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-white px-4 py-3 rounded shadow text-center">
          <span className="font-semibold">Sunrise:</span>
          <span>{sunrise}</span>
        </div>
        <div className="flex flex-col items-center justify-center bg-white px-4 py-3 rounded shadow text-center">
          <span className="font-semibold">Sunset:</span>
          <span>{sunset}</span>
        </div>
      </div>
    </div>
  );
}
