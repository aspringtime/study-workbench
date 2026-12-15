import { formatClock } from '@shared/dates'
import { MODE_LABEL, useTimer, type TimerMode } from '../lib/timer'
import { cn } from '../lib/ui'
import { IconPause, IconPlay, IconRotate, IconSkip } from './icons'

const MODES: TimerMode[] = ['focus', 'short', 'long']

const SIZE = 172
const R = 72
const C = 2 * Math.PI * R
const TICKS = 60

export function TimerCard() {
  const { state, start, pause, reset, skip, setMode, attachTask } = useTimer()
  const ratio = state.total > 0 ? Math.min(1, Math.max(0, state.left / state.total)) : 0
  const isBreak = state.mode !== 'focus'
  // 进度弧终点：SVG 里 0 弧度在 3 点钟方向，整体再被 CSS 转 -90°
  const angle = 2 * Math.PI * ratio
  const kx = SIZE / 2 + R * Math.cos(angle)
  const ky = SIZE / 2 + R * Math.sin(angle)

  return (
    <div className="card timer-card">
      <div className={cn('timer-ring', isBreak && 'break')}>
        <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          <defs>
            <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#5eead4" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>

          <g className="ring-ticks">
            {Array.from({ length: TICKS }, (_, i) => {
              const a = (i / TICKS) * 2 * Math.PI
              const major = i % 5 === 0
              const r1 = R + 10
              const r2 = R + (major ? 15 : 13)
              return (
                <line
                  key={i}
                  x1={SIZE / 2 + r1 * Math.cos(a)}
                  y1={SIZE / 2 + r1 * Math.sin(a)}
                  x2={SIZE / 2 + r2 * Math.cos(a)}
                  y2={SIZE / 2 + r2 * Math.sin(a)}
                  stroke="currentColor"
                  strokeWidth={major ? 1.6 : 1}
                  strokeLinecap="round"
                  opacity={major ? 0.5 : 0.22}
                />
              )
            })}
          </g>

          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} className="ring-track" strokeWidth="8" fill="none" />
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            className="ring-fg"
            stroke="url(#ring-grad)"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - ratio)}
          />
          {ratio > 0.002 && <circle cx={kx} cy={ky} r={5} className="ring-knob" />}
        </svg>
        <div className="timer-center">
          <div className="timer-time">{formatClock(state.left)}</div>
          <div className="timer-mode">{MODE_LABEL[state.mode]}</div>
        </div>
      </div>

      <div className="timer-body">
        <div className="row" style={{ gap: 10, marginBottom: 14 }}>
          <div className="seg">
            {MODES.map((m) => (
              <button key={m} className={cn(state.mode === m && 'on')} onClick={() => setMode(m)}>
                {MODE_LABEL[m]}
              </button>
            ))}
          </div>
          <span className="spacer" />
          <span className="tiny muted mono">第 {state.round + (state.mode === 'focus' ? 1 : 0)} 个</span>
        </div>

        {state.taskTitle ? (
          <div className="row" style={{ gap: 8 }}>
            <div className="task-link" title={state.taskTitle}>
              <span className="dot" style={{ background: 'var(--accent)' }} />
              {state.taskTitle}
            </div>
            <button className="btn ghost sm" onClick={() => attachTask(null, null)}>
              解除
            </button>
          </div>
        ) : (
          <div className="tiny muted">没绑任务，在下面的任务列表里点 ▶ 绑定</div>
        )}

        <div className="timer-actions">
          {state.running ? (
            <button className="btn primary" onClick={pause}>
              <IconPause size={13} /> 暂停
            </button>
          ) : (
            <button className="btn primary" onClick={start}>
              <IconPlay size={13} /> 开始专注
            </button>
          )}
          <button className="btn" onClick={reset} title="重置本段">
            <IconRotate size={14} /> 重置
          </button>
          <button className="btn ghost" onClick={skip} title="跳过分段">
            <IconSkip size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
