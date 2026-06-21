const { URL } = require('url');
require('dotenv').config({ path: '.env' });

(async () => {
  const endpointBase = process.env.GROQ_LLM_ENDPOINT || 'https://api.groq.ai/v1/models';
  const model = process.env.GROQ_LLM_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct';
  const endpoint = `${endpointBase.replace(/\/+$|\?$/, '')}/${model}/generate`;
  console.log('Endpoint:', endpoint);
  if (!process.env.GROQ_API_KEY) {
    console.error('GROQ_API_KEY not set');
    process.exit(1);
  }

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({ model, input: 'test', temperature: 0.0, max_output_tokens: 50 })
    });
    console.log('Status:', response.status, response.statusText);
    const body = await response.text();
    console.log('Body:', body);
  } catch (error) {
    console.error('Fetch failed:', error);
  }
})();
