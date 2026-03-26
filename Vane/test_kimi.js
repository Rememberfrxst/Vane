require('dotenv').config({path: '.env.local'});
const OpenAI = require('openai');

async function testKimi() {
  const c = new OpenAI({
    apiKey: process.env.MOONSHOT_API_KEY,
    baseURL: 'https://api.moonshot.ai/v1'
  });

  try {
    const res = await c.chat.completions.create({
      model: 'kimi-k2.5',
      messages: [
        {role: 'user', content: 'What is 2+2?'},
        {
          role: 'assistant',
          content: '',
          reasoning_content: '',
          tool_calls: [{
            id: 'call_1',
            type: 'function',
            function: {name: 'calculator', arguments: '{"expr": "2+2"}'}
          }]
        },
        {
          role: 'tool',
          tool_call_id: 'call_1',
          name: 'calculator',
          content: '4'
        }
      ]
    });
    console.log('Success!', res.choices[0].message);
  } catch (err) {
    if (err.response) {
      console.log('API Error:', err.response.data);
    } else {
      console.log('Error:', err.message);
    }
  }
}

testKimi();
