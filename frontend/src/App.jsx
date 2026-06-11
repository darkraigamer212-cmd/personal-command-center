import { useEffect, useMemo, useState } from 'react'
import dashboardImg from './assets/dashboard.jpg'
import tasksImg from './assets/tasks.jpg'
import projectsImg from './assets/projects.jpg'
import fitnessImg from './assets/fitness.jpg'

const pages = ['Dashboard', 'Tasks', 'Projects', 'Fitness', 'Facts']

const initialTasks = [
  { id: 1, title: 'Capture today’s top goal', done: false },
  { id: 2, title: 'Review project milestones', done: false },
  { id: 3, title: 'Log one fitness hit', done: false }
]

const projectList = [
  { name: 'Second Brain Sync', progress: 67, color: '#8b5cf6' },
  { name: 'Tracker UI Polish', progress: 83, color: '#0ea5e9' },
  { name: 'Daily Learn Habit', progress: 50, color: '#f97316' }
]

const fitnessMetrics = [
  { label: 'Upper Body', value: '76%' },
  { label: 'Core', value: '62%' },
  { label: 'Lower Body', value: '48%' },
  { label: 'Recovery', value: '34%' }
]

const weatherSnapshot = {
  place: 'Neo Tokyo',
  temp: '21°C',
  condition: 'Neon Clear',
  humidity: '52%',
  wind: '9 km/h'
}

const fallbackFacts = [
  'The fastest marine mammal is the common dolphin, reaching speeds up to 60 km/h.',
  'A single bolt of lightning contains enough energy to toast 100,000 slices of bread.',
  'Octopus brains are distributed, with neurons in each arm that can act independently.'
]

const pageThemes = {
  Dashboard: { accent: '#7c3aed', subtitle: 'Progress in every field' },
  Tasks: { accent: '#fb7185', subtitle: 'Cinematic focus mode' },
  Projects: { accent: '#0ea5e9', subtitle: 'Obsidian-ready momentum' },
  Fitness: { accent: '#22c55e', subtitle: 'Body and recovery system' },
  Facts: { accent: '#f59e0b', subtitle: 'Unknown insights daily' }
}

