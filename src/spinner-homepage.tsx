import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'

type Category = 'listen' | 'watch' | 'move' | 'kind'
type Pick = { id: string; category: Category; title: string; detail: string; url?: string; custom?: boolean }

const starterPicks: Pick[] = [
  { id: 'song-1', category: 'listen', title: 'Put on a little sunshine', detail: 'Here Comes the Sun · The Beatles', url: 'https://www.youtube.com/results?search_query=Here+Comes+the+Sun+The+Beatles' },
  { id: 'song-2', category: 'listen', title: 'Let the room soften', detail: 'Bloom · The Paper Kites', url: 'https://www.youtube.com/results?search_query=Bloom+The+Paper+Kites' },
  { id: 'song-3', category: 'listen', title: 'Borrow some good energy', detail: 'Lovely Day · Bill Withers', url: 'https://www.youtube.com/results?search_query=Lovely+Day+Bill+Withers' },
  { id: 'movie-1', category: 'watch', title: 'A tiny moment of magic', detail: 'The first flight · Kiki’s Delivery Service', url: 'https://www.youtube.com/results?search_query=Kiki%27s+Delivery+Service+first+flight+scene' },
  { id: 'movie-2', category: 'watch', title: 'A little reminder to begin', detail: '“Just keep swimming” · Finding Nemo', url: 'https://www.youtube.com/results?search_query=Finding+Nemo+just+keep+swimming+scene' },
  { id: 'movie-3', category: 'watch', title: 'Let the world feel bright again', detail: 'The opening · Amélie', url: 'https://www.youtube.com/results?search_query=Amelie+opening+scene' },
  { id: 'move-1', category: 'move', title: 'Step outside for two minutes', detail: 'No destination. Just notice the air on your face.' },
  { id: 'move-2', category: 'move', title: 'Make a tiny reset', detail: 'Drink a glass of water, then open one window.' },
  { id: 'move-3', category: 'move', title: 'Put on one song and stretch', detail: 'You can stop when the song ends.' },
  { id: 'kind-1', category: 'kind', title: 'You can start very small', detail: 'One gentle thing still counts as starting.' },
  { id: 'kind-2', category: 'kind', title: 'This feeling can move', detail: 'You do not have to solve the whole day right now.' },
  { id: 'kind-3', category: 'kind', title: 'Come back to this minute', detail: 'Unclench your jaw. Let your shoulders drop.' },
]

const categories: { id: Category; name: string; short: string; icon: string; color: string }[] = [
  { id: 'listen', name: 'Listen', short: 'A song to meet you here', icon: '♫', color: 'blue' },
  { id: 'watch', name: 'Watch', short: 'A scene worth a little time', icon: '✧', color: 'pink' },
  { id: 'move', name: 'Move gently', short: 'A tiny nudge into motion', icon: '↗', color: 'yellow' },
  { id: 'kind', name: 'A kind word', short: 'Something soft to hold onto', icon: '♡', color: 'lavender' },
]
const storageKey = 'blueaway-picks-v1'

function loadPicks(): Pick[] {
  try {
    const saved = localStorage.getItem(storageKey)
    return saved ? [...starterPicks, ...JSON.parse(saved) as Pick[]] : starterPicks
  } catch { return starterPicks }
}

