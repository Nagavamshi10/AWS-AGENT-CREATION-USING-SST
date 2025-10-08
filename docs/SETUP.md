# Quick Setup Guide

Follow these steps to get your SST Bedrock Agent project up and running.

## Overview

This project provides a complete framework for deploying AWS Bedrock Agents with Lambda-based action groups. The current Lambda functions are **placeholder implementations** for testing - replace them with your production code.

---

## Step 1: Install Dependencies

```bash
npm install
```

This will install:
- SST v3 framework
- AWS CDK libraries
- TypeScript and type definitions
- AWS SDK packages

---

## Step 2: Configure AWS CLI

Make sure you have AWS CLI configured with proper credentials:

```bash
aws configure
```

You'll need to provide:
- **AWS Access Key ID**: Your AWS access key
- **AWS Secret Access Key**: Your AWS secret key
- **Default region**: Recommend `us-west-2` or `us-east-1` (Bedrock availability)
- **Output format**: `json`

### Verify AWS Configuration

```bash
aws sts get-caller-identity
```

This should return your AWS account details.

### Required AWS Permissions

Your AWS user/role needs permissions for:
- **Bedrock**: Create agents, action groups, invoke models
- **Lambda**: Create, update, delete functions
- **IAM**: Create and manage roles and policies
- **CloudWatch**: Create log groups and write logs

---

## Step 3: Enable Bedrock Model Access

1. Open AWS Console and navigate to **Amazon Bedrock**
2. Click on **Model access** in the left sidebar
3. Click **Modify model access**
4. Select **Amazon Nova Pro** (recommended)
5. Click **Request model access**
6. Wait for approval (usually instant)

### Verify Model Access via CLI

```bash
aws bedrock list-foundation-models --region us-west-2 | grep -i nova
```

You should see the Nova models listed.

---

## Step 4: Review Configuration

Before deploying, review and customize:

### `infra/index.ts`
- Agent name and description
- Foundation model selection
- Agent instructions
- Action group names
- Lambda function names

### `schemas/*.json`
- API paths and operations
- Request/response schemas
- Parameter definitions

### `functions/*.ts`
- Lambda function logic (replace with your implementation)
- Error handling
- Input validation

---

## Step 5: Deploy the Stack

### Option A: Development Mode (recommended for testing)

```bash
npm run dev
```

This starts a live development environment where:
- Changes are automatically deployed
- Logs stream to your terminal
- Fast iteration cycle

**Keep this terminal open** while developing.

### Option B: Production Deployment

```bash
npm run deploy
```

This deploys the stack to AWS and exits. Use this for:
- Production deployments
- CI/CD pipelines
- One-time deployments

---

## Step 6: Capture Deployment Outputs

After deployment, SST will output important values:

```
✔ Complete
   agentId: XQLRG9YFZN
   agentArn: arn:aws:bedrock:us-west-2:123456789012:agent/XQLRG9YFZN
   agentAliasId: TSTALIASID
   agentAliasArn: arn:aws:bedrock:us-west-2:123456789012:agent-alias/XQLRG9YFZN/TSTALIASID
```

**Save these values** - you'll need them for testing and integration.

---

## Step 7: Test Your Agent

### Test in AWS Console (Easiest)

1. Go to **AWS Bedrock** → **Agents**
2. Find your agent (e.g., "my-assistant-agent")
3. Click the agent name
4. Click **Test** button in the top right
5. Enter a test prompt and press Enter

### Test via AWS CLI

```bash
aws bedrock-agent-runtime invoke-agent \
  --agent-id <YOUR_AGENT_ID> \
  --agent-alias-id <YOUR_ALIAS_ID> \
  --session-id test-session-1 \
  --input-text "Your test prompt here" \
  --region us-west-2 \
  response.json

# View the response
cat response.json
```

### Test via Node.js Script

Create `test-agent.js`:

```javascript
import { BedrockAgentRuntimeClient, InvokeAgentCommand } from "@aws-sdk/client-bedrock-agent-runtime";

const client = new BedrockAgentRuntimeClient({ region: "us-west-2" });

async function testAgent() {
  const command = new InvokeAgentCommand({
    agentId: "YOUR_AGENT_ID",
    agentAliasId: "YOUR_ALIAS_ID",
    sessionId: `test-${Date.now()}`,
    inputText: "Your test prompt"
  });

  const response = await client.send(command);
  console.log(JSON.stringify(response, null, 2));
}

testAgent();
```

Run it:
```bash
node test-agent.js
```

---

## Step 8: Monitor and Debug

### View Real-Time Lambda Logs

```bash
# Replace with your actual function name
aws logs tail /aws/lambda/YourFunctionName --follow --region us-west-2
```

### Check Agent Status

```bash
aws bedrock-agent get-agent \
  --agent-id <AGENT_ID> \
  --region us-west-2
```

### List Action Groups

```bash
aws bedrock-agent list-agent-action-groups \
  --agent-id <AGENT_ID> \
  --agent-version DRAFT \
  --region us-west-2
```

### View CloudWatch Logs in Console

1. AWS Console → CloudWatch → Log groups
2. Find `/aws/lambda/YourFunctionName`
3. Click on the latest log stream
4. Review logs for errors or debugging info

---

## Common Issues

### Issue: "Module not found" errors
**Solution**: Run `npm install` again. If persists, delete `node_modules` and reinstall.

