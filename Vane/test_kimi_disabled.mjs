import OpenAI from 'openai';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env.local') });

const client = new OpenAI({
  apiKey: process.env.MOONSHOT_API_KEY,
  baseURL: 'https://api.moonshot.cn/v1',
});

async function test() {
  console.log("STARTING TEST");
  try {
    const response = await client.chat.completions.create({
      model: 'kimi-k2.5', // use exact model
      messages: [
        { role: 'user', content: 'What is the weather?' },
        { 
          role: 'assistant', 
          content: 'I need to check.', 
          tool_calls: [{ id: 'call_123', type: 'function', function: { name: 'get_weather', arguments: '{}' } }],
          reasoning_content: 'none'
        },
        { 
          role: 'tool', 
          tool_call_id: 'call_123', 
          content: 'Sunny'
        }
      ],
      stream: false,
      thinking: { type: 'disabled' },
      tools: [{
        type: 'function',
        function: {
          name: 'get_weather',
          description: 'Get the weather',
          parameters: { type: 'object', properties: {} },
        }
      }]
    });
    console.log("SUCCESS:", response);
  } catch (err) {
    console.error('API Error:', err.message);
    if (err.response) {
      console.error(err.response.data);
    }
    if (err.error) {
      console.error(err.error);
    }
  }
}

test();
