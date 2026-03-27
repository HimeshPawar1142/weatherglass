import { WEATHER_API_KEY, WEATHER_BASE_URL } from "./weatherConfig";

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  pressure: number;
  description: string;
  conditionCode: number;
  icon: string;
  cityName: string;
  country: string;
}

export interface DayForecast {
  dt: number;
  tempMax: number;
  tempMin: number;
  description: string;
  conditionCode: number;
  icon: string;
}

export interface WeatherData {
  current: CurrentWeather;
  daily: DayForecast[];
}

export async function getCoordinates(
  city: string,
): Promise<{ lat: number; lon: number; name: string; country: string }> {
  const url = `${WEATHER_BASE_URL}/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${WEATHER_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("API_ERROR");
  const data = await res.json();
  if (!data || data.length === 0) throw new Error("CITY_NOT_FOUND");
  return {
    lat: data[0].lat,
    lon: data[0].lon,
    name: data[0].name,
    country: data[0].country,
  };
}

export async function getWeather(
  lat: number,
  lon: number,
  cityName: string,
  country: string,
): Promise<WeatherData> {
  const url = `${WEATHER_BASE_URL}/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,hourly,alerts&units=metric&appid=${WEATHER_API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("API_ERROR");
  const data = await res.json();

  const current: CurrentWeather = {
    temp: Math.round(data.current.temp),
    feelsLike: Math.round(data.current.feels_like),
    humidity: data.current.humidity,
    windSpeed: Math.round(data.current.wind_speed * 3.6 * 10) / 10,
    pressure: data.current.pressure,
    description: capitalize(data.current.weather[0].description),
    conditionCode: data.current.weather[0].id,
    icon: data.current.weather[0].icon,
    cityName,
    country,
  };

  const daily: DayForecast[] = (data.daily as any[])
    .slice(0, 7)
    .map((d: any) => ({
      dt: d.dt,
      tempMax: Math.round(d.temp.max),
      tempMin: Math.round(d.temp.min),
      description: capitalize(d.weather[0].description),
      conditionCode: d.weather[0].id,
      icon: d.weather[0].icon,
    }));

  return { current, daily };
}

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function getWeatherBackground(conditionCode: number): string {
  if (conditionCode >= 200 && conditionCode <= 299) return "bg-storm";
  if (conditionCode >= 300 && conditionCode <= 399) return "bg-drizzle";
  if (conditionCode >= 500 && conditionCode <= 599) return "bg-rain";
  if (conditionCode >= 600 && conditionCode <= 699) return "bg-snow";
  if (conditionCode >= 700 && conditionCode <= 799) return "bg-fog";
  if (conditionCode === 800) return "bg-sunny";
  if (conditionCode >= 801 && conditionCode <= 804) return "bg-cloudy";
  return "bg-sunny";
}

export function getWeatherEmoji(conditionCode: number): string {
  if (conditionCode >= 200 && conditionCode <= 299) return "⛈️";
  if (conditionCode >= 300 && conditionCode <= 399) return "🌦️";
  if (conditionCode >= 500 && conditionCode <= 599) return "🌧️";
  if (conditionCode >= 600 && conditionCode <= 699) return "❄️";
  if (conditionCode >= 700 && conditionCode <= 799) return "🌫️";
  if (conditionCode === 800) return "☀️";
  if (conditionCode === 801) return "🌤️";
  if (conditionCode === 802) return "⛅";
  if (conditionCode >= 803 && conditionCode <= 804) return "☁️";
  return "🌡️";
}

export function getDayLabel(dt: number, isToday: boolean): string {
  if (isToday) return "Today";
  return new Date(dt * 1000)
    .toLocaleDateString("en-US", { weekday: "short" })
    .toUpperCase();
}
