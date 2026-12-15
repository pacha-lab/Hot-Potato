const UPSTREAM_AI_URL = 'https://model.bu.ac.th/v1/chat/completions';
const UPSTREAM_MODEL = 'bu-nai/gemma-4-31b-it';

const JSON_HEADERS = {
  'Content-Type': 'application/json',
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed.' }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  }

  let body: { userPrompt?: unknown } = {};
  try {
    body = (await req.json()) as { userPrompt?: unknown };
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  if (typeof body.userPrompt !== 'string') {
    return new Response(JSON.stringify({ error: 'Please enter a valid question.' }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const userPrompt = body.userPrompt.trim();
  if (!userPrompt || userPrompt.length > 500) {
    return new Response(
      JSON.stringify({
        error: 'Question must be between 1 and 500 characters.',
      }),
      {
        status: 400,
        headers: JSON_HEADERS,
      }
    );
  }

  const apiKey = (
    process.env.BU_AI_API_KEY ||
    process.env.VITE_BU_AI_API_KEY ||
    ''
  ).trim();

  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error:
          'The Culinary Assistant API key (BU_AI_API_KEY) is not configured on the server.',
      }),
      {
        status: 503,
        headers: JSON_HEADERS,
      }
    );
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const upstreamRes = await fetch(UPSTREAM_AI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: UPSTREAM_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'You are a helpful culinary assistant. Reply in concise, plain English.',
          },
          {
            role: 'user',
            content: userPrompt,
          },
        ],
        temperature: 0.3,
      }),
    });

    clearTimeout(timeoutId);

    if (!upstreamRes.ok) {
      return new Response(
        JSON.stringify({
          error:
            'The university culinary assistant could not process this request right now.',
        }),
        {
          status: 502,
          headers: JSON_HEADERS,
        }
      );
    }

    const data = (await upstreamRes.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = (data.choices?.[0]?.message?.content || '').trim();

    if (!reply) {
      return new Response(
        JSON.stringify({
          error: 'No response was returned by the culinary assistant.',
        }),
        {
          status: 502,
          headers: JSON_HEADERS,
        }
      );
    }

    return new Response(JSON.stringify({ reply }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch {
    return new Response(
      JSON.stringify({
        error: 'Timed out while contacting the university culinary assistant.',
      }),
      {
        status: 504,
        headers: JSON_HEADERS,
      }
    );
  }
}
