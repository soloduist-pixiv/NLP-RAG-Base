import { useState } from 'react'

const API = 'http://localhost:8000'

export default function EnglishWriting() {
  const [difficulty, setDifficulty] = useState('beginner')
  const [question, setQuestion] = useState(null)
  const [essay, setEssay] = useState('')
  const [gradeResult, setGradeResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const generateTopic = async () => {
    setLoading(true)
    setGradeResult(null)
    setEssay('')
    try {
      const res = await fetch(`${API}/api/english/writing/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulty })
      })
      const data = await res.json()
      setQuestion(data)
    } catch (e) {
      console.error('Failed to generate topic:', e)
    } finally { setLoading(false) }
  }

  const submitForGrade = async () => {
    if (!question || !essay.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/english/writing/grade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: question.topic, essay, difficulty })
      })
      const data = await res.json()
      setGradeResult(data)
    } catch (e) {
      console.error('Failed to grade:', e)
    } finally { setLoading(false) }
  }

  // Calculate live word count
  const getWordCount = (text) => {
    const cleanText = text.trim()
    if (!cleanText) return 0
    return cleanText.split(/\s+/).filter(Boolean).length
  }

  const wordCount = getWordCount(essay)

  return (
    <>
      {/* Control Panel */}
      <div className="card" style={{ display: 'flex', gap: '16px', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--text-muted)' }}>目标等级：</span>
          <select 
            className="input select-input" 
            id="writing-difficulty-select" 
            style={{ width: 'auto', padding: '10px 16px', height: '42px', fontSize: '13.5px' }} 
            value={difficulty} 
            onChange={e => setDifficulty(e.target.value)}
          >
            <option value="beginner">初级 (Beginner)</option>
            <option value="intermediate">中级 (Intermediate)</option>
            <option value="advanced">高级 (Advanced)</option>
          </select>
        </div>
        <button 
          className="btn btn-primary" 
          id="writing-btn-generate" 
          onClick={generateTopic} 
          disabled={loading} 
          style={{ height: '42px' }}
        >
          {loading ? '出题中...' : question ? '换一题' : 'AI 出题'}
        </button>
      </div>

      {/* Writing Prompt Card */}
      {question && (
        <div className="card" style={{ animation: 'message-fade-in 0.4s ease', padding: '32px' }}>
          <h3 style={{ 
            fontFamily: 'var(--font-title)', 
            fontWeight: 800, 
            fontSize: '20px', 
            color: 'var(--text)', 
            marginBottom: '12px',
            lineHeight: 1.4
          }}>
            {question.topic}
          </h3>
          
          {question.requirements && (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, padding: '6px 14px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '20px' }}>
                📝 题型：{question.requirements.type || '通用写作'}
              </span>
              <span style={{ fontSize: '11px', fontWeight: 700, padding: '6px 14px', background: 'rgba(214, 51, 108, 0.08)', color: 'var(--accent-pink)', borderRadius: '20px' }}>
                📏 建议字数：{question.requirements.word_count || '不限'}
              </span>
            </div>
          )}

          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <textarea 
              id="writing-textarea-essay" 
              className="input" 
              rows={10} 
              value={essay} 
              onChange={e => setEssay(e.target.value)} 
              placeholder="在这里写下你的英文作文..." 
              style={{ 
                resize: 'vertical', 
                minHeight: '220px', 
                lineHeight: 1.6, 
                paddingBottom: '36px' 
              }} 
            />
            {/* Word Count Badge */}
            <div style={{ 
              position: 'absolute', 
              bottom: '12px', 
              right: '16px', 
              fontSize: '11.5px', 
              fontWeight: 700, 
              color: 'var(--text-light)', 
              background: 'var(--input-bg)',
              padding: '2px 8px',
              borderRadius: '6px',
              border: '1px solid var(--border-light)',
              pointerEvents: 'none'
            }}>
              单词数: <span style={{ color: wordCount > 0 ? 'var(--primary)' : 'var(--text-light)' }}>{wordCount}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              id="writing-btn-submit" 
              className="btn btn-success" 
              onClick={submitForGrade} 
              disabled={loading || !essay.trim()}
            >
              {loading ? 'AI 批改中...' : '提交批改'}
            </button>
          </div>
        </div>
      )}

      {/* AI Correction Report */}
      {gradeResult && (
        <div className="card" style={{ 
          borderLeft: '4px solid var(--accent-pink)', 
          background: 'var(--card-bg)', 
          animation: 'message-fade-in 0.4s ease',
          padding: '32px'
        }}>
          <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '16.5px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>🎓</span> AI 智能批改报告
          </h3>
          <div style={{ 
            whiteSpace: 'pre-wrap', 
            fontSize: '14.5px', 
            lineHeight: 1.8, 
            color: 'var(--text)', 
            background: 'var(--input-bg)', 
            padding: '24px', 
            borderRadius: '16px', 
            border: '1px solid var(--border-medium)',
            boxShadow: 'inset 0 2px 8px rgba(0, 0, 0, 0.02)'
          }}>
            {gradeResult.feedback || JSON.stringify(gradeResult, null, 2)}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!question && !gradeResult && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '60px 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'float-title 3s ease-in-out infinite alternate' }}>✍️</div>
          <p style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-muted)' }}>选择难度目标，点击"AI出题"开始英文写作练习吧！</p>
        </div>
      )}
    </>
  )
}
