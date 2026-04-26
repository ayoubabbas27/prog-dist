import { useState, useEffect } from 'react'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(target: Date): TimeLeft {
  const diff = target.getTime() - Date.now()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export default function Countdown() {
  const target = new Date('2026-09-15T09:00:00')
  const [time, setTime] = useState<TimeLeft>(getTimeLeft(target))

  useEffect(() => {
    const timer = setInterval(() => setTime(getTimeLeft(target)), 1000)
    return () => clearInterval(timer)
  }, [])

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="countdown-bar">
      <div className="container">
        <div className="countdown-inner">
          <span className="countdown-label">Event Starts In</span>
          <div className="countdown-timer">
            <div className="countdown-item">
              <div className="countdown-num">{pad(time.days)}</div>
              <div className="countdown-unit">Days</div>
            </div>
            <span className="countdown-sep">:</span>
            <div className="countdown-item">
              <div className="countdown-num">{pad(time.hours)}</div>
              <div className="countdown-unit">Hours</div>
            </div>
            <span className="countdown-sep">:</span>
            <div className="countdown-item">
              <div className="countdown-num">{pad(time.minutes)}</div>
              <div className="countdown-unit">Mins</div>
            </div>
            <span className="countdown-sep">:</span>
            <div className="countdown-item">
              <div className="countdown-num">{pad(time.seconds)}</div>
              <div className="countdown-unit">Secs</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
