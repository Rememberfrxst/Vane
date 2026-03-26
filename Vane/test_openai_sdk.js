const http = require('http');
const OpenAI = require('openai');

const s = http.createServer((req, res) => {
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    const parsed = JSON.parse(body);
    parsed.messages.forEach((m, i) => {
      console.log(`MSG[${i}]:`, JSON.stringify(m));
    });
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({
      id: 'test',
      object: 'chat.completion.chunk',
      created: 123,
      model: 'test',
      choices: [{index: 0, delta: {content: 'hello'}, finish_reason: 'stop'}]
    }));
  });
});

s.listen(19876, async () => {
  const c = new OpenAI({apiKey: 'fake', baseURL: 'http://127.0.0.1:19876/v1'});
  try {
    const stream = await c.chat.completions.create({
      model: 'test',
      stream: true,
      messages: [
        {role: 'user', content: 'test'},
        {
          role: 'assistant',
          content: '',
          reasoning_content: '',
          tool_calls: [{id: 'tc1', type: 'function', function: {name: 'tf', arguments: '{}'}}]
        }
      ]
    });
    for await (const chunk of stream) {}
    console.log('Done');
  } catch(e) {
    console.log('Error:', e.message);
  } finally {
    s.close();
  }
});
