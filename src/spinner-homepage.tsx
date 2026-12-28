import { useEffect, useRef, useState, type FormEvent } from 'react'
import './App.css'
import { CATEGORIES, QUIZ, STARTERS, loadMemories, saveMemory, type Category, type Memory } from './memories'

type Modal = null | { kind: 'add'; category?: Category } | { kind: 'quiz' }
const art = (name: string) => `/design/${name}.svg`
const label = (id: Category) => CATEGORIES.find(c => c.id === id)!.label
const pickOne = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]

export default function App() {
  const [memories, setMemories] = useState<Memory[]>([])
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<Memory | null>(null)
  const [modal, setModal] = useState<Modal>(null)
  const timer = useRef(0)

  useEffect(() => {
    loadMemories().then(setMemories).catch(() => {})
    return () => window.clearTimeout(timer.current)
  }, [])

  const spin = () => {
    if (spinning) return
    setResult(null)
    setSpinning(true)
    const index = Math.floor(Math.random() * CATEGORIES.length)
    const { id } = CATEGORIES[index]
    const own = memories.filter(m => m.category === id)
    // Your own memories win; starters only fill empty categories.
    const winner = pickOne(own.length ? own : STARTERS.filter(m => m.category === id))
    setRotation(r => r - (r % 360) + 1800 + (360 - index * 72))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    timer.current = window.setTimeout(() => {
      setSpinning(false)
      setResult(winner)
      window.scrollTo({ top: 0, behavior: 'instant' })
    }, reduced ? 100 : 3400)
  }

  const backToWheel = () => { setResult(null); setModal(null); window.scrollTo({ top: 0 }) }

  return <>
    <header className="topbar" id="top">
      <button className="brand" onClick={backToWheel}><i>✦</i>blueaway.</button>
      {result
        ? <button className="btn outline" onClick={backToWheel}>← Back to the wheel</button>
        : <>
          <nav><a href="#wheel">The wheel</a><a href="#yours">Make it yours</a></nav>
          <button className="btn outline" onClick={spin} disabled={spinning}>Spin the wheel →</button>
        </>}
    </header>

    {result ? <Result memory={result} onAgain={() => { setResult(null); spin() }} /> : <main>
      <section className="hero">
        <div>
          <span className="pill">✦ A little pick-me-up</span>
          <h1>Come back<br /><em>to your why.</em></h1>
          <p>A song, a scene, a photo you forgot you saved. Spin to revisit something that reminds you why you care.</p>
          <div className="row">
            <button className="btn" onClick={spin} disabled={spinning}>Spin the wheel →</button>
            <a className="quiet" href="#yours">Make it yours ↓</a>
          </div>
        </div>

        <div className="stage" id="wheel">
          <div className="stage-label"><span>THE REMINDER WHEEL</span><span>01 / SPIN</span></div>
          <div className="wheel">
            <img className="pointer" src={art('pointer')} alt="" />
            <img className="rim" src={art('wheel-rim')} alt="" />
            <div className="disc" style={{ transform: `rotate(${rotation}deg)` }}>
              <img src={art('wheel-wedges')} alt="" />
              {CATEGORIES.map((c, i) => <div className="slice" key={c.id} style={{ transform: `rotate(${i * 72}deg)` }}>
                <span style={{ rotate: `${-i * 72}deg` }}><img src={art(c.icon)} alt="" />{c.label}</span>
              </div>)}
            </div>
            <button className="hub" onClick={spin} disabled={spinning}><b>↻</b>SPIN</button>
          </div>
          <div className="stage-label center">FIVE CATEGORIES · ONE REMINDER</div>
        </div>
      </section>

      <section className="yours" id="yours">
        <small>YOUR COLLECTION</small>
        <h2>Make it yours.</h2>
        <p>Save things you want to return to, or find a few starter picks.</p>
        <div className="cards">
          <article>
            <small>01 / COLLECT</small><h3>Add a memory</h3>
            <p>Paste a link or upload something worth revisiting.</p>
            <button className="btn light" onClick={() => setModal({ kind: 'add' })}>Add a memory →</button>
          </article>
          <article className="gold">
            <small>02 / PERSONALIZE</small><h3>Find your starter picks</h3>
            <p>Take a quick quiz to see what might feel meaningful to you.</p>
            <button className="btn light" onClick={() => setModal({ kind: 'quiz' })}>Take the quiz →</button>
          </article>
        </div>
      </section>

      <footer><b>✦ blueaway.</b><span>A little reminder of what matters.</span><a href="#top">BACK TO TOP ↑</a></footer>
    </main>}

    {modal && <Dialog onClose={() => setModal(null)}>
      {modal.kind === 'add'
        ? <AddMemory initial={modal.category} onDone={backToWheel} onSaved={m => setMemories(all => [...all, m])} />
        : <Quiz onAdd={category => setModal({ kind: 'add', category })} />}
    </Dialog>}
  </>
}

function Dialog({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal() }, [])
  return <dialog ref={ref} onClose={e => { if (!e.currentTarget.open) onClose() }}>
    <button className="btn outline close" onClick={onClose}>Close</button>
    {children}
  </dialog>
}

