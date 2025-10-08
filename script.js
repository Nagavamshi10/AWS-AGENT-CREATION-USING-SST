/**
 * AWS Bedrock Agent Caller
 * Updated to use AWS SDK v3 and ES modules
 */

import { BedrockAgentRuntimeClient, InvokeAgentCommand } from '@aws-sdk/client-bedrock-agent-runtime';

// Initialize the Bedrock Agent Runtime client
// Uses AWS credentials from environment or ~/.aws/credentials
const client = new BedrockAgentRuntimeClient({
  region: process.env.AWS_REGION || 'us-west-2',
  // Optional: Explicit credentials (if not using default AWS credential chain)
  // credentials: {
  //   accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  //   secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  // }
});

/**
 * Ask the Bedrock Agent a question
 * @param {string} question - The question to ask the agent
 * @param {string} sessionId - Optional session ID for conversation continuity
 * @returns {Promise<string>} - The agent's response
 */
async function askAgent(question, sessionId = `session-${Date.now()}`) {
  const agentId = process.env.AWS_BEDROCK_AGENT_ID;
  const agentAliasId = process.env.AWS_BEDROCK_AGENT_ALIAS_ID;

  if (!agentId || !agentAliasId) {
    throw new Error('AWS_BEDROCK_AGENT_ID and AWS_BEDROCK_AGENT_ALIAS_ID must be set');
  }

  console.log(`\n🤖 Asking agent: "${question}"`);
  console.log(`📋 Session ID: ${sessionId}\n`);

  try {
    const command = new InvokeAgentCommand({
      agentId,
      agentAliasId,
      sessionId,
      inputText: question,
    });

    const response = await client.send(command);

    return new Promise((resolve, reject) => {
      let answer = '';
      let hasError = false;

      // Process the streaming response
      if (response.completion) {
        response.completion.on('data', (chunk) => {
          if (chunk.chunk && chunk.chunk.bytes) {
            const text = new TextDecoder('utf-8').decode(chunk.chunk.bytes);
            answer += text;
            process.stdout.write(text); // Show streaming response
          }
        });

        response.completion.on('end', () => {
          console.log('\n'); // New line after streaming
          if (!hasError) {
            resolve(answer.trim() || 'No response from agent');
          }
        });

        response.completion.on('error', (error) => {
          hasError = true;
          console.error('\n❌ Stream error:', error.message);
          reject(error);
        });
      } else {
        resolve('No response stream received');
      }
    });
  } catch (error) {
    console.error('❌ Failed to call agent:', error.message);
    throw error;
  }
}

// Main execution
const question = process.argv[2] || 'Hello, how are you?';

console.log('🚀 Starting Bedrock Agent Call...');
console.log('═'.repeat(50));

askAgent(question)
  .then((answer) => {
    console.log('═'.repeat(50));
    console.log('✅ Agent Response Complete');
    console.log('═'.repeat(50));
    console.log(`\nFull Answer:\n${answer}\n`);
  })
  .catch((error) => {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  });

