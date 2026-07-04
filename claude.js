// Vercel Serverless Function — /api/claude
// Holds the real Anthropic API key server-side (never sent to the browser).
// Requires a matching sitePassword in the request body before it will do anything.

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: { message: 'Method not allowed' } });
    return;
  }

  const { sitePassword, system, messages, tools, max_tokens } = req.body || {};

  if (!process.env.APP_PASSWORD || sitePassword !== process.env.APP_PASSWORD) {
    res.status(401).json({ error: { message: 'Incorrect site password.' } });
    return;
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({ error: { message: 'Server is missing ANTHROPIC_API_KEY. Set it in Vercel project settings.' } });
    return;
  }

  try {
    const body = { model: 'claude-haiku-4-5', max_tokens: max_tokens || 1000, messages };
    if (system) body.system = system;
    if (tools) body.tools = tools;

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
    });

    const data = await anthropicRes.json();
    res.status(anthropicRes.status).json(data);
  } catch (err) {
    res.status(500).json({ error: { message: 'Proxy error: ' + err.message } });
  }
};