### Issue: "Model access denied"
**Solution**: Enable Nova model access in Bedrock console (Step 3)

### Issue: "Region doesn't support Bedrock"
**Solution**: Use `us-west-2`, `us-east-1`, or another [supported region](https://docs.aws.amazon.com/bedrock/latest/userguide/bedrock-regions.html)

### Issue: "Insufficient permissions"
**Solution**: Ensure your AWS credentials have all required permissions (see Step 2)

### Issue: TypeScript errors before installation
**Solution**: These are expected. Run `npm install` to generate SST types.

### Issue: "Action group not responding"
**Solution**: 
1. Check Lambda CloudWatch logs for errors
2. Verify Lambda has correct response format
3. Ensure action group is ENABLED in `infra/index.ts`

### Issue: "Cannot remove stack"
**Solution**: See removal process below

---

## Removal Process

AWS Bedrock requires a two-step process to remove action groups:

### Step 1: Disable Action Groups

Edit `infra/index.ts`:
```typescript
const ACTION_GROUP_STATE = "DISABLED";  // Change from "ENABLED"
```

Deploy the change:
```bash
npm run deploy
```

Wait for deployment to complete.

### Step 2: Remove All Resources

```bash
npm run remove
```

This will delete:
- Bedrock Agent and agent alias
- All action groups
- Lambda functions
- IAM roles and policies
- CloudWatch log groups (optional)

---

## Next Steps

After successful deployment:

### 1. Replace Placeholder Lambda Functions
The current Lambda functions are for testing only. Replace them with your actual business logic:

```typescript
// In functions/your-function.ts
export const handler = async (event: any) => {
  // Extract parameters from Bedrock event
  const properties = event.requestBody?.content?.["application/json"]?.properties || [];
  
  // Your production logic here
  
  // Return Bedrock-compatible response
  return {
    messageVersion: "1.0",
    response: {
      actionGroup: "your-action-group",
      apiPath: "/yourPath",
      httpMethod: "POST",
      httpStatusCode: 200,
      responseBody: {
        "application/json": {
          body: JSON.stringify({ /* your data */ })
        }
      }
    }
  };
};
```

### 2. Update OpenAPI Schemas
Modify schemas in `schemas/` to match your actual APIs

### 3. Customize Agent Instructions
Edit the `instruction` field in `infra/index.ts` to describe your agent's actual capabilities

### 4. Add Error Handling
Implement comprehensive error handling and validation

### 5. Set Up Monitoring
Configure CloudWatch alarms and dashboards

### 6. Implement CI/CD
Set up automated testing and deployment pipelines

---

## Project Structure

```
.
├── functions/              # Lambda function handlers
│   └── *.ts               # Replace with your implementations
├── infra/                  # Infrastructure as code
│   └── index.ts           # SST stack - customize here
├── schemas/                # OpenAPI specifications
│   └── *.json             # API contracts for action groups
├── sst.config.ts          # SST project configuration
├── package.json           # Node dependencies
├── tsconfig.json          # TypeScript configuration
├── README.md              # Full documentation
├── SETUP.md               # This guide
└── AGENT_TEST_QUESTIONS.md # Testing examples
```

---

## Development Workflow

1. **Make Changes**: Edit Lambda functions or infrastructure
2. **Deploy**: Run `npm run dev` (auto-redeploys on changes)
3. **Test**: Test in AWS Console or via CLI
4. **Review Logs**: Check CloudWatch for issues
5. **Iterate**: Repeat until satisfied
6. **Deploy to Prod**: Use `npm run deploy`

---

## Cost Estimate

**Development/Testing**: $1-5/month
- Lambda: Free tier covers most testing
- Bedrock Nova Pro: ~$0.80 per 1M input tokens, ~$3.20 per 1M output tokens
- CloudWatch: Free tier for basic logging

**Production**: Varies based on usage
- Monitor with AWS Cost Explorer
- Set up billing alerts
- Optimize token usage

---

## Testing Recommendations

For comprehensive testing examples, see `AGENT_TEST_QUESTIONS.md`

Basic testing approach:
1. Start with simple single-action queries
2. Test each action group independently
3. Test error scenarios (missing parameters, invalid inputs)
4. Test multi-step conversations
5. Monitor performance and costs

---

## Success Checklist

- [ ] Node.js 18+ installed
- [ ] AWS CLI configured with valid credentials
- [ ] Required AWS permissions verified
- [ ] Bedrock Nova model access enabled
- [ ] Dependencies installed (`npm install`)
- [ ] Configuration reviewed and customized
- [ ] Stack deployed (`npm run deploy`)
- [ ] Deployment outputs saved
- [ ] Agent tested successfully in console
- [ ] Lambda logs reviewed
- [ ] Ready to replace placeholder functions

---

## Resources

- **SST Documentation**: https://sst.dev/docs
- **AWS Bedrock Agents**: https://docs.aws.amazon.com/bedrock/latest/userguide/agents.html
- **Amazon Nova Models**: https://aws.amazon.com/bedrock/nova/
- **AWS SDK for JavaScript**: https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/

---

## Support

- **AWS Console**: Check CloudWatch Logs for debugging
- **SST Discord**: https://discord.gg/sst
- **AWS Support**: Use AWS Support Center if you have a support plan

---

**Happy Building! 🚀**

Remember: The included Lambda functions are placeholders. Replace them with your production implementations before going live.
