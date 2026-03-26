const OpenAI = require('openai');
require('dotenv').config({ path: '.env.local' });

const client = new OpenAI({
  apiKey: process.env.MOONSHOT_API_KEY,
  baseURL: 'https://api.moonshot.ai/v1',
});

async function testThinkingMode() {
  console.log('=== TEST 1: Thinking Mode (default) ===');
  try {
    const stream = await client.chat.completions.create({
      model: 'kimi-k2.5',
      messages: [{ role: 'user', content: 'What is 2+2?' }],
      stream: true,
      temperature: 1,
    });

    let hasReasoning = false;
    let hasContent = false;

    for await (const chunk of stream) {
      if (chunk.choices && chunk.choices[0] && chunk.choices[0].delta) {
        const delta = chunk.choices[0].delta;
        if (delta.reasoning_content) {
          hasReasoning = true;
          process.stdout.write('[R]');
        }
        if (delta.content) {
          hasContent = true;
          process.stdout.write('[C]');
        }
      }
    }

    console.log('');
    console.log('  reasoning_content: ' + (hasReasoning ? 'YES' : 'NO'));
    console.log('  content: ' + (hasContent ? 'YES' : 'NO'));
  } catch (err) {
    console.error('  ERROR:', err.message);
  }
}

async function testInstantMode() {
  console.log('\n=== TEST 2: Instant Mode (thinking disabled) ===');
  try {
    const params = {
      model: 'kimi-k2.5',
      messages: [{ role: 'user', content: 'What is 2+2?' }],
      stream: true,
      temperature: 1,
      thinking: { type: 'disabled' },
    };
    console.log('  Sending params:', JSON.stringify(params, null, 2));
    
    const stream = await client.chat.completions.create(params);

    let hasReasoning = false;
    let hasContent = false;

    for await (const chunk of stream) {
      if (chunk.choices && chunk.choices[0] && chunk.choices[0].delta) {
        const delta = chunk.choices[0].delta;
        if (delta.reasoning_content) {
          hasReasoning = true;
          process.stdout.write('[R]');
        }
        if (delta.content) {
          hasContent = true;
          process.stdout.write('[C]');
        }
      }
    }

    console.log('');
    console.log('  reasoning_content: ' + (hasReasoning ? 'YES (should NOT)' : 'NO (correct!)'));
    console.log('  content: ' + (hasContent ? 'YES' : 'NO'));
  } catch (err) {
    console.error('  ERROR:', err.message);
  }
}

async function main() {
  await testThinkingMode();
  await testInstantMode();
  console.log('\nDONE');
}

main().catch(console.error);
