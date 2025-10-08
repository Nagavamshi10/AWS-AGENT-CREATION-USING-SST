export const handler = async (event: any) => {
  console.log("=== Send Notification Lambda Started ===");
  console.log("Received event:", JSON.stringify(event, null, 2));

  try {
    // Extract parameters from Bedrock agent event structure
    const properties = event.requestBody?.content?.["application/json"]?.properties || [];
    console.log("Properties array:", JSON.stringify(properties, null, 2));
    
    const recipientParam = properties.find((p: any) => p.name === "recipient");
    const messageParam = properties.find((p: any) => p.name === "message");
    const typeParam = properties.find((p: any) => p.name === "type");
    
    const recipient = recipientParam?.value;
    const message = messageParam?.value;
    const type = typeParam?.value || "email";
    
    console.log("Extracted parameters - recipient:", recipient, "message:", message, "type:", type);

    if (!recipient || !message) {
      console.log("ERROR: Recipient or message parameter is missing");
      const errorResponse = {
        messageVersion: "1.0",
        response: {
          actionGroup: "notificationactions",
          apiPath: "/sendNotification",
          httpMethod: "POST",
          httpStatusCode: 400,
          responseBody: {
            "application/json": {
              body: JSON.stringify({
                error: "Recipient and message are required",
              }),
            },
          },
        },
      };
      console.log("Returning error response:", JSON.stringify(errorResponse, null, 2));
      return errorResponse;
    }

    console.log(`Sending ${type} notification to: ${recipient}`);

    // Simulate sending notification
    const notificationResult = {
      notificationId: `notif-${Date.now()}`,
      recipient,
      message,
      type,
      status: "sent",
      sentAt: new Date().toISOString(),
    };

    console.log("Notification sent:", JSON.stringify(notificationResult, null, 2));

    // Return Bedrock agent response format
    const successResponse = {
      messageVersion: "1.0",
      response: {
        actionGroup: "notificationactions",
        apiPath: "/sendNotification",
        httpMethod: "POST",
        httpStatusCode: 200,
        responseBody: {
          "application/json": {
            body: JSON.stringify(notificationResult),
          },
        },
      },
    };
    
    console.log("Returning success response:", JSON.stringify(successResponse, null, 2));
    console.log("=== Send Notification Lambda Completed Successfully ===");
    return successResponse;
  } catch (error) {
    console.error("=== EXCEPTION OCCURRED ===");
    console.error("Error in send-notification:", error);
    console.error("Error stack:", error instanceof Error ? error.stack : "No stack trace");

    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("Error message:", errorMessage);

    const errorResponse = {
      messageVersion: "1.0",
      response: {
        actionGroup: "notificationactions",
        apiPath: "/sendNotification",
        httpMethod: "POST",
        httpStatusCode: 500,
        responseBody: {
          "application/json": {
            body: JSON.stringify({
              error: `Failed to send notification: ${errorMessage}`,
            }),
          },
        },
      },
    };
    
    console.error("Returning error response:", JSON.stringify(errorResponse, null, 2));
    console.error("=== Send Notification Lambda Failed ===");
    return errorResponse;
  }
};