function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('tracker-tasks')
    return saved ? JSON.parse(saved) : initialTasks
  })
  const [newTask, setNewTask] = useState('')
  const [dailyFact, setDailyFact] = useState('Tap refresh to reveal an unknown fact.')
  const [factsHistory, setFactsHistory] = useState(() => {
    const saved = localStorage.getItem('tracker-facts')
    return saved ? JSON.parse(saved) : []
  })
  const [fetchingFact, setFetchingFact] = useState(false)
  const [factError, setFactError] = useState('')

  useEffect(() => {
    localStorage.setItem('tracker-tasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('tracker-facts', JSON.stringify(factsHistory))
  }, [factsHistory])

  const completedCount = useMemo(() => tasks.filter((task) => task.done).length, [tasks])
  const activeTheme = pageThemes[activePage] || pageThemes.Dashboard

  const addTask = () => {
    const trimmed = newTask.trim()
    if (!trimmed) return
    setTasks((current) => [
      ...current,
      { id: Date.now(), title: trimmed, done: false }
    ])
    setNewTask('')
  }

  const toggleTask = (id) => {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task))
  }

  const fetchFact = async () => {
    setFetchingFact(true)
    setFactError('')
    try {
      const response = await fetch('https://uselessfacts.jsph.pl/random.json?language=en', { cache: 'no-store' })
      if (!response.ok) throw new Error('Unable to fetch fact')
      const data = await response.json()
      const fact = data?.text || fallbackFacts[Math.floor(Math.random() * fallbackFacts.length)]
      setDailyFact(fact)
      setFactsHistory((current) => [fact, ...current].slice(0, 5))
    } catch (error) {
      const fallback = fallbackFacts[Math.floor(Math.random() * fallbackFacts.length)]
      setFactError('Could not fetch live fact; using a fallback insight.')
      setDailyFact(fallback)
      setFactsHistory((current) => [fallback, ...current].slice(0, 5))
    } finally {
      setFetchingFact(false)
    }
  }

  const downloadObsidianSync = () => {
    const markdown = `# Tracker sync snapshot\n\n## Tasks\n${tasks.map((task) => `- [${task.done ? 'x' : ' '}] ${task.title}`).join('\n')}\n\n## Projects\n${projectList.map((project) => `- **${project.name}**: ${project.progress}%`).join('\n')}\n\n## Fitness\n- Upper Body: 76%\n- Core: 62%\n- Lower Body: 48%\n- Recovery: 34%\n\n## Notes\n- Exported from the premium tracker dashboard.\n`
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'tracker-sync.md'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const renderCharacterPanel = () => (
    <article className="glass-card char-card" style={{ borderColor: activeTheme.accent }}>
      <div className="char-content">
        <div>
          <p className="eyebrow">{activePage} guardian</p>
          <h2>{activePage} Nexus</h2>
          <p>{activeTheme.subtitle} in a premium anime tracker interface.</p>
        </div>
        <div
          className="character-avatar"
          style={{
            background: `radial-gradient(circle at 30% 20%, rgba(255,255,255,0.28), transparent 24%), linear-gradient(180deg, ${activeTheme.accent}, rgba(15,23,42,0.96) 55%)`
          }}
        />
      </div>
      <div className="char-footer">
        <span className="chip" style={{ background: `${activeTheme.accent}22` }}>Epic page energy</span>
        <span className="chip" style={{ background: `${activeTheme.accent}22` }}>Strong visual focus</span>
        <span className="chip" style={{ background: `${activeTheme.accent}22` }}>Action-ready flow</span>
      </div>
    </article>
  )

  const renderDashboard = () => (
    <>
      {renderCharacterPanel()}
      <section className="page-grid">
        <article className="glass-card hero-card hero-panel" style={{ backgroundImage: `url(${dashboardImg})` }}>
          <div className="hero-overlay" />
          <div className="hero-copy-block">
            <p className="eyebrow">Master Dashboard</p>
            <h1>Command richer progress at a glance.</h1>
            <p>Monthly goals, weather, daily momentum, and project pulse — all in one cinematic view.</p>
            <div className="hero-pill">Streak: 12 days</div>
          </div>
          <div className="hero-stats">
            <div>
              <span className="stat big">{tasks.length}</span>
              <p>Active tasks</p>
            </div>
            <div>
              <span className="stat big">{completedCount}</span>
              <p>Completed</p>
            </div>
            <div>
              <span className="stat big">{Math.round(projectList.reduce((sum, item) => sum + item.progress, 0) / projectList.length)}%</span>
              <p>Project average</p>
            </div>
          </div>
        </article>
        <article className="glass-card small-card weather-card">
          <p className="eyebrow">Weather</p>
          <h2>{weatherSnapshot.place}</h2>
          <p>Keep your day aligned with the current atmosphere.</p>
          <div className="weather-metrics">
            <div>
              <span className="stat">{weatherSnapshot.temp}</span>
              <p>Temp</p>
            </div>
            <div>
              <span className="stat">{weatherSnapshot.humidity}</span>
              <p>Humidity</p>
            </div>
            <div>
              <span className="stat">{weatherSnapshot.wind}</span>
              <p>Wind</p>
            </div>
          </div>
        </article>
        <article className="glass-card small-card goal-card">
          <p className="eyebrow">Today’s Goal</p>
          <h2>Complete your sprint and log the workout.</h2>
          <p>Every major field is visible here: tasks, projects, fitness, and daily goals.</p>
          <div className="status-pill">Priority: High</div>
        </article>
      </section>
      <section className="page-grid grid-3">
        <article className="glass-card project-summary">
          <p className="eyebrow">Goal targets</p>
          <h2>Visible progress.</h2>
          <div className="progress-grid">
            {projectList.map((project) => (
              <div key={project.name} className="progress-tile">
                <h3>{project.name}</h3>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${project.progress}%`, background: project.color }} />
                </div>
                <p>{project.progress}% complete</p>
              </div>
            ))}
          </div>
        </article>
        <article className="glass-card stats-overview">
          <p className="eyebrow">Fitness snapshot</p>
          <h2>Body metrics</h2>
          <div className="stat-grid compact">
            <div>
              <span className="stat">72%</span>
              <p>Recovery</p>
            </div>
            <div>
              <span className="stat">5/7</span>
              <p>Workouts</p>
            </div>
            <div>
              <span className="stat">3.8</span>
              <p>Motion score</p>
            </div>
          </div>
        </article>
        <article className="glass-card stretch-card">
          <p className="eyebrow">Momentum</p>
          <h2>Everything mapped.</h2>
          <p>This tracker shows your full system. Keep the visuals crisp and the actions sharper.</p>
        </article>
      </section>
    </>
  )

  const renderTasks = () => (
    <>
      {renderCharacterPanel()}
      <section className="page-grid">
        <article className="glass-card stretch-card">
          <div className="section-head">
            <div>
              <p className="eyebrow">Tasks</p>
              <h2>Ship the next action.</h2>
            </div>
            <span className="badge">{completedCount}/{tasks.length} complete</span>
          </div>
          <div className="task-form">
            <input
              value={newTask}
              onChange={(event) => setNewTask(event.target.value)}
              placeholder="Add a high-impact task"
            />
            <button onClick={addTask} className="btn">Add</button>
          </div>
          <div className="task-list">
            {tasks.map((task) => (
              <button key={task.id} className={task.done ? 'task-item done' : 'task-item'} onClick={() => toggleTask(task.id)}>
                <span>{task.title}</span>
                <span>{task.done ? '✔' : '○'}</span>
              </button>
            ))}
          </div>
        </article>
        <article className="glass-card small-card image-card" style={{ backgroundImage: `url(${tasksImg})` }}>
          <div className="image-overlay" />
          <div>
            <p className="eyebrow">Focus mode</p>
            <h2>Keep your planner cinematic.</h2>
            <p>Tap to complete, keep the list sharp, and move faster through your day.</p>
          </div>
        </article>
      </section>
      <section className="page-grid grid-3">
        <article className="glass-card small-card">
          <p className="eyebrow">Next action</p>
          <h2>Highlight one task.</h2>
          <p>Choose the most important item and let the rest follow.</p>
        </article>
        <article className="glass-card small-card">
          <p className="eyebrow">Ritual</p>
          <h2>Daily review</h2>
          <p>End your day by marking what’s done and setting the next priority.</p>
        </article>
        <article className="glass-card small-card">
          <p className="eyebrow">Boost</p>
          <h2>Lean accountability</h2>
          <p>Keep the interface simple, visual, and focused on what actually moves the needle.</p>
        </article>
      </section>
    </>
  )

  const renderProjects = () => {
    const projectProgress = projectList.reduce((sum, project) => sum + project.progress, 0) / projectList.length

    return (
      <>
        {renderCharacterPanel()}
        <section className="page-grid">
          <article className="glass-card stretch-card">
            <div className="section-head">
              <div>
                <p className="eyebrow">Projects</p>
                <h2>Obsidian sync ready.</h2>
              </div>
              <span className="badge">{Math.round(projectProgress)}%</span>
            </div>
            <div className="project-grid">
              {projectList.map((project) => (
                <div className="project-card" key={project.name}>
                  <h3>{project.name}</h3>
                  <p className="project-detail">{project.progress}% complete</p>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${project.progress}%`, background: project.color }} />
                  </div>
                </div>
              ))}
            </div>
          </article>
          <article className="glass-card small-card image-card" style={{ backgroundImage: `url(${projectsImg})` }}>
            <div className="image-overlay" />
            <div>
              <p className="eyebrow">Vault sync</p>
              <h2>Export to Obsidian.</h2>
              <p>Download your current tracker snapshot as Markdown and drop it into your vault.</p>
              <button onClick={downloadObsidianSync} className="btn">Export .md</button>
            </div>
          </article>
        </section>
      </>
    )
  }

  const renderFitness = () => (
    <>
      {renderCharacterPanel()}
      <section className="page-grid">
        <article className="glass-card stretch-card">
          <div className="section-head">
            <div>
              <p className="eyebrow">Fitness</p>
              <h2>Body stats, workout plan, recovery.</h2>
            </div>
            <span className="badge">Peak zone</span>
          </div>
          <div className="body-grid">
            <div className="stat-panel">
              <h3>Body stats</h3>
              <div className="stat-grid compact">
                <div><span className="stat">78 kg</span><p>Weight</p></div>
                <div><span className="stat">22%</span><p>Body fat</p></div>
                <div><span className="stat">68 bpm</span><p>Rest HR</p></div>
              </div>
            </div>
            <div className="stat-panel">
              <h3>Workout rhythm</h3>
              <ul className="detail-list">
                <li>Strength circuit — 45 min</li>
                <li>Mobility flow — 20 min</li>
                <li>Cardio burst — 15 min</li>
              </ul>
            </div>
          </div>
        </article>
        <article className="glass-card small-card image-card" style={{ backgroundImage: `url(${fitnessImg})` }}>
          <div className="image-overlay" />
          <div>
            <p className="eyebrow">Training</p>
            <h2>Progress feels cinematic.</h2>
            <p>Track strength, endurance, and recovery in one premium dashboard.</p>
          </div>
        </article>
      </section>
      <section className="page-grid grid-3">
        {fitnessMetrics.map((metric) => (
          <article key={metric.label} className="glass-card small-card">
            <p className="eyebrow">{metric.label}</p>
            <h2>{metric.value}</h2>
            <p>Stay on track by keeping this metric in your daily review.</p>
          </article>
        ))}
      </section>
    </>
  )

  const renderFacts = () => (
    <>
      {renderCharacterPanel()}
      <section className="page-grid">
        <article className="glass-card stretch-card facts-card">
          <div className="section-head">
            <div>
              <p className="eyebrow">Facts</p>
              <h2>Unknown truth for today.</h2>
            </div>
            <button onClick={fetchFact} className="btn" disabled={fetchingFact}>
              {fetchingFact ? 'Loading…' : 'Refresh fact'}
            </button>
          </div>
          <p className="fact-copy">Discover a daily insight that helps build knowledge without wasting time.</p>
          <div className="fact-panel">
            <p>{dailyFact}</p>
          </div>
          {factError && <p className="error">{factError}</p>}
          <div className="fact-history">
            {factsHistory.slice(0, 3).map((fact, index) => (
              <div key={index} className="history-item">
                <span>Fact {index + 1}</span>
                <p>{fact}</p>
              </div>
            ))}
          </div>
        </article>
      </section>
    </>
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span>⚡</span>
          <div>
            <h1>Tracker</h1>
            <p>command center</p>
          </div>
        </div>
        <nav>
          {pages.map((page) => (
            <button
              key={page}
              className={page === activePage ? 'nav-item active' : 'nav-item'}
              onClick={() => setActivePage(page)}
            >
              {page}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <p>Built for premium anime energy and real daily momentum.</p>
        </div>
      </aside>
      <main className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow">{activePage}</p>
            <h2>{activePage === 'Facts' ? 'Daily Facts' : `${activePage} overview`}</h2>
          </div>
          <div className="status-pill">Ready</div>
        </header>
        {activePage === 'Dashboard' && renderDashboard()}
        {activePage === 'Tasks' && renderTasks()}
        {activePage === 'Projects' && renderProjects()}
        {activePage === 'Fitness' && renderFitness()}
        {activePage === 'Facts' && renderFacts()}
      </main>
    </div>
  )
}

export default App
