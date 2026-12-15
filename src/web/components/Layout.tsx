import { useState, type ComponentType } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useDueCards, useToday } from '../lib/hooks'
import { useTimer } from '../lib/timer'
import { cn, useCardSpotlight, useTheme } from '../lib/ui'
import { formatClock } from '@shared/dates'
import { Modal } from './Modal'
import {
  IconBook,
  IconChart,
  IconCheckSquare,
  IconFileText,
  IconGlobe,
  IconLayers,
  IconMap,
  IconMoon,
  IconSun,
  IconVocabulary,
} from './icons'

const TIMEZONE_OPTIONS = [
  { id: 'auto', label: '跟随设备' },
  { id: 'Asia/Shanghai', label: '北京时间 UTC+8' },
  { id: 'Asia/Tokyo', label: '东京 UTC+9' },
  { id: 'Asia/Singapore', label: '新加坡 UTC+8' },
  { id: 'Europe/London', label: '伦敦 UTC+0' },
  { id: 'Europe/Berlin', label: '柏林 UTC+1' },
  { id: 'America/New_York', label: '纽约 UTC-5' },
  { id: 'America/Los_Angeles', label: '洛杉矶 UTC-8' },
  { id: 'UTC', label: 'UTC' },
]

function tzLabelOf(id: string): string {
  if (id === 'auto') return '跟随设备时区'
  const found = TIMEZONE_OPTIONS.find((o) => o.id === id)
  return found ? found.label : id
}

function MiniTimer() {
  const { state, pause, start } = useTimer()
  const active = state.running || state.left < state.total - 0.5
  if (!active) {
    return (
      <div className="mini-timer" style={{ opacity: 0.7 }}>
        <span className="dot" style={{ background: 'var(--muted)', boxShadow: 'none', animation: 'none' }} />
        <div style={{ minWidth: 0 }}>
          <div className="label">番茄钟待机</div>
          <div className="time" style={{ color: 'var(--muted)' }}>
            25:00
          </div>
        </div>
      </div>
    )
  }
  return (
    <button
      className="mini-timer"
      onClick={() => (state.running ? pause() : start())}
      title={state.running ? '暂停' : '继续'}
      style={{ cursor: 'pointer' }}
    >
      <span className="dot" style={state.running ? undefined : { background: 'var(--warn)' }} />
      <div style={{ minWidth: 0 }}>
        <div className="label">{state.running ? '专注中' : '已暂停'}</div>
        <div className="time">{formatClock(state.left)}</div>
      </div>
    </button>
  )
}

type NavItem = {
  to: string
  label: string
  icon: ComponentType<{ size?: number; className?: string }>
  badge?: number
  hot?: boolean
}

export function Layout() {
  const { data: today } = useToday()
  const { data: dueCards } = useDueCards()
  const { theme, toggle } = useTheme()
  useCardSpotlight()
  const [tzOpen, setTzOpen] = useState(false)
  const [tz, setTz] = useState(() => localStorage.getItem('wb-timezone') ?? 'auto')
  const due = dueCards?.length ?? 0
  const todayTodo = today?.tasks.filter((t) => !t.done).length ?? 0

  function applyTimeZone(id: string) {
    localStorage.setItem('wb-timezone', id)
    setTz(id)
    setTzOpen(false)
    // 「今天」变了，所有按日期拉的缓存都得重来
    window.location.reload()
  }

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: '当下',
      items: [
        { to: '/', label: '今日', icon: IconSun, badge: todayTodo || undefined },
        { to: '/tasks', label: '任务', icon: IconCheckSquare },
      ],
    },
    {
      label: '积累',
      items: [
        { to: '/topics', label: '知识地图', icon: IconMap },
        { to: '/words', label: '词汇', icon: IconVocabulary },
        { to: '/notes', label: '笔记', icon: IconFileText },
        { to: '/resources', label: '资料', icon: IconBook },
      ],
    },
    {
      label: '回看',
      items: [
        { to: '/review', label: '复习', icon: IconLayers, badge: due || undefined, hot: due > 0 },
        { to: '/stats', label: '统计', icon: IconChart },
      ],
    },
  ]

  return (
    <>
      <div className="ambient" aria-hidden />
      <div className="app">
        <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">学</div>
          <div>
            <div className="brand-name">学习工作台</div>
            <div className="brand-sub">workbench</div>
          </div>
        </div>

        <nav className="nav">
          {groups.map((g) => (
            <div key={g.label}>
              <div className="nav-group-label">{g.label}</div>
              {g.items.map(({ to, label, icon: Icon, badge, hot }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) => cn('nav-item', isActive && 'active')}
                >
                  <Icon className="nav-icon" />
                  <span className="nav-text">{label}</span>
                  {badge ? <span className={cn('nav-badge', hot && 'hot')}>{badge}</span> : null}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-foot">
          <MiniTimer />
          <button className="theme-toggle" onClick={() => setTzOpen(true)} type="button">
            <IconGlobe size={15} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {tzLabelOf(tz)}
            </span>
          </button>
          <button className="theme-toggle" onClick={toggle} type="button">
            {theme === 'dark' ? <IconSun size={15} /> : <IconMoon size={15} />}
            {theme === 'dark' ? '切换浅色' : '切换深色'}
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="main-inner">
          <Outlet />
        </div>
      </main>

      <Modal
        open={tzOpen}
        title="按哪个时区算「今天」"
        onClose={() => setTzOpen(false)}
      >
        <div className="tiny muted" style={{ marginBottom: 14, lineHeight: 1.7 }}>
          任务的日期、热力图、连续天数都跟着这个走。默认跟随设备，出国或者跨时区用时可以手动指定。
        </div>
        <div className="col" style={{ gap: 6 }}>
          {TIMEZONE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              className="btn"
              style={{
                justifyContent: 'space-between',
                background: tz === opt.id ? 'var(--accent-dim)' : 'transparent',
                borderColor: tz === opt.id ? 'transparent' : 'var(--border)',
                color: tz === opt.id ? 'var(--accent)' : 'var(--text-dim)',
              }}
              onClick={() => applyTimeZone(opt.id)}
            >
              <span>{opt.label}</span>
              {tz === opt.id && <span className="tiny">当前</span>}
            </button>
          ))}
        </div>
      </Modal>
      </div>
    </>
  )
}
