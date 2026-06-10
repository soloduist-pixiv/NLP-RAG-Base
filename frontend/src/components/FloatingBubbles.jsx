import { useState } from 'react'

export default function FloatingBubbles() {
  const [bubbles] = useState(() => {
    // Generate 150 large and small soft glassmorphism floating bubbles for a dense, rich layering effect
    return Array.from({ length: 150 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: 20 + Math.random() * 80, // size in pixels, e.g. 20px to 100px
      duration: 12 + Math.random() * 20, // rise speed
      delay: Math.random() * -30, // negative delay so they start immediately
      swayDuration: 3 + Math.random() * 5, // sway period
      swayOffset: 15 + Math.random() * 35, // sway offset
    }))
  })

  return (
    <div className="floating-qipao-container">
      {bubbles.map(b => (
        <div
          key={b.id}
          className="qipao-rise-wrapper"
          style={{
            left: b.left,
            animation: `rise ${b.duration}s linear infinite`,
            animationDelay: `${b.delay}s`,
          }}
        >
          <div
            className="qipao-sway-wrapper"
            style={{
              animation: `sway ${b.swayDuration}s ease-in-out infinite alternate`,
              '--sway-offset': `${b.swayOffset}px`
            }}
          >
            {/* Opaque CSS Glassmorphism Bubble */}
            <div
              className="glass-bubble-item"
              style={{
                width: `${b.size}px`,
                height: `${b.size}px`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
