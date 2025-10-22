"use client";
import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';

type Message = { role: 'user' | 'assistant' | 'system'; content: string };

export function Chat() {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I\'m your Meet AI Agent. How can I help with your meeting?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages]);

  async function send() {
    if (!input.trim() || loading) return;
    const nextMessages = [...messages, { role: 'user', content: input.trim() } as Message];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages })
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: 'assistant', content: data.content }]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Network error. Please try again.' }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const placeholder = useMemo(
    () => 'Ask me to schedule, craft agenda, or summarize…',
    []
  );

  return (
    <div className="mx-auto grid h-screen max-w-3xl grid-rows-[auto,1fr,auto] gap-4 p-4">
      <header className="rounded-lg bg-white p-4 shadow">
        <h1 className="text-xl font-semibold">Meet AI Agent</h1>
        <p className="text-sm text-gray-500">Scheduling, agendas, summaries, and action items</p>
      </header>

      <div ref={listRef} className="overflow-y-auto rounded-lg bg-white p-4 shadow">
        <div className="space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={clsx('flex', m.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={clsx(
                'max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm',
                m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'
              )}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-gray-500">Thinking…</div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
        />
        <button
          onClick={send}
          disabled={loading || !input.trim()}
          className={clsx(
            'rounded-lg px-4 py-2 text-sm font-medium text-white',
            loading || !input.trim() ? 'bg-blue-300' : 'bg-blue-600 hover:bg-blue-700'
          )}
        >
          Send
        </button>
      </div>
    </div>
  );
}
