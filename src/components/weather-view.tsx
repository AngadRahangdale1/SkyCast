import { useState } from 'react';
import { 
  ActivityIndicator, 
  Pressable, 
  SafeAreaView, 
  StyleSheet, 
  Text, 
  TextInput, 
  View, 
  Keyboard 
} from 'react-native';

type WeatherInfo = {
  city: string;
  country: string;
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
};

// Helper function to map WMO weather codes to emojis
const getWeatherEmoji = (code: number) => {
  if (code === 0) return '☀️'; // Clear sky
  if (code >= 1 && code <= 3) return '⛅'; // Partly cloudy
  if (code >= 45 && code <= 48) return '🌫️'; // Fog
  if (code >= 51 && code <= 67) return '🌧️'; // Rain/Drizzle
  if (code >= 71 && code <= 77) return '❄️'; // Snow
  if (code >= 95 && code <= 99) return '⛈️'; // Thunderstorm
  return '🌡️'; // Default fallback
};

export default function WeatherView() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function searchWeather() {
    const trimmedCity = city.trim();
    if (!trimmedCity) return;

    Keyboard.dismiss();
    setLoading(true);
    setError(null);
    setWeather(null);

    try {
      const response = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmedCity)}&count=1`
      );
      const geoData = await response.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError('City not found. Try another search.');
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`
      );
      const weatherData = await weatherResponse.json();

      setWeather({
        city: name,
        country,
        temperature: weatherData.current.temperature_2m,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: weatherData.current.wind_speed_10m,
        weatherCode: weatherData.current.weather_code,
      });
      
    } catch (err) {
      setError('Error fetching weather data. Check your connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>Weather</Text>

        <View style={styles.searchContainer}>
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="Search for a city..."
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            onSubmitEditing={searchWeather}
            returnKeyType="search"
          />
          <Pressable 
            onPress={searchWeather} 
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed
            ]}
          >
            <Text style={styles.buttonText}>Search</Text>
          </Pressable>
        </View>

        {loading && (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text style={styles.loadingText}>Fetching forecast...</Text>
          </View>
        )}

        {error && (
          <View style={styles.centerState}>
            <Text style={styles.errorEmoji}>😕</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {weather && !loading && (
          <View style={styles.weatherCard}>
            <Text style={styles.cityName}>
              {weather.city}, <Text style={styles.countryName}>{weather.country}</Text>
            </Text>
            
            <Text style={styles.weatherEmoji}>
              {getWeatherEmoji(weather.weatherCode)}
            </Text>
            
            <Text style={styles.temperature}>
              {Math.round(weather.temperature)}°
            </Text>

            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Humidity</Text>
                <Text style={styles.detailValue}>{weather.humidity}%</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Wind</Text>
                <Text style={styles.detailValue}>{weather.windSpeed} km/h</Text>
              </View>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6', // Soft modern gray background
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  heading: {
    fontSize: 34,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 24,
    letterSpacing: 0.5,
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 6,
    marginBottom: 32,
    // Modern shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    // Modern elevation for Android
    elevation: 4,
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '500',
  },
  button: {
    backgroundColor: '#3B82F6',
    borderRadius: 12,
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  centerState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 40,
  },
  loadingText: {
    marginTop: 16,
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '500',
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  weatherCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    // Heavy, soft shadow for that "floating" premium feel
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 8,
  },
  cityName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  countryName: {
    color: '#6B7280',
    fontWeight: '500',
  },
  weatherEmoji: {
    fontSize: 88,
    marginVertical: 16,
    // Slightly lift the emoji for a 3D effect
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  temperature: {
    fontSize: 72,
    fontWeight: '800',
    color: '#111827',
    includeFontPadding: false,
    letterSpacing: -2,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    height: 40,
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 6,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 18,
    color: '#1F2937',
    fontWeight: '700',
  },
});