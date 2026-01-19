import Anthropic from '@anthropic-ai/sdk';

export const maxDuration = 60; // Allow up to 60 seconds for API calls

export async function POST(request) {
  try {
    const body = await request.json();
    const { messages, useWebSearch = false } = body;

    if (!process.env.ANTHROPIC_API_KEY) {
      return Response.json(
        { error: 'ANTHROPIC_API_KEY not configured' },
        { status: 500 }
      );
    }

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const requestBody = {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4000,
      messages,
    };

    if (useWebSearch) {
      requestBody.tools = [{ 
        type: 'web_search_20250305', 
        name: 'web_search' 
      }];
    }

    const response = await client.messages.create(requestBody);

    // Extract text content from response
    const textContent = response.content
      ?.filter(c => c.type === 'text')
      .map(c => c.text)
      .join('\n') || '';

    return Response.json({ text: textContent });
  } catch (error) {
    console.error('API Error:', error);
    return Response.json(
      { error: error.message || 'API request failed' },
      { status: 500 }
    );
  }
}
