import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { toast } from '../lib/ui'
import { IconPlus, IconRotate } from './icons'

type Level = 'cet4' | 'cet6' | 'all'

interface WordEntry {
  word: string
  meaning: string
  level: string
  freq: number
  freqLabel: string
}

const LEVELS: [Level, string][] = [
  ['cet4', '四级'],
  ['cet6', '六级'],
  ['all', '全部'],
]

export function WordCard() {
  const [level, setLevel] = useState<Level>('cet4')
  const [highOnly, setHighOnly] = useState(false)
  const [entry, setEntry] = useState<WordEntry | null>(null)
  const [loading, setLoading] = useState(false)
  const current = useRef<string | undefined>(undefined)

  const load = useCallback(async (lv: Level, high: boolean, exclude?: string) => {
    setLoading(true)
    try {
      const next = await api.words.random(lv, high ? 'high' : 'all', exclude)
      current.current = next.word
      setEntry(next)
    } catch {
      toast('词库没加载出来')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    setEntry(null)
    void load(level, highOnly)
  }, [level, highOnly, load])

  async function addToCards() {
    if (!entry) return
    try {
      await api.cards.create({
        front: entry.word,
        back: entry.meaning,
        deck: entry.level || 'CET',
      })
      toast(`「${entry.word}」已加进复习`)
    } catch {
      toast('添加失败')
    }
  }

  return (
    <div className="card">
      <div className="card-title" style={{ marginBottom: 12 }}>
        <span>今日单词</span>
        <button
          className="btn sm"
          style={{
            padding: '2px 9px',
            fontSize: 11,
            ...(highOnly
              ? { background: 'var(--warn)', borderColor: 'transparent', color: '#241a00', fontWeight: 650 }
              : { background: 'transparent', borderColor: 'var(--border)', color: 'var(--muted)' }),
          }}
          onClick={() => setHighOnly((v) => !v)}
          title="只抽 COCA 词频前 2000 的常用词"
        >
          高频
        </button>
      </div>

      <div className="seg" style={{ marginBottom: 14 }}>
        {LEVELS.map(([k, label]) => (
          <button key={k} className={level === k ? 'on' : undefined} onClick={() => setLevel(k)}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ minHeight: 96 }}>
        <div className="word-hero" style={{ opacity: loading ? 0.35 : 1 }}>
          {entry?.word ?? '…'}
        </div>
        <div className="tiny muted mono" style={{ marginTop: 4 }}>
          {entry ? `${entry.level}${entry.freqLabel ? ' · ' + entry.freqLabel : ''}` : ''}
        </div>
        <div className="word-hero-meaning" style={{ opacity: loading ? 0.35 : 1 }}>
          {entry?.meaning ?? ''}
        </div>
      </div>

      <div className="row" style={{ marginTop: 14, gap: 8 }}>
        <button
          className="btn sm"
          onClick={() => void load(level, highOnly, current.current)}
          disabled={loading}
        >
          <IconRotate size={13} /> 换一个
        </button>
        <button className="btn ghost sm" onClick={() => void addToCards()} disabled={!entry}>
          <IconPlus size={13} /> 加进复习
        </button>
      </div>
    </div>
  )
}
