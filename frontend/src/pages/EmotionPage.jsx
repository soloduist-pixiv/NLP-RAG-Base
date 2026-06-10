import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import useWebSocket from '../hooks/useWebSocket'

const WS_URL = 'ws://localhost:8000/api/emotion/chat/ws'

function getStoredSessionId() {
  try {
    return localStorage.getItem('emotion_session_id') || ''
  } catch (_) {
    return ''
  }
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid var(--glass-border)',
        padding: '12px 16px',
        borderRadius: '12px',
        boxShadow: 'var(--glass-shadow-hover)'
      }}>
        <p style={{ margin: 0, fontSize: '11px', fontWeight: 600, color: 'var(--text-light)', marginBottom: '6px' }}>{label}</p>
        {payload.map((item, idx) => (
          <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', margin: '4px 0' }}>
            <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: item.stroke }} />
            <span style={{ fontWeight: 500, color: 'var(--text-muted)' }}>{item.name}:</span>
            <span style={{ fontWeight: 700, color: 'var(--text)' }}>{Number(item.value).toFixed(2)}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

// 人格卡片组件
function PersonaCard({ persona, detail, emotion }) {
  const isPositive = ['喜悦兴奋', '好奇期待', '自豪自信', '平静满足'].includes(emotion)
  const accentColor = isPositive ? 'var(--success)' : 'var(--danger)'
  const cardBg = isPositive ? 'var(--success-bg)' : 'var(--danger-bg)'
  const cardBorder = isPositive ? 'var(--success-border)' : 'var(--danger-border)'
  
  return (
    <div style={{
      background: cardBg,
      border: `1px solid ${cardBorder}`,
      borderLeft: `4px solid ${accentColor}`,
      borderRadius: '16px',
      padding: '16px 20px',
      margin: '16px 0',
      fontSize: '13.5px',
      lineHeight: 1.6,
      animation: 'banner-slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.01)'
    }}>
      <div style={{ fontWeight: 800, fontSize: '14.5px', marginBottom: '10px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <span>🎭</span>
        <span>人格切换：</span>
        <span style={{ color: accentColor }}>{persona}</span>
        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', marginLeft: 'auto', background: 'var(--glass-bg)', padding: '2px 8px', borderRadius: '12px' }}>
          检测到：{emotion}
        </span>
      </div>
      {detail && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', 
          gap: '8px', 
          color: 'var(--text-muted)',
          background: 'rgba(0, 0, 0, 0.02)',
          padding: '12px',
          borderRadius: '10px',
          border: '1px solid rgba(0,0,0,0.02)'
        }}>
          <div>🗣️ <b>语气</b>: {detail.tone}</div>
          <div>🎯 <b>策略</b>: {detail.strategy}</div>
          <div>📏 <b>篇幅</b>: {detail.length}</div>
          <div>🚫 <b>禁忌</b>: {detail.forbidden}</div>
        </div>
      )}
    </div>
  )
}

// 思考过程折叠框
function ThinkBox({ content, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div style={{
      margin: '8px 0',
      border: '1px solid var(--border-light)',
      borderRadius: '12px',
      overflow: 'hidden',
      background: 'rgba(124, 58, 237, 0.03)',
      borderLeft: '3px solid rgba(124, 58, 237, 0.3)'
    }}>
      <div
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '8px 14px',
          cursor: 'pointer',
          userSelect: 'none',
          fontSize: '12.5px',
          fontWeight: 600,
          color: 'var(--text-muted)',
          transition: 'background 0.15s'
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(124, 58, 237, 0.06)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
      >
        <span style={{ transition: 'transform 0.2s', transform: open ? 'rotate(90deg)' : 'rotate(0deg)', fontSize: '10px' }}>▶</span>
        <span>💭 思考过程</span>
        {!open && (
          <span style={{
            fontSize: '11px',
            fontWeight: 400,
            color: 'var(--text-light)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
            minWidth: 0
          }}>
            {content.slice(0, 50)}{content.length > 50 ? '...' : ''}
          </span>
        )}
      </div>
      {open && (
        <div style={{
          padding: '10px 14px 14px',
          fontSize: '13px',
          color: 'var(--text-muted)',
          lineHeight: 1.7,
          whiteSpace: 'pre-wrap',
          borderTop: '1px solid rgba(124, 58, 237, 0.08)'
        }}>
          {content}
        </div>
      )}
    </div>
  )
}

