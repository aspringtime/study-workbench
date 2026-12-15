import { useCallback, useEffect, useState } from 'react'

/* ---------------- toast ---------------- */

type Listener = (msg: string) => void
let listeners: Listener[] = []

export function toast(msg: string) {
  listeners.forEach((l) => l(msg))
}

export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null)
  const [key, setKey] = useState(0)

  useEffect(() => {
    const fn: Listener = (m) => {
      setMsg(m)
      setKey((k) => k + 1)
    }
    listeners.push(fn)
    return () => {
      listeners = listeners.filter((l) => l !== fn)
    }
  }, [])

  useEffect(() => {
    if (!msg) return
    const id = setTimeout(() => setMsg(null), 2400)
    return () => clearTimeout(id)
  }, [msg, key])

  if (!msg) return null
  return (
    <div className="toast" role="status">
      {msg}
    </div>
  )
}

/* ---------------- 主题 ---------------- */

export type Theme = 'dark' | 'light'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark',
  )

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === 'dark' ? 'light' : 'dark'
      if (next === 'light') document.documentElement.dataset.theme = 'light'
      else delete document.documentElement.dataset.theme
      localStorage.setItem('wb-theme', next)
      return next
    })
  }, [])

  return { theme, toggle }
}

/* ---------------- 卡片聚光灯 ---------------- */

/**
 * 鼠标移到卡片上时，把指针位置写进 --mx / --my，
 * CSS 用它画一圈跟着鼠标走的柔光。全局一个监听器，卡片再多也不增加开销。
 */
export function useCardSpotlight() {
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('.card')
      if (!el) return
      const r = el.getBoundingClientRect()
      ;(el as HTMLElement).style.setProperty('--mx', `${e.clientX - r.left}px`)
      ;(el as HTMLElement).style.setProperty('--my', `${e.clientY - r.top}px`)
    }
    document.addEventListener('pointermove', onMove, { passive: true })
    return () => document.removeEventListener('pointermove', onMove)
  }, [])
}

/* ---------------- 小工具 ---------------- */

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}

export function useDebounced<T>(value: T, delay = 260): T {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return v
}
