export const handler = async (event: any) => {
  console.log("=== Get Weather Lambda Started ===");
  console.log("Received event:", JSON.stringify(event, null, 2));

  try {
    // Extract parameters from Bedrock agent event structure
    const properties = event.requestBody?.content?.["application/json"]?.properties || [];
    console.log("Properties array:", JSON.stringify(properties, null, 2));
    
    const locationParam = properties.find((p: any) => p.name === "location");
    const location = locationParam?.value;
    console.log("Extracted location parameter:", location);

    if (!location) {
      console.log("ERROR: Location parameter is missing");
      const errorResponse = {
        messageVersion: "1.0",
        response: {
          actionGroup: "weatheractions",
          apiPath: "/getWeather",
          httpMethod: "POST",
          httpStatusCode: 400,
          responseBody: {
            "application/json": {
              body: JSON.stringify({
                error: "Location is required to get weather information.",
              }),
            },
          },
        },
      };
      console.log("Returning error response:", JSON.stringify(errorResponse, null, 2));
      return errorResponse;
    }

    console.log(`Getting weather for location: ${location}`);

    // Simulate weather data retrieval
    const weatherData = {
      location,
      temperature: Math.floor(Math.random() * 30) + 10, // 10-40°C
      condition: ["Sunny", "Cloudy", "Rainy", "Partly Cloudy"][
        Math.floor(Math.random() * 4)
      ],
      humidity: Math.floor(Math.random() * 50) + 30, // 30-80%
      windSpeed: Math.floor(Math.random() * 20) + 5, // 5-25 km/h
      timestamp: new Date().toISOString(),
    };

    console.log("Weather data retrieved:", JSON.stringify(weatherData, null, 2));

    // Return Bedrock agent response format
    const successResponse = {
      messageVersion: "1.0",
      response: {
        actionGroup: "weatheractions",
        apiPath: "/getWeather",
        httpMethod: "POST",
        httpStatusCode: 200,
        responseBody: {
          "application/json": {
            body: JSON.stringify({
              location: weatherData.location,
              temperature: weatherData.temperature,
              condition: weatherData.condition,
              humidity: weatherData.humidity,
              windSpeed: weatherData.windSpeed,
              timestamp: weatherData.timestamp,
            }),
          },
        },
      },
    };
    
    console.log("Returning success response:", JSON.stringify(successResponse, null, 2));
    console.log("=== Get Weather Lambda Completed Successfully ===");
    return successResponse;
  } catch (error) {
    console.error("=== EXCEPTION OCCURRED ===");
    console.error("Error in get-weather:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : "No stack trace");

    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error message:", errorMessage);

    const errorResponse = {
      messageVersion: "1.0",
      response: {
        actionGroup: "weatheractions",
        apiPath: "/getWeather",
        httpMethod: "POST",
        httpStatusCode: 500,
        responseBody: {
          "application/json": {
            body: JSON.stringify({
              error: `Failed to get weather: ${errorMessage}`,
            }),
          },
        },
      },
    };
    
    console.error("Returning error response:", JSON.stringify(errorResponse, null, 2));
    console.error("=== Get Weather Lambda Failed ===");
    return errorResponse;
  }
};

