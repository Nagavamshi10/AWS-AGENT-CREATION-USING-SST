# Agent Test Questions

This document contains example questions you can ask the Bedrock agent to test and invoke each Lambda function.

---

## 🌤️ Weather Actions (get-weather.ts)

These questions will invoke the **Weather Lambda function** to get weather information for various locations.

### Basic Weather Queries
- "What's the weather in London?"
- "Can you get me the weather for New York?"
- "Tell me the weather in Tokyo"
- "What's the current weather in Paris?"
- "Get weather for San Francisco"

### Detailed Weather Queries
- "What's the temperature in Berlin?"
- "Is it raining in Seattle?"
- "How's the weather looking in Sydney?"
- "What are the weather conditions in Mumbai?"
- "Check the weather in Dubai for me"

### Multiple Locations
- "What's the weather in Boston?"
- "Then check the weather in Miami"
- "Compare that with the weather in Chicago"

---

## 📧 Notification Actions (send-notification.ts)

These questions will invoke the **Send Notification Lambda function** to send notifications to recipients.

### Basic Notification Queries
- "Send a notification to john@example.com with the message 'Meeting at 3pm'"
- "Notify sarah@example.com about the project update"
- "Send an email to admin@company.com saying 'Server maintenance scheduled'"

### SMS Notifications
- "Send an SMS to +1234567890 with message 'Your order has been shipped'"
- "Send a text message to +9876543210 saying 'Your appointment is confirmed'"

### Notifications with Types
- "Send an email notification to team@example.com with message 'Weekly report is ready'"
- "Send a push notification to user@example.com saying 'You have a new message'"
- "Send an SMS notification to +1234567890 with text 'Your code is 123456'"

### Custom Messages
- "Notify alice@example.com that the meeting has been rescheduled to tomorrow"
- "Send a notification to bob@example.com about the new feature release"
- "Alert support@company.com that there's a critical issue"

---

## 🔍 Search Actions (search-database.ts)

These questions will invoke the **Search Database Lambda function** to search for records.

### Basic Search Queries
- "Search for 'user data' in the database"
- "Find records about 'project alpha'"
- "Look up 'customer information'"
- "Search the database for 'sales reports'"

### Search with Categories
- "Search for 'products' in the 'electronics' category"
- "Find 'documents' in the 'legal' category"
- "Look up 'employees' in the 'engineering' category"

### Search with Limits
- "Search for 'orders' and show me the top 5 results"
- "Find 'customers' and limit the results to 3"
- "Search for 'invoices' and give me only 2 results"

### Advanced Search Queries
- "Search for 'quarterly reports' in the 'finance' category with a limit of 5"
- "Find all records about 'inventory' in the 'warehouse' category"
- "Look up 'user feedback' and show me the top 10 matches"

---

## 🔄 Data Processing Actions (process-data.ts)

These questions will invoke the **Process Data Lambda function** to perform operations on data.

### Transform Operations
- "Transform the data 'hello world' using the transform operation"
- "Process 'test data' with a transform operation"
- "Convert 'sample text' using the transform function"

### Validate Operations
- "Validate the data 'user input data'"
- "Check if 'customer record' is valid"
- "Process 'form submission' with a validate operation"

### Analyze Operations
- "Analyze the data 'large dataset'"
- "Get analysis for 'user metrics'"
- "Process 'performance data' with an analyze operation"

### Detailed Processing Queries
- "I need to transform this text: 'make this uppercase'"
- "Can you validate this data: '{"name": "John", "email": "john@example.com"}'"
- "Please analyze this data: 'complex business metrics'"
- "Process the following data with a transform operation: 'convert me'"

---

## 🔗 Combined Actions (Multi-Step Queries)

These questions will test the agent's ability to perform multiple actions in sequence.

### Weather + Notification
- "What's the weather in London? Then send a notification to weather@example.com with the result"
- "Check the weather in New York and notify admin@company.com about it"

### Search + Notification
- "Search for 'urgent items' in the database and notify manager@company.com with the results"
- "Find records about 'project deadline' and send a notification to team@example.com"

### Process + Notification
- "Transform the data 'important message' and send it as a notification to recipient@example.com"
- "Validate 'user data' and notify admin@company.com about the validation status"

