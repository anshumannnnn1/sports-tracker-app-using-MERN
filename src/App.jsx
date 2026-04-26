import { useState, useEffect } from 'react'
import './App.css'

const API = 'http://localhost:5000/api/workouts'

const SPORTS = [
  { name: 'Running',         met: 9.8, emoji: '🏃' },
  { name: 'Cycling',         met: 7.5, emoji: '🚴' },
  { name: 'Swimming',        met: 8.3, emoji: '🏊' },
  { name: 'Football',        met: 7.0, emoji: '⚽' },
  { name: 'Basketball',      met: 6.5, emoji: '🏀' },
  { name: 'Tennis',          met: 7.3, emoji: '🎾' },
  { name: 'Badminton',       met: 5.5, emoji: '🏸' },
  { name: 'Cricket',         met: 4.8, emoji: '🏏' },
  { name: 'Yoga',            met: 3.0, emoji: '🧘' },
  { name: 'Weight Training', met: 5.0, emoji: '🏋️' },
  { name: 'Walking',         met: 3.5, emoji: '🚶' },
  { name: 'Hiking',          met: 6.0, emoji: '🥾' },
]

const WEIGHT_KG      = 70
const DAILY_CAL_GOAL = 500
const DAILY_MIN_GOAL = 45

function calcCal(met, minutes) {
  return Math.round((met * WEIGHT_KG * minutes) / 60)
}

function getTodayKey() {
  return new Date().toDateString()
}

function StatCard({ label, value, unit, accent }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <span className="stat-value" style={accent ? { color: accent } : {}}>
        {value}
      </span>
      <span className="stat-unit">{unit}</span>
    </div>
  )
}

function GoalBar({ label, current, goal, color }) {
  const pct = Math.min(100, Math.round((current / goal) * 100))
  return (
    <div className="goal-bar-row">
      <span className="goal-bar-label">{label}</span>
      <div className="goal-bar-track">
        <div className="goal-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="goal-bar-pct">{pct}%</span>
    </div>
  )
}

