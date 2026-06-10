import { useState } from 'react'

const API = 'http://localhost:8000'

export default function EnglishTranslate() {
  const [mode, setMode] = useState('generate') // 'generate' or 'grade'
  const [difficulty, setDifficulty] = useState('beginner')
  const [direction, setDirection] = useState('cn2en')
  
  // For AI generated question
  const [question, setQuestion] = useState(null)
  
  // For custom/free grading mode
  const [customSource, setCustomSource] = useState('')
  
  const [userAnswer, setUserAnswer] = useState('')
  const [gradeResult, setGradeResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const generateQuestion = async () => {
    setLoading(true)
    setGradeResult(null)
    setUserAnswer('')
    try {
      const res = await fetch(`${API}/api/english/translate/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ difficulty, direction })
      })
      const data = await res.json()
      setQuestion(data)
    } catch (e) {
      console.error('Failed to generate question:', e)
    } finally { setLoading(false) }
  }

  const submitForGrade = async () => {
    const sourceText = mode === 'generate' ? question?.source : customSource
    if (!sourceText || !userAnswer.trim()) return
    
    setLoading(true)
    try {
      const res = await fetch(`${API}/api/english/translate/grade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: sourceText,
          student_answer: userAnswer,
          difficulty,
          direction
        })
      })
      const data = await res.json()
      setGradeResult(data)
    } catch (e) {
      console.error('Failed to grade:', e)
    } finally { setLoading(false) }
  }

  const handleModeChange = (newMode) => {
    setMode(newMode)
    setGradeResult(null)
    setUserAnswer('')
    setQuestion(null)
    setCustomSource('')
  }

  return (
    <>
      {/* Control Panel Card */}
      <div className="card" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="segmented-control" id="translate-mode-select">
            <button 
              className={`segment-btn ${mode === 'generate' ? 'active' : ''}`} 
              onClick={() => handleModeChange('generate')}
            >
              AI 出题
            </button>
            <button 
              className={`segment-btn ${mode === 'grade' ? 'active' : ''}`} 
              onClick={() => handleModeChange('grade')}
            >
              自由批改
            </button>
          </div>
          
          <select 
            className="input select-input" 
            id="translate-difficulty-select" 
            style={{ width: 'auto', padding: '10px 16px', height: '42px', fontSize: '13.5px' }} 
            value={difficulty} 
            onChange={e => setDifficulty(e.target.value)}
          >
            <option value="beginner">初级 (Beginner)</option>
            <option value="intermediate">中级 (Intermediate)</option>
            <option value="advanced">高级 (Advanced)</option>
          </select>
          
          <select 
            className="input select-input" 
            id="translate-direction-select" 
            style={{ width: 'auto', padding: '10px 16px', height: '42px', fontSize: '13.5px' }} 
            value={direction} 
            onChange={e => setDirection(e.target.value)}
          >
            <option value="cn2en">中文 → 英文</option>
            <option value="en2cn">英文 → 中文</option>
          </select>
        </div>
        
        {mode === 'generate' && (
          <button 
            className="btn btn-primary" 
            id="translate-btn-generate" 
            onClick={generateQuestion} 
            disabled={loading} 
            style={{ height: '42px' }}
          >
            {loading ? '出题中...' : question ? '换一题' : 'AI 出题'}
          </button>
        )}
      </div>

      {/* AI Generated Question Section */}
      {mode === 'generate' && question && (
        <div className="card" style={{ animation: 'message-fade-in 0.4s ease' }}>
          <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '14.5px', color: 'var(--text-muted)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>✍️</span> 翻译题目 ({direction === 'cn2en' ? '中译英' : '英译中'})
          </h3>
          <p style={{ 
            fontSize: '18px', 
            fontWeight: 700, 
            lineHeight: 1.6, 
            marginBottom: '20px', 
            color: 'var(--text)', 
            padding: '20px', 
            background: 'var(--primary-glow)', 
            borderRadius: '16px', 
            borderLeft: '4px solid var(--primary)' 
          }}>
            {question.source}
          </p>
          <textarea 
            id="translate-textarea-answer" 
            className="input" 
            rows={4} 
            value={userAnswer} 
            onChange={e => setUserAnswer(e.target.value)} 
            placeholder={direction === 'cn2en' ? '请输入你的英文翻译...' : '请输入你的中文翻译...'} 
            style={{ resize: 'vertical', minHeight: '120px', lineHeight: 1.6, marginBottom: '20px' }} 
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              id="translate-btn-submit" 
              className="btn btn-success" 
              onClick={submitForGrade} 
              disabled={loading || !userAnswer.trim()}
            >
              {loading ? 'AI 批改中...' : '提交批改'}
            </button>
          </div>
        </div>
      )}

      {/* Free Grading Mode Section */}
      {mode === 'grade' && (
        <div className="card" style={{ animation: 'message-fade-in 0.4s ease' }}>
          <h3 style={{ fontFamily: 'var(--font-title)', fontWeight: 700, fontSize: '14.5px', color: 'var(--text-muted)', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span>📝</span> 自由批改模式
          </h3>
          
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
              原文句段 (Source Text)
            </label>
            <textarea 
              className="input" 
              rows={2}
              value={customSource}
              onChange={e => setCustomSource(e.target.value)}
              placeholder="请输入你想练习的源句子段（例如：'今天天气真好' 或 'What a beautiful day'）"
              style={{ resize: 'vertical', minHeight: '70px', lineHeight: 1.6 }}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
              你的翻译 (Your Translation)
            </label>
            <textarea 
              id="translate-textarea-answer-custom"
              className="input" 
              rows={4} 
              value={userAnswer} 
              onChange={e => setUserAnswer(e.target.value)} 
              placeholder={direction === 'cn2en' ? '请输入你的英文翻译...' : '请输入你的中文翻译...'} 
              style={{ resize: 'vertical', minHeight: '120px', lineHeight: 1.6 }} 
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button 
              id="translate-btn-submit-custom" 
              className="btn btn-success" 
              onClick={submitForGrade} 
              disabled={loading || !customSource.trim() || !userAnswer.trim()}
            >
              {loading ? 'AI 批改中...' : '提交批改'}
            </button>
          </div>
        </div>
      )}

      {/* AI Correction Report Card */}
      {gradeResult && (
        <div className="card" style={{ 
          borderLeft: '4px solid var(--primary)', 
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
      {((mode === 'generate' && !question) || (mode === 'grade' && !customSource && !userAnswer)) && !gradeResult && (
        <div className="card" style={{ textAlign: 'center', color: 'var(--text-light)', padding: '60px 0' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px', animation: 'float-title 3s ease-in-out infinite alternate' }}>📖</div>
          <p style={{ fontSize: '14.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
            {mode === 'generate' ? '选择难度和翻译方向，点击"AI出题"开始翻译练习吧！' : '在上方卡片输入源句段及你的翻译，点击"提交批改"获取智能分析报告！'}
          </p>
        </div>
      )}
    </>
  )
}