function AddMemory({ initial, onSaved, onDone }: { initial?: Category; onSaved: (m: Memory) => void; onDone: () => void }) {
  const [source, setSource] = useState<'file' | 'link' | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState('')
  const [category, setCategory] = useState<Category>(initial ?? 'gallery')
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (source === 'link' && !/^https?:\/\//i.test(url)) return setError('Use a link that starts with http:// or https://')
    const memory: Memory = {
      id: crypto.randomUUID(), category, note: note.trim(),
      title: file ? file.name.replace(/\.[^.]+$/, '') : new URL(url).hostname.replace('www.', ''),
      ...(file ? { file } : { url }),
    }
    try { await saveMemory(memory); onSaved(memory); setSaved(true) }
    catch { setError('This browser could not save it. Try a smaller file or a link.') }
  }

  if (saved) return <>
    <small>SAVED TO {label(category).toUpperCase()}</small><h2>Memory added</h2>
    <p>This memory can come up when the wheel lands on {label(category)}.</p>
    <button className="btn" onClick={onDone}>Back to the wheel</button>
  </>

  if (!source) return <>
    <small>YOUR COLLECTION</small><h2>Add a memory</h2>
    <p>Save a link or file and a few words about why you want to come back to it.</p>
    <div className="row">
      <label className="btn upload">↑ Upload a file
        <input type="file" accept="image/*,audio/*,video/*" onChange={e => {
          const f = e.target.files?.[0]
          if (f) { setFile(f); setSource('file') }
        }} />
      </label>
      <button className="btn light" onClick={() => setSource('link')}>↗ Paste a link</button>
    </div>
    <div className="hint">Try a photo, an audio clip, a video, or a link to something you love.</div>
  </>

  return <form onSubmit={submit}>
    <small>{source.toUpperCase()}</small><h2>Give it some context</h2>
    <p>Add a category and a note to help you remember why you saved it.</p>
    {source === 'file'
      ? <label>Attached file<input readOnly value={`✓ ${file!.name}`} /></label>
      : <label>Saved link<input type="url" required autoFocus placeholder="https://…" value={url} onChange={e => setUrl(e.target.value)} /></label>}
    <label>Category<select value={category} onChange={e => setCategory(e.target.value as Category)}>
      {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
    </select></label>
    <label>Why it matters<input value={note} onChange={e => setNote(e.target.value)} placeholder="The late light from my first studio." /></label>
    {error && <p role="alert">{error}</p>}
    <div className="row">
      <button className="btn" type="submit">Save memory</button>
      <button className="btn light" type="button" onClick={() => { setSource(null); setFile(null); setError('') }}>Change source</button>
    </div>
  </form>
}

function Quiz({ onAdd }: { onAdd: (c: Category) => void }) {
  const [answer, setAnswer] = useState<(typeof QUIZ)[number] | null>(null)
  if (!answer) return <>
    <small>STARTER QUIZ · 01 / 01</small><h2>What brings you back?</h2>
    <p>Pick the kind of reminder you reach for when you need a little lift.</p>
    {QUIZ.map(q => <button className="choice" key={q.name} onClick={() => setAnswer(q)}>{q.answer}</button>)}
  </>
  return <>
    <small>YOUR STARTER PICKS</small><h2>{answer.name}</h2>
    <p>Start with these two kinds of memories. You can always add something from another category.</p>
    {answer.picks.map(([c, text]) => <div className="hint" key={c}><b>{label(c).toUpperCase()}</b> · {text}</div>)}
    <div className="row">
      <button className="btn" onClick={() => onAdd(answer.picks[0][0])}>Add my first pick</button>
      <button className="btn light" onClick={() => setAnswer(null)}>Retake quiz</button>
    </div>
  </>
}

function Result({ memory, onAgain }: { memory: Memory; onAgain: () => void }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    if (!memory.file) return
    const next = URL.createObjectURL(memory.file)
    setSrc(next)
    return () => URL.revokeObjectURL(next)
  }, [memory])
  const type = memory.file?.type.split('/')[0]
  const icon = CATEGORIES.find(c => c.id === memory.category)!.icon

  return <main className="result">
    <div>
      <small>THE WHEEL LANDED ON · {label(memory.category).toUpperCase()}</small>
      <h1>{memory.title}</h1>
      {memory.note && <p>“{memory.note}”</p>}
      <div className="row">
        {memory.url && <a className="btn" href={memory.url} target="_blank" rel="noreferrer">Open {label(memory.category).toLowerCase()} link ↗</a>}
        <button className="quiet" onClick={onAgain}>Spin again ↻</button>
      </div>
    </div>
    <div className="media">
      {src && type === 'image' ? <img src={src} alt={memory.title} />
        : src && type === 'video' ? <video src={src} controls />
        : <>
          <img className={memory.category === 'music' ? 'vinyl' : 'big-icon'} src={art(memory.category === 'music' ? 'vinyl' : icon)} alt="" />
          {src && type === 'audio' && <audio src={src} controls />}
        </>}
    </div>
  </main>
}
