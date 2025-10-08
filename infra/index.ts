import * as fs from "fs";
import * as path from "path";

// Configuration: Set to "DISABLED" before running 'npm run remove' to allow clean deletion
const ACTION_GROUP_STATE = "ENABLED"; // Changed to DISABLED to allow removal

// Create Lambda functions for action groups
const getWeatherFunction = new sst.aws.Function("GetWeatherFunction", {
  handler: "functions/get-weather.handler",
  runtime: "nodejs20.x",
  timeout: "30 seconds",
  memory: "512 MB",
});

const sendNotificationFunction = new sst.aws.Function("SendNotificationFunction", {
  handler: "functions/send-notification.handler",
  runtime: "nodejs20.x",
  timeout: "30 seconds",
  memory: "512 MB",
});

// Load OpenAPI schemas as inline payloads (no S3 needed)
const weatherSchemaContent = fs.readFileSync(
  path.join(process.cwd(), "schemas", "weather-schema.json"),
  "utf-8"
);

const notificationSchemaContent = fs.readFileSync(
  path.join(process.cwd(), "schemas", "notification-schema.json"),
  "utf-8"
);

// Create IAM role for Bedrock Agent (simplified to match AWS auto-generated role)
const agentRole = new aws.iam.Role("BedrockAgentRole", {
  assumeRolePolicy: JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Principal: {
          Service: "bedrock.amazonaws.com",
        },
        Action: "sts:AssumeRole",
      },
    ],
  }),
});

// Combined policy for Bedrock Agent (Bedrock models + Lambda invocation)
const agentPolicy = new aws.iam.RolePolicy("BedrockAgentPolicy", {
  role: agentRole.id,
  policy: JSON.stringify({
    Version: "2012-10-17",
    Statement: [
      {
        Effect: "Allow",
        Action: [
          "bedrock:InvokeModel",
          "bedrock:InvokeModelWithResponseStream",
          "bedrock:Retrieve",
          "bedrock:RetrieveAndGenerate",
          "bedrock:GetFoundationModel",
          "bedrock:ListFoundationModels",
          "bedrock:InvokeAgent",
        ],
        Resource: "*",
      },
      {
        Effect: "Allow",
        Action: [
          "lambda:InvokeFunction",
        ],
        Resource: "*",
      },
    ],
  }),
});

// No S3 policy needed - using inline schemas

// Grant Bedrock permission to invoke the Lambda functions
const getWeatherPermission = new aws.lambda.Permission("GetWeatherInvokePermission", {
  action: "lambda:InvokeFunction",
  function: getWeatherFunction.arn,
  principal: "bedrock.amazonaws.com",
  sourceArn: $interpolate`arn:aws:bedrock:us-west-2:${aws.getCallerIdentityOutput({}).accountId}:agent/*`,
});

const sendNotificationPermission = new aws.lambda.Permission("SendNotificationInvokePermission", {
  action: "lambda:InvokeFunction",
  function: sendNotificationFunction.arn,
  principal: "bedrock.amazonaws.com",
  sourceArn: $interpolate`arn:aws:bedrock:us-west-2:${aws.getCallerIdentityOutput({}).accountId}:agent/*`,
});

// Create Bedrock Agent
const bedrockAgent = new aws.bedrock.AgentAgent("MyBedrockAgent", {
  agentName: "my-assistant-agent",
  agentResourceRoleArn: agentRole.arn,
  foundationModel: "us.amazon.nova-pro-v1:0",
  instruction: `You are a helpful AI assistant with access to the following capabilities:
    1. Weather Information: Get current weather data for any location including temperature, condition, humidity, and wind speed.
    2. Send Notifications: Send notifications to recipients via email, SMS, or other channels with custom messages.
    Always be helpful, accurate, and provide clear information based on the available data.`,
  description: "An AI agent with multiple action groups for various tasks",
  idleSessionTtlInSeconds: 600,
  prepareAgent: true,
}, {
  dependsOn: [agentPolicy],
});

// Create Action Groups for each Lambda function

// Weather Action Group
const weatherActionGroup = new aws.bedrock.AgentAgentActionGroup("WeatherActionGroup", {
  agentId: bedrockAgent.agentId,
  agentVersion: "DRAFT",
  actionGroupName: "weatheractions",
  actionGroupState: ACTION_GROUP_STATE,
  actionGroupExecutor: {
    lambda: getWeatherFunction.arn,
  },
  apiSchema: {
    payload: weatherSchemaContent,
  },
  description: "Actions for retrieving weather information",
}, {
  dependsOn: [bedrockAgent, getWeatherPermission],
});

// Notification Action Group
const notificationActionGroup = new aws.bedrock.AgentAgentActionGroup("NotificationActionGroup", {
  agentId: bedrockAgent.agentId,
  agentVersion: "DRAFT",
  actionGroupName: "notificationactions",
  actionGroupState: ACTION_GROUP_STATE,
  actionGroupExecutor: {
    lambda: sendNotificationFunction.arn,
  },
  apiSchema: {
    payload: notificationSchemaContent,
  },
  description: "Actions for sending notifications",
}, {
  dependsOn: [bedrockAgent, sendNotificationPermission, weatherActionGroup],
});


// Create an agent alias for the DRAFT version
const agentAlias = new aws.bedrock.AgentAgentAlias("AgentAlias", {
  agentId: bedrockAgent.agentId,
  agentAliasName: "production",
  description: "Production alias for the Bedrock Agent",
}, {
  dependsOn: [
    weatherActionGroup,
    notificationActionGroup,
  ],
});

// Export outputs
export const outputs = {
  agentId: bedrockAgent.agentId,
  agentArn: bedrockAgent.agentArn,
  agentAliasId: agentAlias.agentAliasId,
  agentAliasArn: agentAlias.agentAliasArn,
  getWeatherFunctionArn: getWeatherFunction.arn,
  sendNotificationFunctionArn: sendNotificationFunction.arn,
};

