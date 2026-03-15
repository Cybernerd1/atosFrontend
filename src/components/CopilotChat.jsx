import { useState, useRef, useEffect } from 'react';
import { api } from '../api/client';
import { Spinner } from './shared';

const SUGGESTED = [
  { icon: '🔴', text: 'What should I fix first?' },
  { icon: '💰', text: 'How much money am I wasting?' },
  { icon: '📊', text: 'Is my security getting better or worse?' },
  { icon: '⚠️', text: 'What are my biggest security risks?' },
  { icon: '🪣', text: 'Are any S3 buckets publicly accessible?' },
  { icon: '👤', text: 'Which IAM users are most risky?' },
];

function MarkdownText({ text }) {
  // Very simple markdown: ##, **bold**, - bullets, numbered lists
  const lines = text.split('\n');
  return (
    <div className="chat-markdown">
      {lines.map((line, i) => {
        if (line.startsWith('## '))
          return <h3 key={i}>{line.slice(3)}</h3>;
        if (line.startsWith('# '))
          return <h2 key={i}>{line.slice(2)}</h2>;
        if (line.match(/^\d+\. /))
          return <div key={i} className="chat-list-item numbered">{line}</div>;
        if (line.startsWith('- ') || line.startsWith('* '))
          return <div key={i} className="chat-list-item">• {line.slice(2)}</div>;
        if (line.trim() === '')
          return <div key={i} style={{ height: 6 }} />;

        // Inline bold
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i}>
            {parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}
          </p>
        );
      })}
    </div>
  );
}

export default function CopilotChat() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "👋 Hi! I'm **CloudGuard**, your AI-powered cloud security copilot.\n\nI have real-time access to your Elasticsearch data. Ask me anything about your security posture, misconfigurations, or cost waste — I'll analyze the data and give you actionable recommendations.",
    },
  ]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [toolsUsed, setToolsUsed] = useState([]);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function send(text) {
    const query = (text || input).trim();
    if (!query || loading) return;
    setInput('');
    setToolsUsed([]);

    setMessages(prev => [...prev, { role: 'user', content: query }]);
    setLoading(true);

    try {
      const res = await api.chat(query);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.response || 'No response from agent.',
        tools: res.tools_used || [],
      }]);
      setToolsUsed(res.tools_used || []);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `❌ **Failed to reach the AI agent.**\n\nMake sure the FastAPI backend is running:\n\`uvicorn main:app --reload\`\n\nError: ${err.message}`,
        isError: true,
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  return (
    <div className="glass-card copilot-card animate-fade-in">
      {/* Header */}
      <div className="copilot-header">
        <div className="copilot-avatar">
          <span>🤖</span>
          <div className="copilot-online-dot" />
        </div>
        <div>
          <div className="copilot-title">CloudGuard AI Copilot</div>
          <div className="copilot-subtitle">Powered by Amazon Nova 2 Lite · Elasticsearch data</div>
        </div>
        {toolsUsed.length > 0 && (
          <div className="copilot-tools-badge">
            🔧 {toolsUsed.length} tool{toolsUsed.length > 1 ? 's' : ''} used
          </div>
        )}
      </div>

      {/* Suggested queries */}
      <div className="copilot-suggestions">
        {SUGGESTED.map((s, i) => (
          <button
            key={i}
            className="suggestion-chip"
            onClick={() => send(s.text)}
            disabled={loading}
          >
            <span>{s.icon}</span> {s.text}
          </button>
        ))}
      </div>

      <hr className="divider" />

      {/* Messages */}
      <div className="copilot-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-bubble-wrap ${msg.role} animate-fade-in`} style={{ animationDelay: `${i * 20}ms` }}>
            {msg.role === 'assistant' && (
              <div className="chat-avatar">🛡️</div>
            )}
            <div className={`chat-bubble ${msg.role} ${msg.isError ? 'error' : ''}`}>
              {msg.tools && msg.tools.length > 0 && (
                <div className="chat-tools-used">
                  {msg.tools.map((t, j) => (
                    <span key={j} className="chat-tool-tag">⚡ {t.replace(/_/g, ' ')}</span>
                  ))}
                </div>
              )}
              <MarkdownText text={msg.content} />
            </div>
            {msg.role === 'user' && (
              <div className="chat-avatar user">👤</div>
            )}
          </div>
        ))}

        {loading && (
          <div className="chat-bubble-wrap assistant animate-fade-in">
            <div className="chat-avatar">🛡️</div>
            <div className="chat-bubble assistant loading">
              <div className="chat-thinking">
                <Spinner size={14} />
                <span>Querying Elasticsearch &amp; reasoning with Nova...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="copilot-input-row">
        <input
          ref={inputRef}
          className="input copilot-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder="Ask about security posture, misconfigs, cost waste..."
          disabled={loading}
        />
        <button
          className="btn btn-primary copilot-send"
          onClick={() => send()}
          disabled={loading || !input.trim()}
        >
          {loading ? <Spinner size={16} color="white" /> : '↑'}
        </button>
      </div>
    </div>
  );
}
