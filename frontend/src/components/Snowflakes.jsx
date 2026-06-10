import { useState } from 'react'

export default function Snowflakes() {
  const [snowflakes] = useState(() => {
    // Generate 50 snowflakes with different sizes, symbols, speed, and opacity
    return Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: 8 + Math.random() * 14, // 8px to 22px
      duration: 8 + Math.random() * 12, // falling time
      delay: Math.random() * -20, // negative delay so snowflakes are already on screen at load
      opacity: 0.3 + Math.random() * 0.6, // varied transparency
      swayDuration: 3 + Math.random() * 4, // sway frequency
      swayOffset: 15 + Math.random() * 25, // sway distance
      char: ['❄', '❅', '❆', '•'][Math.floor(Math.random() * 4)] // diverse flake symbols
    }))
  })

  return (
    <div className="snowflake-container" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: 0
    }}>
      <style>{`
        @keyframes snow-fall {
          0% { transform: translateY(-20px); }
          100% { transform: translateY(105vh); }
        }
        @keyframes snow-sway {
          0% { transform: translateX(calc(-1 * var(--snow-sway-offset, 20px))) rotate(0deg); }
          100% { transform: translateX(var(--snow-sway-offset, 20px)) rotate(360deg); }
        }
      `}</style>
      {snowflakes.map(s => (
        <div
          key={s.id}
          style={{
            position: 'absolute',
            top: '-30px',
            left: s.left,
            fontSize: `${s.size}px`,
            color: 'rgba(255, 255, 255, 0.95)',
            textShadow: '0 0 6px rgba(255, 255, 255, 0.6)',
            opacity: s.opacity,
            animation: `snow-fall ${s.duration}s linear infinite`,
            animationDelay: `${s.delay}s`,
            willChange: 'transform'
          }}
        >
          <div
            style={{
              animation: `snow-sway ${s.swayDuration}s ease-in-out infinite alternate`,
              '--snow-sway-offset': `${s.swayOffset}px`,
              display: 'inline-block'
            }}
          >
            {s.char}
          </div>
        </div>
      ))}
    </div>
  )
}
