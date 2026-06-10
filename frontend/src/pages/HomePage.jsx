import { Link } from 'react-router-dom'
import { useState } from 'react'
import mainPageBg from '../assets/mainPage.jpg'

const waveStyles = [
  { animationDuration: '7.6s', animationDelay: '-1.0s' },
  { animationDuration: '11.4s', animationDelay: '-6.4s' },
  { animationDuration: '9.2s', animationDelay: '-4.2s' }
]

const cards = [
  {
    id: 'home-link-emotion',
    to: '/emotion',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    title: 'Emotion Analysis',
    subtitle: 'EMOTION AGENT',
    desc: 'Explore multi-dimensional emotional state graphs, sentiment logs, and daily diaries with conversational AI feedback.',
    isPink: true
  },
  {
    id: 'home-link-english',
    to: '/english',
    image: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=600&q=80',
    title: 'English Hub',
    subtitle: 'ENGLISH WRITING',
    desc: 'Enhance your writing skills with real-time AI corrections, grammar analysis, spelling challenges, and vocabulary builders.',
    isPink: false
  },
  {
    id: 'home-link-notes',
    to: '/notes',
    image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&w=600&q=80',
    title: 'Notes Explorer',
    subtitle: 'KNOWLEDGE BASE',
    desc: 'Manage and search through your personal markdown notes, course documents, and scientific literature indexing.',
    isPink: false
  }
]

// Generate bokeh warm floating lights that match the lights in mainPage.jpg
const bokehs = Array.from({ length: 20 }).map((_, i) => ({
  id: i,
  left: `${Math.random() * 100}%`,
  top: `${30 + Math.random() * 65}%`, // positioned where the golden lights shine
  size: 30 + Math.random() * 70, // soft large glow
  duration: 12 + Math.random() * 16,
  delay: Math.random() * -20,
  xOffset: -50 + Math.random() * 100,
  yOffset: -50 + Math.random() * 100
}))

// Generate slanting snowflakes falling from top-left to bottom-right
const snows = Array.from({ length: 120 }).map((_, i) => ({
  id: i,
  left: `${Math.random() * 130 - 30}%`, // wide spread left offset to handle drift
  size: 6 + Math.random() * 14,
  duration: 8 + Math.random() * 12,
  delay: Math.random() * -20,
  opacity: 0.25 + Math.random() * 0.7,
  slantX: 180 + Math.random() * 220, // drift distance to the right
  swayDuration: 3 + Math.random() * 5,
  swayOffset: 12 + Math.random() * 18,
  char: ['❄', '❅', '❆', '•'][Math.floor(Math.random() * 4)]
}))