export default function EmotionPage() {
  const [sessionId] = useState(getStoredSessionId)
  const { nlpResult, messages, send, startConnect } = useWebSocket(WS_URL, sessionId)
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([])
  const chatEndRef = useRef(null)

  useEffect(() => { startConnect() }, [startConnect])

  useEffect(() => {
    if (nlpResult) {
      setTimeout(() => {
        setHistory(prev => [...prev, {
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          valence: nlpResult.vad.valence,
          arousal: nlpResult.vad.arousal,
          dominance: nlpResult.vad.dominance
        }].slice(-30))
      }, 0)
    }
  }, [nlpResult])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return
    send(input)
    setInput('')
  }

  const skinClass = nlpResult
    ? nlpResult.vad.valence > 0.3 ? 'cool' : nlpResult.vad.valence < -0.3 ? 'warm' : 'neutral'
    : 'neutral'

  return (
    <div className={`chameleon-bg ${skinClass}`}>
      <div className="page-container" style={{ maxWidth: 840 }}>
        <div className="page-header" style={{ marginBottom: '28px' }}>
          <Link to="/" className="back-link" id="emotion-back-home">← 返回主页</Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '24px' }}>
              Emotion Analysis Agent
            </h2>
            {nlpResult && (
              <span style={{
                fontSize: '12px', fontWeight: 600, padding: '6px 12px', borderRadius: '20px',
                background: nlpResult.vad.valence < -0.3 ? 'rgba(239,68,68,0.12)' : nlpResult.vad.valence > 0.3 ? 'rgba(16,185,129,0.12)' : 'rgba(0,0,0,0.06)',
                color: nlpResult.vad.valence < -0.3 ? 'var(--danger)' : nlpResult.vad.valence > 0.3 ? 'var(--success)' : 'var(--text-muted)',
                border: `1px solid ${nlpResult.vad.valence < -0.3 ? 'rgba(239,68,68,0.1)' : nlpResult.vad.valence > 0.3 ? 'rgba(16,185,129,0.1)' : 'transparent'}`
              }}>
                当前人格：{nlpResult.persona}
              </span>
            )}
          </div>
        </div>

        {/* VAD 仪表盘 */}
        {nlpResult && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '16px', marginBottom: '20px' }}>
              <span>📊</span> 实时情绪
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
              {[
                { label: '效价 (Valence)', value: nlpResult.vad.valence, color: 'var(--primary)', desc: '情绪正负度 (左负右正)' },
                { label: '唤醒度 (Arousal)', value: nlpResult.vad.arousal, color: 'var(--warning)', desc: '情绪强度 (左低右高)' },
                { label: '支配度 (Dominance)', value: nlpResult.vad.dominance, color: 'var(--success)', desc: '掌控程度 (左低右高)' }
              ].map(dim => (
                <div key={dim.label} style={{ padding: '20px', borderRadius: '16px', background: 'var(--input-bg)', border: '1px solid var(--border-light)' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{dim.label}</div>
                  <div style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'var(--font-title)', color: dim.color, margin: '6px 0 2px' }}>
                    {dim.value >= 0 ? `+${dim.value.toFixed(2)}` : dim.value.toFixed(2)}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--text-light)', fontWeight: 500 }}>{dim.desc}</div>
                  
                  {/* Ctr-centered Visual Slider Track */}
                  <div style={{
                    position: 'relative',
                    height: '6px',
                    background: 'var(--border-medium)',
                    borderRadius: '3px',
                    marginTop: '16px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      position: 'absolute',
                      left: '50%',
                      width: `${Math.abs(dim.value) * 50}%`,
                      height: '100%',
                      background: dim.color,
                      transform: dim.value < 0 ? 'translateX(-100%)' : 'none',
                      borderRadius: '3px',
                      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
                    <div style={{
                      position: 'absolute',
                      left: '50%',
                      top: '0',
                      width: '2px',
                      height: '100%',
                      background: 'var(--text-light)',
                      opacity: 0.5
                    }} />
                  </div>
                </div>
              ))}
            </div>
            
            {history.length > 1 && (
              <div style={{ background: 'var(--input-bg)', borderRadius: '16px', padding: '20px 16px 12px 6px', border: '1px solid var(--border-light)', marginBottom: '16px' }}>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={history}>
                    <CartesianGrid stroke="var(--border-light)" strokeDasharray="3 3" />
                    <XAxis dataKey="time" tick={{ fontSize: 9, fill: 'var(--text-muted)', fontWeight: 500 }} />
                    <YAxis domain={[-1, 1]} tick={{ fontSize: 9, fill: 'var(--text-muted)', fontWeight: 500 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" name="Valence" dataKey="valence" stroke="var(--primary)" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="Arousal" dataKey="arousal" stroke="var(--warning)" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                    <Line type="monotone" name="Dominance" dataKey="dominance" stroke="var(--success)" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            
            {nlpResult.keywords?.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-muted)' }}>情感关键词：</span>
                {nlpResult.keywords.map(k => (
                  <span key={k} style={{ fontSize: '12px', fontWeight: 600, padding: '4px 12px', background: 'var(--primary-glow)', borderRadius: '20px', color: 'var(--primary)' }}>{k}</span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 聊天区 */}
        <div className="card">
          <div className="chat-area">
            {messages.length === 0 && (
              <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '60px 0', fontSize: '14.5px', fontWeight: 500 }}>
                💬 输入一句话试试吧，例如："今天又被老板骂了，明明不是我的错"
              </p>
            )}
            {messages.map((msg, i) => {
              const isPersonaSwitch = msg.role === 'reflection' && nlpResult

              return (
                <div key={i}>
                  {isPersonaSwitch && (
                    <PersonaCard
                      persona={nlpResult.persona}
                      detail={nlpResult.persona_detail}
                      emotion={nlpResult.emotion}
                    />
                  )}
                  {msg.role === 'reflection' ? (
                    <div className="reflection-bar" style={{ margin: '8px 0' }}>
                      🧠 情绪洞察：{msg.content}
                    </div>
                  ) : (
                    <>
                      {msg.thinkContent && (
                        <ThinkBox content={msg.thinkContent} defaultOpen={msg.isStreaming} />
                      )}
                      <div className={`message ${msg.role}`}>
                        {msg.content}
                        {msg.isStreaming && <span className="cursor-blink">▌</span>}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
            <div ref={chatEndRef} />
          </div>
          {/* 输入栏 */}
          <div style={{ display: 'flex', gap: '12px', padding: '20px 0 0', borderTop: '1px solid var(--border-light)' }}>
            <textarea
              id="emotion-chat-input"
              className="input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.ctrlKey && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="输入你想说的话，与 AI 倾诉..."
              rows={1}
              style={{ resize: 'none', flexGrow: 1 }}
            />
            <button className="btn btn-primary" id="emotion-chat-btn-send" onClick={handleSend} style={{ minWidth: '90px' }}>
              发送
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
