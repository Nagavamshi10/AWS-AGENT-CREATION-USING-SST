# SST v3 Bedrock Agent Project

This project demonstrates how to create an AWS Bedrock Agent with Lambda-based action groups using SST v3. 

## Architecture

The project provides a framework for:
- **AWS Bedrock Agent**: An AI agent powered by Amazon Nova Pro
- **Lambda Functions**: Backend actions that the agent can invoke
- **Action Groups**: Links Lambda functions to the Bedrock Agent
- **OpenAPI Schemas**: Defines the API contract for each action group
- **Infrastructure as Code**: Complete SST v3 setup for easy deployment

## Prerequisites

1. **Node.js**: Version 18.x or later
2. **AWS CLI**: Configured with appropriate credentials
3. **AWS Account**: With access to:
   - AWS Bedrock (with Nova model access)
   - Lambda
   - IAM
4. **SST v3**: Will be installed via npm

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure AWS Credentials

Ensure your AWS credentials are configured:

```bash
aws configure
```

You need:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., us-west-2)
- Output format (json)

### 3. Enable Bedrock Model Access

Before deploying, ensure you have access to Amazon Nova models in AWS Bedrock:

1. Go to AWS Console → Bedrock → Model access
2. Request access to "Amazon Nova Pro" model
3. Wait for approval (usually instant for standard accounts)

### 4. Deploy the Stack

For development:
```bash
npm run dev
```

For production deployment:
```bash
npm run deploy
```

To remove the stack:
```bash
# Step 1: Disable action groups
# Set ACTION_GROUP_STATE = "DISABLED" in infra/index.ts
npm run deploy

# Step 2: Remove resources
npm run remove
```

## Project Structure

```
├── functions/              # Lambda function handlers
│   └── *.ts               # Your Lambda implementations
├── infra/                  # Infrastructure as code
│   └── index.ts           # SST stack definition
├── schemas/                # OpenAPI schemas for action groups
│   └── *.json             # API specifications
├── sst.config.ts          # SST configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript configuration
```

## Current Implementation

The project includes sample Lambda functions for testing and demonstration purposes. These are **placeholder implementations** that should be replaced with your actual business logic:

- Sample functions demonstrate the Bedrock agent integration pattern
- Each function shows proper event handling and response formatting
- Functions include comprehensive logging for debugging
- All functions follow the Bedrock agent response structure

**Note**: Replace these test functions with your production Lambda implementations.

## Using the Bedrock Agent

After deployment, you can interact with your Bedrock Agent through:

1. **AWS Console**: Bedrock → Agents → Test in console
2. **AWS SDK**: Use the Bedrock Agent Runtime API
3. **AWS CLI**: Invoke the agent using CLI commands
4. **Custom Application**: Integrate using AWS SDK

### Example Agent Invocation (AWS CLI)

```bash

aws bedrock-agent-runtime invoke-agent --agent-id <AGENT_ID> --agent-alias-id <ALIAS_ID> --session-id test-session-1 --input-text "Your prompt here" --region us-west-2

```

### Example Agent Invocation (Node.js SDK)

```typescript
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from "@aws-sdk/client-bedrock-agent-runtime";

const client = new BedrockAgentRuntimeClient({ region: "us-west-2" });

const response = await client.send(new InvokeAgentCommand({
  agentId: "YOUR_AGENT_ID",
  agentAliasId: "YOUR_ALIAS_ID",
  sessionId: "session-123",
  inputText: "Your prompt here"
}));
```

## Lambda Function Requirements

When implementing your production Lambda functions, ensure they:

1. **Accept Bedrock Event Format**: Extract parameters from `event.requestBody.content["application/json"].properties`
2. **Return Proper Response Structure**: Include `messageVersion`, `response`, `apiPath`, `httpMethod`, `httpStatusCode`
3. **Include Comprehensive Logging**: Log all inputs, processing steps, and outputs
4. **Handle Errors Gracefully**: Return proper error responses with meaningful messages

### Lambda Response Format

```typescript
{
  messageVersion: "1.0",
  response: {
    actionGroup: "your-action-group-name",
    apiPath: "/yourApiPath",
    httpMethod: "POST",
    httpStatusCode: 200,
    responseBody: {
      "application/json": {
        body: JSON.stringify({ /* your response data */ })
      }
    }
  }
}
```

## Customization

### Adding New Lambda Functions

1. Create a new handler in `functions/`
2. Add the function definition in `infra/index.ts`
3. Create an OpenAPI schema in `schemas/`
4. Create a new action group linking to your Lambda
5. Update agent instructions to describe the new capability

