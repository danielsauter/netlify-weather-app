// Netlify Serverless Function
// This function keeps your API key secure on the server
// API key is never exposed to the browser!

exports.handler = async (event) => {
  // CORS headers - allow requests from any domain
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS requests (required for CORS)
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: ''
    };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed. Use POST.' })
    };
  }

  try {
    // Parse request body
    const { city } = JSON.parse(event.body);

    // Validate input
    if (!city || typeof city !== 'string') {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'City parameter is required' })
      };
    }

    // Get API key from Netlify environment variable
    // This is set in Netlify dashboard: Site settings → Environment variables
    const WEATHER_API_KEY = process.env.WEATHER_API_KEY;

    if (!WEATHER_API_KEY) {
      console.error('WEATHER_API_KEY environment variable is not set');
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Server configuration error' })
      };
    }

    // Make request to OpenWeather API
    // The API key stays on the server - never sent to browser!
    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`;
    
    const response = await fetch(apiUrl);

    if (!response.ok) {
      if (response.status === 404) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: 'City not found' })
        };
      }
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    // Return weather data to frontend
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data)
    };

  } catch (error) {
    console.error('Function error:', error);
    
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        error: 'Failed to fetch weather data',
        message: error.message 
      })
    };
  }
};