export default function HomePage() {
  return (
    <div className="home-wrapper" style={{ overflow: 'hidden' }}>

      {/* Local Style Overrides to hide theme toggle and enforce stable premium dark-glass styling */}
      <style>{`
        .theme-toggle-btn {
          display: none !important;
        }
        .home-wrapper .interactive-card {
          background: rgba(10, 15, 30, 0.5) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          color: #e2e8f0 !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5) !important;
        }
        .home-wrapper .interactive-card:hover {
          background: rgba(10, 15, 30, 0.65) !important;
          border-color: rgba(129, 140, 248, 0.4) !important;
          box-shadow: 0 20px 45px rgba(129, 140, 248, 0.15) !important;
        }
        .home-wrapper .interactive-card-pink:hover {
          border-color: rgba(244, 63, 94, 0.4) !important;
          box-shadow: 0 20px 45px rgba(244, 63, 94, 0.15) !important;
        }
        .home-wrapper .home-card-title {
          color: #ffffff !important;
        }
        .home-wrapper .home-card-desc {
          color: #94a3b8 !important;
        }
        .home-wrapper .home-card-subtitle {
          color: #818cf8 !important;
        }
        .home-wrapper .interactive-card-pink .home-card-subtitle {
          color: #fb7185 !important;
        }
        .home-wrapper .home-card-action {
          color: #818cf8 !important;
          border-top: 1px solid rgba(255, 255, 255, 0.08) !important;
        }
        .home-wrapper .interactive-card-pink .home-card-action {
          color: #fb7185 !important;
        }
        @keyframes kenburns {
          0% { transform: scale(1.0); }
          50% { transform: scale(1.06) translate(1%, -1%); }
          100% { transform: scale(1.0); }
        }
        @keyframes float-bokeh {
          0% {
            transform: translate(0, 0) scale(1);
            opacity: 0.1;
          }
          50% {
            opacity: 0.4;
          }
          100% {
            transform: translate(var(--x-offset), var(--y-offset)) scale(1.1);
            opacity: 0.1;
          }
        }
        @keyframes slant-fall {
          0% {
            transform: translateY(-30px) translateX(0);
          }
          100% {
            transform: translateY(105vh) translateX(var(--slant-x));
          }
        }
        @keyframes slant-sway {
          0% { transform: translateX(calc(-1 * var(--sway-offset))) rotate(0deg); }
          100% { transform: translateX(var(--sway-offset)) rotate(180deg); }
        }
      `}</style>

      {/* Cinematic Ken Burns background image - lower brightness */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -3,
        overflow: 'hidden',
        background: '#04060b'
      }}>
        <div style={{
          width: '100%',
          height: '100%',
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.78)), url(${mainPageBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          animation: 'kenburns 36s ease-in-out infinite alternate',
          transformOrigin: 'center center',
          willChange: 'transform'
        }} />
      </div>

      {/* Custom Snowflakes falling from top-left to bottom-right */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -2,
        pointerEvents: 'none',
        overflow: 'hidden'
      }}>
        {snows.map(s => (
          <div
            key={s.id}
            style={{
              position: 'absolute',
              top: '-30px',
              left: s.left,
              fontSize: `${s.size}px`,
              color: 'rgba(255, 255, 255, 0.9)',
              textShadow: '0 0 6px rgba(255, 255, 255, 0.5)',
              opacity: s.opacity,
              animation: `slant-fall ${s.duration}s linear infinite`,
              animationDelay: `${s.delay}s`,
              '--slant-x': `${s.slantX}px`,
              willChange: 'transform'
            }}
          >
            <div
              style={{
                animation: `slant-sway ${s.swayDuration}s ease-in-out infinite alternate`,
                '--sway-offset': `${s.swayOffset}px`,
                display: 'inline-block'
              }}
            >
              {s.char}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Bokeh Golden Lights matching the image */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
        overflow: 'hidden'
      }}>
        {bokehs.map(b => (
          <div
            key={b.id}
            style={{
              position: 'absolute',
              left: b.left,
              top: b.top,
              width: `${b.size}px`,
              height: `${b.size}px`,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(253, 230, 138, 0.2) 0%, rgba(253, 224, 71, 0) 70%)',
              filter: 'blur(4px)',
              animation: `float-bokeh ${b.duration}s ease-in-out infinite alternate`,
              animationDelay: `${b.delay}s`,
              '--x-offset': `${b.xOffset}px`,
              '--y-offset': `${b.yOffset}px`,
              willChange: 'transform'
            }}
          />
        ))}
      </div>

      <div className="page-container" style={{ maxWidth: 960, paddingTop: '60px' }}>

        {/* Premium AI Status Badge */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px', animation: 'float-title 6s ease-in-out infinite alternate' }}>
          <span style={{
            fontSize: '14px',
            textTransform: 'uppercase',
            letterSpacing: '0.15em',
            padding: '6px 18px',
            borderRadius: '20px',
            background: 'rgba(15, 23, 42, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#818cf8',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backdropFilter: 'blur(10px)',
            WebkitBackdropFilter: 'blur(10px)',
            fontFamily: 'var(--font-cursive)'
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block', boxShadow: '0 0 8px var(--success)' }} />
            Yukino AI Agent Active
          </span>
        </div>

        <h1 className="gradient-title" style={{ marginTop: '0px', marginBottom: '16px', fontFamily: 'var(--font-cursive)', fontWeight: 'bold' }}>
          All-Stack Personal AI Platform
        </h1>

        <p className="subtitle" style={{ marginBottom: '64px', color: '#cbd5e1' }}>
          雪ノ下 雪乃
        </p>

        <div className="home-card-grid">
          {cards.map((card, i) => (
            <Link to={card.to} key={card.to} id={card.id} className="card-link">
              <div
                className={`interactive-card home-card-wave ${card.isPink ? 'interactive-card-pink' : ''} home-card`}
                style={{
                  animationDuration: waveStyles[i].animationDuration,
                  animationDelay: waveStyles[i].animationDelay
                }}
              >
                <div className="home-card-img-wrapper">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="card-image"
                  />
                </div>

                <h2 className="home-card-title" style={{ fontFamily: 'var(--font-cursive)', fontSize: '26px' }}>
                  {card.title}
                </h2>

                <div className="home-card-subtitle" style={{ fontFamily: 'var(--font-cursive)', fontSize: '15px' }}>
                  {card.subtitle}
                </div>

                <p className="home-card-desc" style={{ fontFamily: 'var(--font-cursive)', fontSize: '15px', lineHeight: '1.4' }}>
                  {card.desc}
                </p>

                <div className="home-card-action" style={{ fontFamily: 'var(--font-cursive)', fontSize: '16px' }}>
                  <span>Start</span>
                  <span className="arrow">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}