### Changing the Foundation Model

Edit `infra/index.ts` and change the `foundationModel` property:

```typescript
foundationModel: "us.amazon.nova-pro-v1:0", // Balanced performance
```

Available Amazon Nova models:
- `us.amazon.nova-pro-v1:0` (default - best for complex tasks)
- `us.amazon.nova-lite-v1:0` (fast and economical)
- `us.amazon.nova-micro-v1:0` (ultra-fast, lowest cost)

### Updating Agent Instructions

Modify the `instruction` field in `infra/index.ts` to describe your agent's capabilities:

```typescript
instruction: `You are a helpful AI assistant with access to:
  1. [Capability 1]: Description
  2. [Capability 2]: Description
  ...
`
```

## Deployment Outputs

After deployment, SST will output:
- Agent ID
- Agent ARN
- Agent Alias ID
- Agent Alias ARN
- Lambda Function ARNs

Save these values for testing and integration.

## Monitoring and Debugging

### View Lambda Logs

```bash
# View real-time logs
aws logs tail /aws/lambda/YourFunctionName --follow --region us-west-2

# Search for specific errors
aws logs filter-log-events \
  --log-group-name /aws/lambda/YourFunctionName \
  --filter-pattern "ERROR" \
  --region us-west-2
```

### Check Agent Status

```bash
aws bedrock-agent get-agent \
  --agent-id <AGENT_ID> \
  --region us-west-2
```

### View Action Groups

```bash
aws bedrock-agent list-agent-action-groups \
  --agent-id <AGENT_ID> \
  --agent-version DRAFT \
  --region us-west-2
```

## Troubleshooting

### Issue: "Model access denied"
**Solution**: Request access to Nova models in Bedrock console

### Issue: "Region not supported"
**Solution**: Deploy to a region that supports Bedrock (us-west-2, us-east-1, etc.)

### Issue: "Agent not responding"
**Solution**: Check CloudWatch logs for Lambda function errors

### Issue: "APIPath doesn't match"
**Solution**: Ensure Lambda response includes correct `apiPath` field matching your schema

### Issue: "Cannot remove action groups"
**Solution**: Set `ACTION_GROUP_STATE = "DISABLED"` in `infra/index.ts`, deploy, then remove

## Cost Considerations

This project uses the following AWS services:
- **Lambda**: Pay per invocation (generous free tier)
- **Bedrock**: Pay per token/API call (~$0.80 per 1M input tokens for Nova Pro)
- **CloudWatch**: Log storage (free tier available)

Estimated cost for development/testing: $1-5/month

Production costs vary based on:
- Number of agent invocations
- Tokens per invocation
- Lambda execution time
- Data transfer

## Security Best Practices

1. **Minimal IAM Permissions**: Use least privilege access for all roles
2. **CloudWatch Logging**: Enable comprehensive logging for audit trails
3. **Credential Rotation**: Rotate AWS credentials regularly
4. **VPC Integration**: Use VPC for Lambda functions accessing private resources
5. **CloudTrail**: Enable for complete audit logging
6. **Secrets Management**: Use AWS Secrets Manager for sensitive data
7. **Resource Tagging**: Tag all resources for cost tracking and governance

## Development Workflow

1. **Develop Locally**: Write and test Lambda functions
2. **Deploy to Dev**: Use `npm run dev` for rapid iteration
3. **Test in Console**: Test agent in AWS Bedrock console
4. **Review Logs**: Check CloudWatch for issues
5. **Iterate**: Make changes and redeploy
6. **Deploy to Prod**: Use `npm run deploy` when ready

## Testing Recommendations

See `AGENT_TEST_QUESTIONS.md` for example test queries and testing strategies.

## Next Steps

1. Replace placeholder Lambda functions with your production implementations
2. Update OpenAPI schemas to match your actual API requirements
3. Customize agent instructions for your use case
4. Add proper error handling and validation
5. Implement authentication/authorization if needed
6. Set up CI/CD pipeline for automated deployments
7. Configure monitoring and alerting
8. Conduct load testing for production readiness

## Resources

- **SST Documentation**: https://sst.dev/docs
- **AWS Bedrock Agents**: https://docs.aws.amazon.com/bedrock/latest/userguide/agents.html
- **Amazon Nova Models**: https://aws.amazon.com/bedrock/nova/
- **Lambda Best Practices**: https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html

## License

MIT

## Contributing

Contributions welcome! Please submit issues and enhancement requests.

---

**Note**: This is a framework/template project. The included Lambda functions are for demonstration purposes only and should be replaced with your actual production implementations.
