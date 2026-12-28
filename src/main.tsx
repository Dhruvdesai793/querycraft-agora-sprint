import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrandMark, Icon } from './Icons'
import { lessons, schema, matchesResult, readProgress, type Progress, type Result } from './lessons'
import './style.css'

const storageKey = 'querycraft-progress-v1'
const initialProgress = () => {
  try { return readProgress(localStorage.getItem(storageKey)) } catch { return readProgress(null) }
}
const keywordPattern = /(--[^\n]*|'[^']*'|\b(?:SELECT|FROM|WHERE|ORDER|BY|ASC|DESC|GROUP|JOIN|LEFT|ON|AS|SUM|COUNT|LIMIT|AND|OR|WITH|DISTINCT|HAVING)\b)/gi

function Highlight({ code }: { code: string }) {
  return <>{code.split(keywordPattern).map((part, index) =>
    <span key={index} className={part.startsWith('--') ? 'syntax-comment' : part.startsWith("'") ? 'syntax-string' : /^(SELECT|FROM|WHERE|ORDER|BY|ASC|DESC|GROUP|JOIN|LEFT|ON|AS|SUM|COUNT|LIMIT|AND|OR|WITH|DISTINCT|HAVING)$/i.test(part) ? 'syntax-keyword' : undefined}>{part}</span>
  )}</>
}