### Complex Multi-Step
- "What's the weather in Tokyo? Then transform that data, and send a notification to weather-team@example.com"
- "Search for 'customer complaints' in the database, analyze the data, and notify support@company.com"

---

## 📝 Tips for Testing

### Current Status
- ✅ **Weather Actions**: ENABLED (ready to test)
- ✅ **Notification Actions**: ENABLED (ready to test)
- ⚠️ **Search Actions**: DISABLED (enable in `infra/index.ts` to test)
- ⚠️ **Data Actions**: DISABLED (enable in `infra/index.ts` to test)

### Enabling Disabled Actions
To enable Search and Data Processing actions:
1. Open `infra/index.ts`
2. Find the action group (e.g., `searchActionGroup` or `processActionGroup`)
3. Change `actionGroupState: "DISABLED"` to `actionGroupState: "ENABLED"`
4. Run `npm run deploy` to update the agent

### Testing Best Practices
1. **Start Simple**: Begin with basic single-action queries
2. **Be Specific**: Provide clear parameters (location, recipient, query, etc.)
3. **Check Logs**: Review CloudWatch logs to see Lambda execution details
4. **Test Variations**: Try different phrasings of the same question
5. **Error Handling**: Try queries with missing or invalid parameters to test error responses

### Example Test Flow
```
1. Ask: "What's the weather in London?"
   Expected: Weather data with temperature, condition, humidity, wind speed

2. Ask: "Send a notification to test@example.com with message 'Weather update'"
   Expected: Notification confirmation with notification ID and status

3. Ask: "Search for 'test data' in the database"
   Expected: Search results (if enabled)

4. Ask: "Transform the data 'hello' using transform operation"
   Expected: Processed data result (if enabled)
```

---

## 🐛 Troubleshooting

### If a Lambda isn't responding:
1. Check that the action group is ENABLED in `infra/index.ts`
2. Verify the Lambda function is deployed: `aws lambda list-functions --region us-west-2`
3. Check CloudWatch logs for errors
4. Ensure parameters are provided correctly
5. Verify the agent has been prepared after deployment

### Common Issues:
- **"I don't have access to that capability"**: Action group is DISABLED
- **"Location is required"**: Parameter not extracted properly - check event structure
- **"APIPath doesn't match"**: Response format issue - verify Lambda returns correct structure
- **No response**: Check Lambda timeout and permissions

---

## 📊 Monitoring Your Tests

### View Lambda Logs
```bash
# Weather Lambda
aws logs tail /aws/lambda/GetWeatherFunction --follow --region us-west-2

# Notification Lambda
aws logs tail /aws/lambda/SendNotificationFunction --follow --region us-west-2

# Search Lambda
aws logs tail /aws/lambda/SearchDatabaseFunction --follow --region us-west-2

# Process Lambda
aws logs tail /aws/lambda/ProcessDataFunction --follow --region us-west-2
```

### Check Agent Status
```bash
# Get agent details
aws bedrock-agent get-agent --agent-id YOUR_AGENT_ID --region us-west-2

# List action groups
aws bedrock-agent list-agent-action-groups --agent-id YOUR_AGENT_ID --agent-version DRAFT --region us-west-2
```

---

## 🚀 Quick Test Script

Save this as `test-questions.txt` and use it for systematic testing:

```
1. What's the weather in London?
2. Send a notification to test@example.com with message "Test notification"
3. Search for "test data" in the database
4. Transform the data "hello world" using transform operation
5. What's the weather in Paris?
6. Notify admin@example.com about the weather update
7. Search for "customers" in the "sales" category
8. Validate the data "user input"
9. Analyze the data "metrics and statistics"
10. What's the weather in Tokyo? Then notify team@example.com about it
```

---

## 📚 Related Documentation

- **Lambda Functions**: See individual function files in `/functions` directory
- **API Schemas**: See schema definitions in `/schemas` directory
- **Infrastructure**: See `infra/index.ts` for agent and action group configuration
- **Architecture**: See `ARCHITECTURE.md` for system overview
- **Setup Guide**: See `SETUP.md` for deployment instructions

---

**Happy Testing! 🎉**

