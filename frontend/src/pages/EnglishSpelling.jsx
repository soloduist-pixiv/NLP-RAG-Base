import { useState, useRef, useEffect, useCallback } from 'react'

const API = 'http://localhost:8000'

export default function EnglishSpelling() {
  const [word, setWord] = useState(null)
  const [letters, setLetters] = useState([])
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const inputRefs = useRef([])

  const [uploadEn, setUploadEn] = useState('')
  const [uploadZh, setUploadZh] = useState('')
  const [uploadMsg, setUploadMsg] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [showUpload, setShowUpload] = useState(false)

  useEffect(() => {
    inputRefs.current = inputRefs.current.slice(0, word?.length || 0)
  }, [word])

  const fetchWord = async () => {
    setResult(null)
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/english/spelling/question`)
      const data = await res.json()
      setWord(data)
      setLetters(new Array(data.length).fill(''))
      setTimeout(() => inputRefs.current[0]?.focus(), 100)
    } catch (e) {
      console.error('Failed to fetch word:', e)
    } finally {
      setLoading(false)
    }
  }

  const handleLetterChange = (index, value) => {
    if (result) return
    const char = value.slice(-1).toLowerCase()
    if (!/^[a-z]?$/i.test(char)) return
    const next = [...letters]
    next[index] = char
    setLetters(next)
    if (char && index < letters.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !letters[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === 'ArrowRight' && index < letters.length - 1) {
      inputRefs.current[index + 1]?.focus()
    }
    if (e.key === 'Enter') {
      checkAnswer(letters.join(''))
    }
  }

  const checkAnswer = useCallback(async (answer) => {
    if (!word || !answer || answer.length < word.length) return
    try {
      const res = await fetch(`${API}/api/english/spelling/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: word.id, answer })
      })
      const data = await res.json()
      setResult(data)
    } catch (e) {
      console.error('Failed to check:', e)
    }
  }, [word])

  useEffect(() => {
    if (letters.length && letters.every(l => l) && !result) {
      checkAnswer(letters.join(''))
    }
  }, [letters, result, checkAnswer])

  const handleUpload = async () => {
    if (!uploadEn.trim() || !uploadZh.trim()) return
    setUploading(true)
    setUploadMsg(null)
    try {
      const res = await fetch(`${API}/api/english/spelling/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ en: uploadEn.trim(), zh: uploadZh.trim() })
      })
      const data = await res.json()
      setUploadMsg(data)
      if (data.ok) {
        setUploadEn('')
        setUploadZh('')
      }
    } catch {
      setUploadMsg({ ok: false, message: '上传失败，请检查网络连接' })
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      {/* Top Action Bar */}
      <div className="card" style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '20px 32px' }}>
        <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-muted)' }}>
          词库：{word ? `${word.total} 个单词` : '已准备就绪'}
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button 
            className="btn btn-outline" 
            id="spelling-btn-toggle-upload" 
            onClick={() => setShowUpload(!showUpload)} 
            style={{ height: '42px', fontSize: '13.5px' }}
          >
            {showUpload ? '收起面板' : '+ 新增单词'}
          </button>
          <button 
            className="btn btn-primary" 
            id="spelling-btn-fetch" 
            onClick={fetchWord} 
            disabled={loading} 
            style={{ height: '42px' }}
          >
            {loading ? '获取中...' : word ? '换一个' : '开始练习'}
          </button>
        </div>
      </div>

      {/* Upload Drawer Panel */}
      {showUpload && (
        <div className="card" style={{ padding: '24px 32px', animation: 'message-fade-in 0.3s ease' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ flex: 1, minWidth: '160px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>英文单词</label>
              <input
                className="input"
                id="spelling-upload-en"
                value={uploadEn}
                onChange={e => setUploadEn(e.target.value)}
                placeholder="例如: serendipity"
                onKeyDown={e => e.key === 'Enter' && handleUpload()}
                style={{ height: '42px' }}
              />
            </div>
            <div style={{ flex: 2, minWidth: '220px' }}>
              <label style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>中文释义</label>
              <input
                className="input"
                id="spelling-upload-zh"
                value={uploadZh}
                onChange={e => setUploadZh(e.target.value)}
                placeholder="例如: 意外发现美好事物的能力"
                onKeyDown={e => e.key === 'Enter' && handleUpload()}
                style={{ height: '42px' }}
              />
            </div>
            <button
              className="btn btn-success"
              id="spelling-btn-upload"
              onClick={handleUpload}
              disabled={uploading || !uploadEn.trim() || !uploadZh.trim()}
              style={{ height: '42px', whiteSpace: 'nowrap' }}
            >
              {uploading ? '上传中...' : '添加到词库'}
            </button>
          </div>
          {uploadMsg && (
            <div style={{
              marginTop: '16px',
              padding: '12px 16px',
              borderRadius: '10px',
              fontSize: '13.5px',
              fontWeight: 600,
              background: uploadMsg.ok ? 'var(--success-bg)' : 'var(--danger-bg)',
              color: uploadMsg.ok ? 'var(--success)' : 'var(--danger)',
              border: `1px solid ${uploadMsg.ok ? 'var(--success-border)' : 'var(--danger-border)'}`
            }}>
              {uploadMsg.message}
            </div>
          )}
        </div>
      )}

      {/* Target Word Practice Card */}
      {word && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 32px' }}>
          <div style={{ fontSize: '30px', fontWeight: 800, color: 'var(--text)', marginBottom: '8px', letterSpacing: '-0.02em' }}>
            {word.chinese}
          </div>
          <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '32px' }}>
            {word.length} 个字母
          </p>
          
          <div className="spelling-tiles-container">
            {letters.map((char, i) => {
              const tileClass = result 
                ? result.correct ? 'correct' : 'incorrect'
                : ''
              return (
                <input
                  key={i}
                  ref={el => { inputRefs.current[i] = el }}
                  type="text"
                  maxLength={1}
                  value={char}
                  className={`spelling-tile ${tileClass}`}
                  onChange={e => handleLetterChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  disabled={!!result}
                />
              )
            })}
          </div>
        </div>
      )}

      {/* Grade Result Card */}
      {result && (
        <div id="spelling-result-card" className={`card result-card ${result.correct ? 'correct' : 'wrong'}`} style={{ padding: '24px 32px', textAlign: 'center' }}>
          {result.correct ? (
            <div>
              <p className="result-correct" style={{ fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <span>🎉</span> 拼写完全正确！
              </p>
              <p style={{ marginTop: '8px', fontSize: '15px', color: 'var(--text-muted)' }}>
                Excellent! The correct spelling is <strong style={{ fontSize: '20px', color: 'var(--success)', letterSpacing: '0.02em' }}>{result.answer}</strong>
              </p>
            </div>
          ) : (
            <div>
              <p className="result-wrong" style={{ fontSize: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                <span>❌</span> 拼写有误，再接再厉
              </p>
              <p style={{ marginTop: '12px', fontSize: '14.5px', color: 'var(--text-muted)' }}>
                正确拼写是：<strong style={{ fontSize: '24px', color: 'var(--danger)', letterSpacing: '0.04em' }}>{result.answer}</strong>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!word && !result && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '60px 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'float-title 3s ease-in-out infinite alternate' }}>🔤</div>
          <p style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-muted)' }}>点击"开始练习"以获取一个随机的单词词汇并拼写！</p>
        </div>
      )}
    </>
  )
}
