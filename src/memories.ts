export type Category = 'book' | 'music' | 'gallery' | 'movie' | 'random'
export type Memory = { id: string; category: Category; title: string; note: string; url?: string; file?: File }

// Order matches the wedges in wheel-wedges.svg, clockwise from the top.
export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: 'book', label: 'Book', icon: 'book' },
  { id: 'music', label: 'Music', icon: 'music' },
  { id: 'gallery', label: 'Gallery', icon: 'gallery' },
  { id: 'movie', label: 'Movie scene', icon: 'movie' },
  { id: 'random', label: 'Random', icon: 'random' },
]

const search = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`

export const STARTERS: Memory[] = [
  { id: 's1', category: 'music', title: 'Clair de lune', note: 'I used to put this on before I opened my sketchbook. It reminds me that making something can be quiet, and still count.', url: search('Debussy Clair de lune') },
  { id: 's2', category: 'book', title: 'A line you underlined', note: 'Find the last passage that made you stop and read it twice.' },
  { id: 's3', category: 'gallery', title: 'Nighthawks', note: 'A quiet place to land after a long day.', url: 'https://www.artic.edu/artworks/111628/nighthawks' },
  { id: 's4', category: 'movie', title: 'The first flight', note: 'Kiki’s Delivery Service: a reminder that starting can be wobbly.', url: search('Kiki’s Delivery Service first flight') },
  { id: 's5', category: 'random', title: 'A voice that makes you smile', note: 'Replay an old voice note from someone you like.' },
]

export const QUIZ: { answer: string; name: string; picks: [Category, string][] }[] = [
  { answer: 'A line I can underline', name: 'Reflective picks', picks: [['book', 'A passage you’ve underlined'], ['gallery', 'An image you keep returning to']] },
  { answer: 'A song that changes the mood', name: 'Soundtrack picks', picks: [['music', 'A song from a good memory'], ['random', 'A voice note that makes you smile']] },
  { answer: 'A scene I can replay', name: 'Scene-stealer picks', picks: [['movie', 'A moment you know by heart'], ['gallery', 'A still that makes you pause']] },
]

// IndexedDB, because uploaded photos, audio and video are too big for localStorage.
function run<T>(mode: IDBTransactionMode, action: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open('blueaway', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('memories', { keyPath: 'id' })
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction('memories', mode)
      const request = action(tx.objectStore('memories'))
      tx.oncomplete = () => { resolve(request.result); open.result.close() }
      tx.onabort = () => { reject(tx.error); open.result.close() }
    }
  })
}
export const loadMemories = () => run<Memory[]>('readonly', s => s.getAll())
export const saveMemory = (m: Memory) => run('readwrite', s => s.put(m))
