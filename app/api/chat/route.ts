import OpenAI from 'openai';
import { NextRequest } from 'next/server';

const systemPrompt = `You are Meet AI Agent. Assist with meeting scheduling, agendas, summaries, and action items. Ask for missing details succinctly. Prefer concise answers and bullet points.`;

export async function POST(req: NextRequest) {
  const apiKey = process.env.OPENAI_API_KEY;
  const { messages } = await req.json();

  if (!Array.isArray(messages)) {
    return new Response(JSON.stringify({ error: 'Invalid payload' }), { status: 400 });
  }

  if (!apiKey) {
    // Fallback local response for missing key
    const last = messages[messages.length - 1]?.content ?? '';
    const reply = last.toLowerCase().includes('agenda')
      ? 'Here\'s a sample agenda: 1) Intros 2) Goals 3) Discussion 4) Decisions 5) Action items'
      : 'I can help schedule, create agendas, and summarize meetings. What\'s the meeting about?';
    return new Response(
      JSON.stringify({ role: 'assistant', content: reply }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  const client = new OpenAI({ apiKey });

  const completion = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages
    ],
    temperature: 0.2,
  });

  const content = completion.choices[0]?.message?.content ?? 'Sorry, I could not generate a response.';
  return new Response(
    JSON.stringify({ role: 'assistant', content }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}
