import { useState } from 'react'
import { Link } from 'react-router-dom'
import EnglishTranslate from './EnglishTranslate'
import EnglishWriting from './EnglishWriting'
import EnglishSpelling from './EnglishSpelling'
import EnglishChat from './EnglishChat'

const TABS = [
  { key: 'translate', label: '翻译练习', Icon: '📖' },
  { key: 'writing', label: '写作练习', Icon: '✍️' },
  { key: 'spelling', label: '单词拼写', Icon: '🔤' },
  { key: 'chat', label: '英语对话', Icon: '💬' },
]

export default function EnglishHub() {
  const [activeTab, setActiveTab] = useState('translate')

  const renderContent = () => {
    switch (activeTab) {
      case 'translate': return <EnglishTranslate />
      case 'writing': return <EnglishWriting />
      case 'spelling': return <EnglishSpelling />
      case 'chat': return <EnglishChat />
      default: return null
    }
  }

  return (
    <div className="page-container" style={{ maxWidth: 780 }}>
      <div className="page-header">
        <Link to="/" className="back-link" id="english-back-home">← 返回主页</Link>
        <h2 style={{ fontFamily: 'var(--font-title)', fontWeight: 800, fontSize: '24px' }}>
          英语学习
        </h2>
      </div>

      <div className="hub-tabs-container">
        {TABS.map(tab => (
          <button
            key={tab.key}
            id={`english-tab-${tab.key}`}
            className={`hub-tab-btn ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <span style={{ fontSize: '16px' }}>{tab.Icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="hub-content-wrapper" style={{ animation: 'message-fade-in 0.4s ease' }}>
        {renderContent()}
      </div>
    </div>
  )
}