export default function App() {
  const [sport, setSport]       = useState(SPORTS[0].name)
  const [duration, setDuration] = useState(30)
  const [log, setLog]           = useState([])
  const [tab, setTab]           = useState('log')
  const [pulse, setPulse]       = useState(false)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [saving, setSaving]     = useState(false)

  useEffect(() => {
    fetch(API)
      .then(r => {
        if (!r.ok) throw new Error(`Server error ${r.status} — is your backend running?`)
        return r.json()
      })
      .then(data => { setLog(data); setLoading(false) })
      .catch(err  => { setError(err.message); setLoading(false) })
  }, [])

  const todayLog = log.filter(e => e.day === getTodayKey())
  const totalCal = todayLog.reduce((s, e) => s + e.cal, 0)
  const totalMin = todayLog.reduce((s, e) => s + e.dur, 0)

  async function handleAdd() {
    const s   = SPORTS.find(x => x.name === sport)
    const dur = Math.max(1, parseInt(duration) || 1)
    const entry = {
      sport: s.name,
      emoji: s.emoji,
      dur,
      cal: calcCal(s.met, dur),
      day: getTodayKey(),
      ts:  Date.now(),
    }
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(API, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(entry),
      })
      if (!res.ok) throw new Error(`Save failed: ${res.status}`)
      const saved = await res.json()
      setLog(prev => [saved, ...prev])
      setPulse(true)
      setTimeout(() => setPulse(false), 600)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleRemove(id) {
    setLog(prev => prev.filter(e => (e._id ?? e.id) !== id))
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`Delete failed: ${res.status}`)
    } catch (err) {
      setError(err.message)
      fetch(API).then(r => r.json()).then(setLog)
    }
  }

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key     = d.toDateString()
    const entries = log.filter(e => e.day === key)
    return {
      label:   d.toLocaleDateString('en-IN', { weekday: 'short' }),
      cal:     entries.reduce((s, e) => s + e.cal, 0),
      isToday: key === getTodayKey(),
    }
  })
  const maxCal = Math.max(...weekDays.map(d => d.cal), 1)

  const previewCal = calcCal(
    SPORTS.find(s => s.name === sport)?.met ?? 5,
    parseInt(duration) || 0
  )

  return (
    <>
      <section id="center">
        <div className="tracker-hero">
          <h1 className="tracker-title">
            Sport <span>Tracker</span>
          </h1>
          <p className="tracker-sub">Log your workouts · Hit your goals</p>
        </div>

        {error && (
          <div className="error-banner">
            ⚠ {error}
            <button className="error-close" onClick={() => setError(null)}>✕</button>
          </div>
        )}

        <div className={`stats-grid ${pulse ? 'pulse' : ''}`}>
          <StatCard label="Calories"    value={totalCal}        unit="kcal burned"       accent="var(--neon)"  />
          <StatCard label="Active time" value={totalMin}        unit="minutes"           accent="var(--blue)"  />
          <StatCard label="Sessions"    value={todayLog.length} unit="today"                                   />
          <StatCard
            label="Cal goal"
            value={`${Math.min(100, Math.round((totalCal / DAILY_CAL_GOAL) * 100))}%`}
            unit={`of ${DAILY_CAL_GOAL} kcal`}
            accent="var(--neon)"
          />
        </div>

        <div className="goals-card">
          <GoalBar label="Calories" current={totalCal} goal={DAILY_CAL_GOAL} color="var(--neon)"  />
          <GoalBar label="Minutes"  current={totalMin} goal={DAILY_MIN_GOAL} color="var(--blue)"  />
        </div>

        <div className="add-card">
          <h2 className="add-card-title">Log a workout</h2>
          <div className="add-row">
            <select
              value={sport}
              onChange={e => setSport(e.target.value)}
              className="sport-select"
              disabled={saving}
            >
              {SPORTS.map(s => (
                <option key={s.name} value={s.name}>
                  {s.emoji} {s.name}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="1"
              max="600"
              value={duration}
              onChange={e => setDuration(e.target.value)}
              className="dur-input"
              placeholder="Min"
              disabled={saving}
            />
            <button
              type="button"
              className="counter"
              onClick={handleAdd}
              disabled={saving}
            >
              {saving ? 'Saving…' : 'Add +'}
            </button>
          </div>
          {duration > 0 && (
            <p className="cal-preview">
              ≈ <strong>{previewCal}</strong> kcal for {duration} min of {sport}
            </p>
          )}
        </div>
      </section>

      <div className="ticks" />

      <section id="next-steps">
        <div id="docs">
          <h2>Activity</h2>
          <p>Your workout history</p>

          <div className="tab-row">
            <button
              type="button"
              className={`tab-btn ${tab === 'log' ? 'active' : ''}`}
              onClick={() => setTab('log')}
            >
              Today's log
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'week' ? 'active' : ''}`}
              onClick={() => setTab('week')}
            >
              This week
            </button>
          </div>

          {loading && <p className="empty-state">Loading from database…</p>}

          {!loading && tab === 'log' && (
            todayLog.length === 0
              ? <p className="empty-state">No workouts yet — log one above</p>
              : (
                <ul className="log-list">
                  {todayLog.map(e => (
                    <li key={e._id ?? e.id} className="log-item">
                      <span className="log-emoji">{e.emoji}</span>
                      <div className="log-info">
                        <span className="log-sport">{e.sport}</span>
                        <span className="log-meta">{e.dur} min · {e.cal} kcal</span>
                      </div>
                      <button
                        type="button"
                        className="remove-btn"
                        onClick={() => handleRemove(e._id ?? e.id)}
                        aria-label={`Remove ${e.sport}`}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )
          )}

          {!loading && tab === 'week' && (
            <div className="week-chart">
              {weekDays.map((d, i) => (
                <div key={i} className={`week-col ${d.isToday ? 'today' : ''}`}>
                  <span className="week-cal">{d.cal > 0 ? d.cal : ''}</span>
                  <div className="week-bar-wrap">
                    <div
                      className="week-bar"
                      style={{ height: `${Math.round((d.cal / maxCal) * 100)}%` }}
                    />
                  </div>
                  <span className="week-label">{d.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div id="social">
          <h2>Sports</h2>
          <p>Tap to select</p>
          <ul className="sport-grid">
            {SPORTS.map(s => (
              <li key={s.name}>
                <button
                  type="button"
                  className={`sport-chip ${sport === s.name ? 'selected' : ''}`}
                  onClick={() => setSport(s.name)}
                >
                  <span className="chip-emoji">{s.emoji}</span>
                  <span className="chip-name">{s.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="ticks" />
      <section id="spacer" />
    </>
  )
}