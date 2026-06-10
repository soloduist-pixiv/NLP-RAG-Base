import { useState, useRef, useEffect } from 'react'

const WS_URL = 'ws://localhost:8000/api/english/chat'

export default function EnglishChat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [connected, setConnected] = useState(false)
  const wsRef = useRef(null)
  const chatEndRef = useRef(null)

  const connect = () => {
    const ws = new WebSocket(WS_URL)
    wsRef.current = ws
    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data)
      if (data.type === 'llm_token') {
        setMessages(prev => {
          const last = prev[prev.length - 1]
          if (last?.role === 'ai' && last.isStreaming) {
            const updated = [...prev]
            updated[updated.length - 1] = { ...last, content: last.content + data.token }
            return updated
          }
          return [...prev, { role: 'ai', content: data.token, isStreaming: true }]
        })
      } else if (data.type === 'llm_done') {
        setMessages(prev => {
          const last = prev[prev.length - 1]
          if (last?.role === 'ai') {
            const updated = [...prev]
            updated[updated.length - 1] = { ...last, isStreaming: false }
            return updated
          }
          return prev
        })
      }
    }
  }

  useEffect(() => {
    connect()
    return () => wsRef.current?.close()
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = () => {
    if (!input.trim() || !wsRef.current) return
    setMessages(prev => [...prev, { role: 'user', content: input }])
    wsRef.current.send(JSON.stringify({ type: 'user_message', content: input }))
    setInput('')
  }

  return (
    <>
      <div className="card" style={{ padding: '24px 32px' }}>
        {/* Connection status header */}
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between', 
          paddingBottom: '16px', 
          borderBottom: '1px solid var(--border-light)',
          marginBottom: '16px'
        }}>
          <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '16px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🇬🇧</span> English Conversation Agent
          </h3>
          <div className="status-indicator" id="chat-connection-status" style={{ border: 'none', background: 'transparent', padding: 0 }}>
            <span className={`status-dot ${connected ? 'connected' : 'disconnected'}`} />
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-muted)' }}>
              {connected ? '在线' : '离线'}
            </span>
          </div>
        </div>

        {/* Chat Message Window */}
        <div className="chat-area" style={{ minHeight: '340px' }}>
          {messages.length === 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: '16px' }}>
              <div style={{ fontSize: '48px', animation: 'float-title 3s ease-in-out infinite alternate' }}>🇬🇧</div>
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: '14.5px', maxWidth: '340px', lineHeight: 1.6, fontWeight: 500 }}>
                Start a free-flowing conversation in English!<br />
                <span style={{ color: 'var(--text-light)', fontSize: '12px', fontWeight: 600 }}>例如："What do you recommend doing on a rainy day?"</span>
              </p>
            </div>
          )}
          
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              {msg.content}
              {msg.isStreaming && <span className="cursor-blink">▌</span>}
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Footer Text Area */}
        <div style={{ display: 'flex', gap: '12px', padding: '20px 0 0', borderTop: '1px solid var(--border-light)' }}>
          <textarea
            id="chat-input-message"
            className="input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            placeholder="Type your message in English..."
            rows={1}
            style={{ resize: 'none', flexGrow: 1 }}
          />
          <button className="btn btn-primary" id="chat-btn-send" onClick={send} style={{ minWidth: '90px' }}>
            Send
          </button>
        </div>
      </div>
    </>
  )
}