export default function App() {
  const [picks, setPicks] = useState<Pick[]>(loadPicks)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [spinning, setSpinning] = useState(false)
  const [rotation, setRotation] = useState(0)
  const [result, setResult] = useState<Pick | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [detail, setDetail] = useState('')
  const [url, setUrl] = useState('')
  const [newCategory, setNewCategory] = useState<Category>('move')

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(picks.filter(p => p.custom)))
  }, [picks])

  const available = useMemo(() => filter === 'all' ? picks : picks.filter(p => p.category === filter), [picks, filter])
  const activeCategory = result ? categories.find(c => c.id === result.category)! : null

  const spin = () => {
    if (spinning || available.length === 0) return
    const winner = available[Math.floor(Math.random() * available.length)]
    setSpinning(true)
    setRotation(value => value + 1440 + Math.floor(Math.random() * 1080))
    window.setTimeout(() => { setResult(winner); setSpinning(false) }, 2500)
  }

  const savePick = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    const cleanUrl = url.trim()
    const pick: Pick = { id: crypto.randomUUID(), category: newCategory, title: title.trim(), detail: detail.trim() || 'A little something for a softer moment.', ...(cleanUrl ? { url: cleanUrl } : {}), custom: true }
    setPicks(current => [...current, pick])
    setResult(pick)
    setTitle(''); setDetail(''); setUrl(''); setShowForm(false)
  }

  return <main className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Blueaway home"><span className="brand-mark">b.</span><span>blueaway</span></a>
      <div className="top-note"><span className="sun-dot" /> a softer way back into your day</div>
      <button className="save-button" onClick={() => setShowForm(true)}><span>＋</span> Add a pick</button>
    </header>

    <section className="hero" id="top">
      {/* <div className="hero-copy">
        <div className="eyebrow"><span>✳</span> A little nudge, whenever you need one</div>
        <h1>Let the next<br /><em>small thing</em> find you.</h1>
        <p className="hero-text">No choosing. No big plan. Just a little spin toward something kind, and one easy place to begin.</p>
        <div className="hero-foot"><span className="tiny-spark">✦</span><span>There’s no wrong place to land.</span></div>
      </div> */}

      <div className="wheel-area">
        <span className="orbit-note note-top">for right now <b>↘</b></span>
        <span className="orbit-note note-right">one gentle thing</span>
        <span className="orbit-note note-bottom">you’ve got this, softly</span>
        <span className="orbit-note note-left">✦</span>
        <div className={`wheel-wrap ${spinning ? 'is-spinning' : ''}`}>
          <div className="wheel" style={{ transform: `rotate(${rotation}deg)` }}>
            <div className="wheel-words"><span>LISTEN</span><span>WATCH</span><span>MOVE</span><span>KIND WORD</span></div>
          </div>
          <span className="wheel-pin" aria-hidden="true">▼</span>
          <button className="spin-core" onClick={spin} disabled={spinning} aria-label="Spin for a small thing">
            <span className="core-star">✳</span><span>{spinning ? 'spinning' : <>spin<br />for me</>}</span>
          </button>
        </div>
        <div className="spin-caption">{spinning ? 'letting the day pick…' : 'take the thinking out of it'}</div>
      </div>
    </section>

    <section className="below-fold">
      <div className="section-heading"><div><div className="eyebrow small">YOUR LITTLE MENU</div><h2>A few ways back to <em>you.</em></h2></div><button className="text-button" onClick={() => setShowForm(true)}>＋ Add something of your own</button></div>
      <div className="category-grid">
        {categories.map((category) => <button key={category.id} className={`category-card ${category.color} ${filter === category.id ? 'selected' : ''}`} onClick={() => setFilter(filter === category.id ? 'all' : category.id)}>
          <span className="card-icon">{category.icon}</span><span className="card-name">{category.name}</span><span className="card-description">{category.short}</span><span className="card-count">{picks.filter(p => p.category === category.id).length} in the jar <span>↗</span></span>
        </button>)}
      </div>
      <div className="result-area">
        {result ? <article className={`result-card ${activeCategory?.color}`}>
          <div className="result-flower">{activeCategory?.icon}</div>
          <div className="result-content"><div className="result-kicker">YOUR {activeCategory?.name.toUpperCase()} MOMENT</div><h3>{result.title}</h3><p>{result.detail}</p></div>
          {result.url && <a className="open-link" href={result.url} target="_blank" rel="noreferrer">{result.category === 'listen' ? 'Find this song' : 'Watch this scene'} <span>↗</span></a>}
          <button className="again-button" onClick={spin} disabled={spinning} aria-label="Spin again">↻</button>
        </article> : <div className="empty-result"><div className="empty-star">✧</div><div><strong>Your next small thing will land here.</strong><span>One spin, one gentle starting point.</span></div><button onClick={spin}>Give me a nudge <span>↗</span></button></div>}
      </div>
      <footer><span>made for the days that ask a little more of you</span><span className="footer-heart">♡</span><span>take what helps, leave the rest</span></footer>
    </section>

    {showForm && <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowForm(false) }}><form className="add-modal" onSubmit={savePick}>
      <button type="button" className="modal-close" onClick={() => setShowForm(false)} aria-label="Close">×</button>
      <div className="eyebrow small">MAKE IT YOURS</div><h2>Add a little <em>something.</em></h2><p className="modal-intro">Save a song, scene, kind thought, or tiny action for a future spin.</p>
      <label>What should we call it?<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="A song for the walk home" required /></label>
      <label>A little note<textarea value={detail} onChange={e => setDetail(e.target.value)} placeholder="Artist, scene, or a few helpful words" rows={2} /></label>
      <label>Put it in<select value={newCategory} onChange={e => setNewCategory(e.target.value as Category)}>{categories.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
      <label>Link (optional)<input type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://…" /></label>
      <button className="modal-submit" type="submit">Save to my jar <span>↗</span></button>
      <div className="privacy-note">Saved just in this browser, ready when you are.</div>
    </form></div>}
  </main>
}
