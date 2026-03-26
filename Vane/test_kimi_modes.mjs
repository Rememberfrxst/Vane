import OpenAI from 'openai';
import { config } from 'dotenv';
config({ path: '.env.local' });

const client = new OpenAI({
  apiKey: process.env.MOONSHOT_API_KEY,
  baseURL: 'https://api.moonshot.ai/v1',
});

async function testThinkingMode() {
  console.log('=== TEST 1: Thinking Mode (enabled, default) ===');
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
      if (chunk.choices?.[0]?.delta) {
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

    console.log();
    console.log(`  reasoning_content: ${hasReasoning ? 'YES ✅' : 'NO ❌'}`);
    console.log(`  content: ${hasContent ? 'YES ✅' : 'NO ❌'}`);
  } catch (err) {
    console.error('  ERROR:', err.message);
  }
}

async function testInstantMode_extraBody() {
  console.log('\n=== TEST 2: Instant Mode via extra_body (spread) ===');
  try {
    const stream = await client.chat.completions.create({
      model: 'kimi-k2.5',
      messages: [{ role: 'user', content: 'What is 2+2?' }],
      stream: true,
      temperature: 1,
      extra_body: { thinking: { type: 'disabled' } },
    });

    let hasReasoning = false;
    let hasContent = false;

    for await (const chunk of stream) {
      if (chunk.choices?.[0]?.delta) {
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

    console.log();
    console.log(`  reasoning_content: ${hasReasoning ? 'YES ❌ (should NOT have)' : 'NO ✅'}`);
    console.log(`  content: ${hasContent ? 'YES ✅' : 'NO ❌'}`);
  } catch (err) {
    console.error('  ERROR:', err.message);
  }
}

async function testInstantMode_directParam() {
  console.log('\n=== TEST 3: Instant Mode via direct thinking param ===');
  try {
    const stream = await client.chat.completions.create({
      model: 'kimi-k2.5',
      messages: [{ role: 'user', content: 'What is 2+2?' }],
      stream: true,
      temperature: 1,
      thinking: { type: 'disabled' },
    });

    let hasReasoning = false;
    let hasContent = false;

    for await (const chunk of stream) {
      if (chunk.choices?.[0]?.delta) {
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

    console.log();
    console.log(`  reasoning_content: ${hasReasoning ? 'YES ❌ (should NOT have)' : 'NO ✅'}`);
    console.log(`  content: ${hasContent ? 'YES ✅' : 'NO ❌'}`);
  } catch (err) {
    console.error('  ERROR:', err.message);
  }
}

async function main() {
  await testThinkingMode();
  await testInstantMode_extraBody();
  await testInstantMode_directParam();
}

main();
