import { useState, useRef, useCallback } from 'react'

/**
 * Parse raw LLM output, separating <think>...</think> from visible content.
 */
function parseThink(raw) {
  const thinkRegex = /<think>([\s\S]*?)<\/think>/g
  let thinkContent = ''
  let match
  while ((match = thinkRegex.exec(raw)) !== null) {
    thinkContent += match[1]
  }
  const content = raw.replace(/<think>[\s\S]*?<\/think>/g, '')
  return { content, thinkContent }
}

/**
 * WebSocket 双通道 hook
 */
export default function useWebSocket(url, sessionId) {
  const [connected, setConnected] = useState(false)
  const [nlpResult, setNlpResult] = useState(null)
  const [messages, setMessages] = useState([])
  const wsRef = useRef(null)
  const sessionRef = useRef(sessionId)

  const connect = useCallback(() => {
    const wsUrl = sessionRef.current
      ? `${url}?session_id=${encodeURIComponent(sessionRef.current)}`
      : url
    const ws = new WebSocket(wsUrl)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => setConnected(false)

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data)

      switch (data.type) {
        case 'nlp_result':
          setNlpResult({
            vad: data.vad,
            emotion: data.emotion,
            persona: data.persona,
            persona_detail: data.persona_detail,
            keywords: data.keywords,
            reflection: data.reflection
          })
          setMessages(prev => [...prev, {
            role: 'reflection',
            content: data.reflection,
            persona: data.persona
          }])
          break

        case 'llm_token':
          setMessages(prev => {
            const last = prev[prev.length - 1]
            if (last && last.role === 'ai' && last.isStreaming) {
              const raw = (last._raw || '') + data.token
              const { content, thinkContent } = parseThink(raw)
              const updated = [...prev]
              updated[updated.length - 1] = {
                ...last,
                _raw: raw,
                content,
                thinkContent
              }
              return updated
            } else {
              const { content, thinkContent } = parseThink(data.token)
              return [...prev, {
                role: 'ai',
                _raw: data.token,
                content,
                thinkContent,
                isStreaming: true
              }]
            }
          })
          break

        case 'llm_done':
          setMessages(prev => {
            const last = prev[prev.length - 1]
            if (last && last.role === 'ai') {
              const updated = [...prev]
              updated[updated.length - 1] = {
                ...last,
                isStreaming: false,
                _raw: undefined
              }
              return updated
            }
            return prev
          })
          break

        case 'session':
          if (data.session_id && !sessionRef.current) {
            sessionRef.current = data.session_id
            try {
              localStorage.setItem('emotion_session_id', data.session_id)
            } catch (_) {}
          }
          break

        case 'error':
          console.error('Server error:', data.message)
          break

        default:
          break
      }
    }

    ws.onerror = (e) => console.error('WebSocket error:', e)
  }, [url])

  const send = useCallback((text) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      setMessages(prev => [...prev, { role: 'user', content: text }])
      wsRef.current.send(JSON.stringify({
        type: 'user_message',
        content: text,
        timestamp: Date.now() / 1000
      }))
    }
  }, [])

  const startConnect = useCallback(() => {
    if (!wsRef.current || wsRef.current.readyState === WebSocket.CLOSED) {
      connect()
    }
  }, [connect])

  return { nlpResult, messages, send, connected, startConnect }
}