function App() {
  const [progress, setProgress] = useState<Progress>(initialProgress)
  const [mission, setMission] = useState(0)
  const [view, setView] = useState<'lab' | 'instructor'>('lab')
  const [query, setQuery] = useState<string>(lessons[0].starter)
  const [result, setResult] = useState<Result | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error' | 'info'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const [hint, setHint] = useState(false)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const worker = useRef<Worker | null>(null)
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const highlight = useRef<HTMLPreElement>(null)
  const numbers = useRef<HTMLDivElement>(null)
  const lesson = lessons[mission]

  function stopWorker() {
    worker.current?.terminate()
    worker.current = null
    if (timeout.current) clearTimeout(timeout.current)
    timeout.current = null
  }

  function runQuery(sql: string, check = false, index = mission) {
    stopWorker()
    setBusy(true)
    setFeedback(null)
    const next = new Worker(new URL('./query.worker.ts', import.meta.url), { type: 'module' })
    worker.current = next
    const fail = (message: string) => {
      stopWorker()
      setBusy(false)
      setResult(null)
      setFeedback({ kind: 'error', text: message })
    }
    timeout.current = setTimeout(() => fail('Query timed out. Simplify the query and try again.'), 8000)
    next.onerror = () => fail('The SQL engine could not start. Please refresh and try again.')
    next.onmessage = (event: MessageEvent<{ result?: Result; error?: string }>) => {
      const data = event.data
      if (data.error || !data.result) { fail(data.error ?? 'No result returned.'); return }
      stopWorker()
      setBusy(false)
      setResult(data.result)
      if (!check) { setFeedback({ kind: 'info', text: 'Query executed successfully.' }); return }
      const current = lessons[index]
      const passed = matchesResult(data.result.rows, current.expected, current.ordered)
      setProgress(previous => ({
        completed: passed ? [...new Set([...previous.completed, current.id])] : previous.completed,
        attempts: [...previous.attempts, { lessonId: current.id, passed, at: new Date().toISOString() }].slice(-100),
      }))
      setFeedback(passed
        ? { kind: 'success', text: 'Mission complete. Your result matches the objective.' }
        : { kind: 'error', text: 'The result does not match the objective yet. Review the hint and try again.' })
    }
    next.postMessage(sql)
  }

  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); setStorageAvailable(true) }
    catch { setStorageAvailable(false) }
  }, [progress])

  useEffect(() => {
    if (view === 'lab') runQuery(query, false, mission)
    return stopWorker
    // A mission starts with its own query and isolated database.
  }, [mission, view])

  function selectMission(index: number) {
    if (index > 0 && !progress.completed.includes(lessons[index - 1].id)) return
    setQuery(lessons[index].starter)
    setHint(false)
    setFeedback(null)
    setResult(null)
    setMission(index)
    setView('lab')
  }

  function resetProgress() {
    if (!window.confirm('Clear all QueryCraft progress and attempts on this device?')) return
    setProgress({ completed: [], attempts: [] })
    setMission(0)
    setQuery(lessons[0].starter)
    setHint(false)
    setView('lab')
  }

  const completed = progress.completed.length
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><BrandMark /><div><strong>QueryCraft</strong><span>LEARNING STUDIO</span></div></div>
      <div className="side-section">
        <div className="side-label">WORKSPACE</div>
        <nav aria-label="Workspace">
          <button className={'nav-item ' + (view === 'lab' ? 'active' : '')} onClick={() => setView('lab')}><Icon name="grid" size={19} /> Learning lab</button>
          <button className={'nav-item ' + (view === 'instructor' ? 'active' : '')} onClick={() => setView('instructor')}><Icon name="chart" size={20} /> Instructor view</button>
        </nav>
      </div>
      <div className="side-section path-section">
        <div className="side-label">LEARNING PATH</div>
        <div className="path-list">
          {lessons.map((item, index) => {
            const done = progress.completed.includes(item.id)
            const locked = index > 0 && !progress.completed.includes(lessons[index - 1].id)
            return <button key={item.id} disabled={locked} className={'path-item ' + (view === 'lab' && index === mission ? 'current' : '')} onClick={() => selectMission(index)}>
              <span className={'path-number ' + (done ? 'done' : '')}>{done ? <Icon name="check" size={14} /> : String(index + 1).padStart(2, '0')}</span>
              <span className="path-text"><strong>{item.skill}</strong><small>{done ? 'Completed' : locked ? 'Locked' : 'Available'}</small></span>
              {locked && <Icon name="lock" size={14} />}
            </button>
          })}
        </div>
      </div>
      <div className="side-bottom">
        <div className="side-progress">
          <div className="progress-title"><Icon name="layers" size={17} /> Path progress</div>
          <div className="segments">{lessons.map((item, index) => <span key={item.id} className={index < completed ? 'filled' : ''} />)}</div>
          <div className="progress-caption"><strong>{completed} of 3</strong> missions complete</div>
        </div>
        <div className="side-foot"><span className="status-dot" /> Local workspace</div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar">
        <div className="breadcrumb"><Icon name="layers" size={18} /><span>Workspace</span><span className="slash">/</span><strong>{view === 'lab' ? 'Learning lab' : 'Instructor view'}</strong></div>
        <div className="local-badge"><span className="status-dot" /> Local session</div>
      </header>
      {view === 'lab' ? <div className="content">
        <section className="intro">
          <div className="intro-copy">
            <div className="eyebrow"><span className="eyebrow-icon"><Icon name="target" size={15} /></span> GUIDED MISSION <span className="eyebrow-divider" /> {String(mission + 1).padStart(2, '0')} / 03</div>
            <h1>{lesson.title}</h1>
            <p>{lesson.objective}</p>
          </div>
          <div className="intro-art" aria-hidden="true">
            <div className="art-grid" /><div className="art-bars"><i /><i /><i /><i /><i /></div>
          </div>
        </section>
        <div className="workspace-grid">
          <section className="primary-column">
            <div className="panel editor-panel">
              <div className="panel-heading"><div className="heading-name"><span className="icon-tile dark"><Icon name="terminal" size={19} /></span><div><h2>Query editor</h2><p>Write and run SQLite queries</p></div></div><span className="language-tag">SQLite</span></div>
              <div className="editor">
                <div className="line-numbers" ref={numbers} aria-hidden="true">{query.split('\n').map((_, index) => <div key={index}>{index + 1}</div>)}</div>
                <div className="editor-input">
                  <pre ref={highlight} aria-hidden="true"><Highlight code={query + '\n'} /></pre>
                  <textarea aria-label="SQL query" value={query} spellCheck={false} onChange={event => setQuery(event.target.value)}
                    onScroll={event => { if (highlight.current) { highlight.current.scrollTop = event.currentTarget.scrollTop; highlight.current.scrollLeft = event.currentTarget.scrollLeft } if (numbers.current) numbers.current.scrollTop = event.currentTarget.scrollTop }}
                    onKeyDown={event => { if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') { event.preventDefault(); if (!busy) runQuery(query) } }} />
                </div>
              </div>
              <div className="editor-actions">
                <span className="shortcut"><kbd>⌘</kbd> / <kbd>Ctrl</kbd> + <kbd>Enter</kbd></span>
                <div className="action-group"><button className="button secondary" disabled={busy} onClick={() => runQuery(query)}><Icon name="play" size={16} /> Run query</button>
                <button className="button primary" disabled={busy} onClick={() => runQuery(query, true)}><Icon name="check" size={17} /> Check answer</button></div>
              </div>
            </div>
            <div className="panel results-panel" aria-live="polite">
              <div className="panel-heading"><div className="heading-name"><span className="icon-tile light"><Icon name="table" size={19} /></span><div><h2>Query results</h2><p>Output from your latest run</p></div></div>{result && <span className="row-tag">{result.rows.length} rows</span>}</div>
              {busy && <div className="notice info">Running query…</div>}
              {!busy && feedback && <div className={'notice ' + feedback.kind}>{feedback.kind === 'success' && <Icon name="check" size={16} />}{feedback.text}</div>}
              {result && result.columns.length > 0 ? <div className="table-scroll"><table><thead><tr>{result.columns.map((column, index) => <th key={index}>{column}</th>)}</tr></thead>
                <tbody>{result.rows.map((row, index) => <tr key={index}>{row.map((cell, col) => <td key={col}>{cell === null ? <span className="null">NULL</span> : cell}</td>)}</tr>)}</tbody></table>
                {result.rows.length === 0 && <div className="empty">No rows returned.</div>}</div> : !busy && <div className="empty">Run a query to see its results here.</div>}
              {feedback?.kind === 'success' && mission < lessons.length - 1 && <button className="next-button" onClick={() => selectMission(mission + 1)}>Next mission <Icon name="arrow" size={16} /></button>}
            </div>
          </section>
          <aside className="support-column">
            <section className="panel schema-panel">
              <div className="panel-heading"><div className="heading-name"><span className="icon-tile light"><Icon name="database" size={19} /></span><div><h2>Database schema</h2><p>Retail sample data</p></div></div></div>
              <div className="schema-list">{schema.map(table => <div className="schema-table" key={table.name}>
                <div className="schema-name"><Icon name="table" size={16} /> {table.name}</div>
                <div className="schema-columns">{table.columns.map(column => <div key={column}><span>{column}</span><small>{['name', 'category'].includes(column) ? 'TEXT' : 'INT'}</small></div>)}</div>
              </div>)}</div>
            </section>
            <section className="hint-panel">
              <div className="hint-heading"><span className="hint-icon"><Icon name="bulb" size={20} /></span><h2>Need a hint?</h2></div>
              <p>Get a nudge when you need one.</p>
              <button className="hint-button" aria-expanded={hint} onClick={() => setHint(!hint)}>{hint ? 'Hide hint' : 'Reveal hint'} <Icon name="arrow" size={16} /></button>
              {hint && <div className="hint-content">{lesson.hint}</div>}
            </section>
          </aside>
        </div>
      </div> : <div className="content instructor">
        <div className="eyebrow"><span className="eyebrow-icon"><Icon name="chart" size={15} /></span> INSTRUCTOR WORKSPACE</div>
        <h1>Learning overview</h1><p className="overview-sub">Review practice activity saved on this device.</p>
        <div className="stat-grid">
          <div className="panel stat"><span>MISSIONS COMPLETED</span><strong>{completed} / 3</strong></div>
          <div className="panel stat"><span>ANSWER CHECKS</span><strong>{progress.attempts.length}</strong></div>
          <div className="panel stat"><span>PASS RATE</span><strong>{progress.attempts.length ? Math.round(progress.attempts.filter(a => a.passed).length / progress.attempts.length * 100) : 0}%</strong></div>
        </div>
        <section className="panel overview-panel"><h2>Skills by mission</h2>{lessons.map((item, index) => <div className="skill-row" key={item.id}><span className="path-number">{String(index + 1).padStart(2, '0')}</span><strong>{item.skill}</strong><span className="skill-status">{progress.completed.includes(item.id) ? 'Completed' : 'In progress'}</span></div>)}</section>
        <section className="panel overview-panel"><h2>Recent checks</h2>{progress.attempts.length ? progress.attempts.slice().reverse().slice(0, 10).map((attempt, index) => <div className="skill-row" key={index}><Icon name="clock" size={17} /><strong>{lessons.find(item => item.id === attempt.lessonId)?.skill}</strong><span>{attempt.passed ? 'Passed' : 'Try again'}</span><small>{new Date(attempt.at).toLocaleString()}</small></div>) : <p className="empty">No answer checks yet. Complete a mission in the learning lab to see activity.</p>}</section>
        <button className="button secondary" onClick={resetProgress}><Icon name="refresh" size={16} /> Reset local progress</button>
      </div>}
      {!storageAvailable && <div className="storage-warning">Browser storage is unavailable. Progress will last only for this session.</div>}
    </main>
  </div>
}

createRoot(document.getElementById('root')!).render(<App />)
