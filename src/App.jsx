import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, Check,
  ChevronLeft, ChevronRight, CircleHelp, Clock3, Dumbbell, Flame, LayoutDashboard,
  Leaf, Menu, MoreHorizontal, Plus, Settings2, Target, Trash2, TrendingDown,
  UtensilsCrossed, Weight, X,
} from 'lucide-react'

const dayKey = (date = new Date()) => {
  const d = new Date(date)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const moveDay = (key, amount) => {
  const [year, month, day] = key.split('-').map(Number)
  return dayKey(new Date(year, month - 1, day + amount))
}
const prettyDate = (key, options = { weekday: 'long', month: 'long', day: 'numeric' }) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', options)
}
const id = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`
const clamp = (n, min = 0, max = 100) => Math.min(max, Math.max(min, n))
const number = (value) => Number(value) || 0

function sampleData() {
  const today = dayKey()
  return {
    sample: true,
    goals: { calories: 2200, protein: 150, carbs: 240, fat: 70, targetWeight: 72, workouts: 4 },
    weights: [
      { date: moveDay(today, -6), value: 76.8 },
      { date: moveDay(today, -5), value: 76.5 },
      { date: moveDay(today, -4), value: 76.6 },
      { date: moveDay(today, -3), value: 76.1 },
      { date: moveDay(today, -2), value: 75.9 },
      { date: moveDay(today, -1), value: 75.8 },
      { date: today, value: 75.6 },
    ],
    foods: [
      { id: id(), date: today, name: 'Greek yogurt & berries', meal: 'Breakfast', calories: 280, protein: 22, carbs: 34, fat: 6 },
      { id: id(), date: today, name: 'Chicken rice bowl', meal: 'Lunch', calories: 620, protein: 48, carbs: 72, fat: 16 },
      { id: id(), date: today, name: 'Protein shake', meal: 'Snack', calories: 180, protein: 30, carbs: 8, fat: 3 },
    ],
    workouts: [
      { id: id(), date: today, name: 'Upper body strength', category: 'Strength', minutes: 55, note: 'Bench press, rows, shoulder press' },
      { id: id(), date: moveDay(today, -2), name: 'Morning run', category: 'Cardio', minutes: 35, note: 'Easy pace · 5 km' },
      { id: id(), date: moveDay(today, -4), name: 'Lower body strength', category: 'Strength', minutes: 60, note: 'Squats, lunges, deadlifts' },
    ],
  }
}

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem('pace-data'))
    if (saved && saved.goals && Array.isArray(saved.foods) && Array.isArray(saved.workouts) && Array.isArray(saved.weights)) return saved
  } catch { /* Use starter data if saved data cannot be read. */ }
  return sampleData()
}

function App() {
  const [data, setData] = useState(loadData)
  const [view, setView] = useState(() => window.location.hash === '#activity' ? 'activity' : 'overview')
  const [selectedDate, setSelectedDate] = useState(dayKey)
  const [modal, setModal] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => { localStorage.setItem('pace-data', JSON.stringify(data)) }, [data])
  useEffect(() => {
    const onHashChange = () => setView(window.location.hash === '#activity' ? 'activity' : 'overview')
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const todayFoods = useMemo(() => data.foods.filter((food) => food.date === selectedDate), [data.foods, selectedDate])
  const dayWorkouts = useMemo(() => data.workouts.filter((workout) => workout.date === selectedDate), [data.workouts, selectedDate])
  const totals = useMemo(() => todayFoods.reduce((sum, food) => ({
    calories: sum.calories + number(food.calories), protein: sum.protein + number(food.protein),
    carbs: sum.carbs + number(food.carbs), fat: sum.fat + number(food.fat),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [todayFoods])
  const latestWeight = [...data.weights].sort((a, b) => b.date.localeCompare(a.date))[0]
  const firstWeight = [...data.weights].sort((a, b) => a.date.localeCompare(b.date))[0]
  const weightDelta = latestWeight && firstWeight ? +(latestWeight.value - firstWeight.value).toFixed(1) : 0
  const weekStart = moveDay(dayKey(), -6)
  const weeklyWorkouts = data.workouts.filter((item) => item.date >= weekStart && item.date <= dayKey()).length
  const dateLabel = selectedDate === dayKey() ? 'Today' : prettyDate(selectedDate, { weekday: 'short', month: 'short', day: 'numeric' })

  const update = (key, value) => setData((current) => ({ ...current, [key]: value }))
  const remove = (key, entryId) => setData((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== entryId) }))
  const close = () => setModal(null)
  const chooseView = (next) => { setView(next); window.location.hash = next === 'activity' ? 'activity' : 'overview'; setMobileNav(false); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><Activity size={24} strokeWidth={2.7} /></div><span>pace<span className="brand-dot">.</span></span></div>
        <div className="nav-group-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={view === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => chooseView('overview')}><LayoutDashboard size={19} /> Overview</button>
          <button className={view === 'activity' ? 'nav-item active' : 'nav-item'} onClick={() => chooseView('activity')}><Dumbbell size={19} /> Activity</button>
        </nav>
        <div className="sidebar-spacer" />
        <div className="sidebar-tip"><div className="tip-icon"><Target size={19} /></div><strong>Small steps, big change.</strong><p>Consistency is the real goal. Keep showing up for yourself.</p><span className="tip-dots"><i /><i /><i /></span></div>
        <button className="nav-item settings-link" onClick={() => { setModal('settings'); setMobileNav(false) }}><Settings2 size={19} /> Settings</button>
        <div className="sidebar-footer"><span className="avatar">DS</span><div><strong>Your space</strong><small>Personal dashboard</small></div><MoreHorizontal size={20} /></div>
      </aside>

      {mobileNav && <button className="nav-scrim" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
      <main className="main-content">
        <header className="topbar"><button className="mobile-menu icon-button" aria-label="Open menu" onClick={() => setMobileNav(true)}><Menu size={22} /></button><div className="breadcrumb">MY WORKSPACE <ChevronRight size={13} /> <strong>{view === 'overview' ? 'OVERVIEW' : 'ACTIVITY'}</strong></div><div className="topbar-right"><span className="today-pill"><span className="pulse-dot" /> {prettyDate(dayKey(), { weekday: 'short', month: 'short', day: 'numeric' })}</span><span className="top-avatar">DS</span></div></header>

        <div className="page-content">
          {view === 'overview' ? <>
            <div className="page-heading"><div><div className="eyebrow">YOUR FITNESS JOURNEY <span className="eyebrow-line" /></div><h1>Make today count<span className="heading-period">.</span></h1><p>A little progress every day adds up. Here's your overview.</p></div><button className="primary-button heading-action" onClick={() => setModal('food')}><Plus size={18} /> Log food</button></div>
            {data.sample && <div className="sample-banner"><CircleHelp size={17} /><span>You're viewing sample entries. Add your own, or <button onClick={() => setModal('settings')}>start fresh</button>.</span></div>}
            <div className="date-row"><div className="section-heading"><h2>Daily snapshot</h2><span>Track what matters today</span></div><div className="date-switcher"><button aria-label="Previous day" onClick={() => setSelectedDate(moveDay(selectedDate, -1))}><ChevronLeft size={17} /></button><span><CalendarDays size={16} /> {dateLabel}</span><button aria-label="Next day" disabled={selectedDate >= dayKey()} onClick={() => setSelectedDate(moveDay(selectedDate, 1))}><ChevronRight size={17} /></button></div></div>
            <div className="stat-grid">
              <StatCard icon={Flame} label="CALORIES EATEN" value={totals.calories.toLocaleString()} unit="kcal" detail={`${Math.max(0, data.goals.calories - totals.calories).toLocaleString()} remaining`} tone="orange" progress={totals.calories / data.goals.calories} />
              <StatCard icon={Weight} label="CURRENT WEIGHT" value={latestWeight ? latestWeight.value.toFixed(1) : '—'} unit="kg" detail={latestWeight ? `${Math.abs(weightDelta).toFixed(1)} kg ${weightDelta <= 0 ? 'down' : 'up'} overall` : 'Add your first weigh-in'} tone="purple" action={() => setModal('weight')} />
              <StatCard icon={Dumbbell} label="WORKOUTS THIS WEEK" value={weeklyWorkouts} unit={`/ ${data.goals.workouts}`} detail={`${Math.max(0, data.goals.workouts - weeklyWorkouts)} to reach your goal`} tone="blue" progress={weeklyWorkouts / data.goals.workouts} />
              <StatCard icon={Target} label="PROTEIN GOAL" value={totals.protein} unit="g" detail={`${Math.max(0, data.goals.protein - totals.protein)}g left to go`} tone="green" progress={totals.protein / data.goals.protein} />
            </div>
            <div className="dashboard-grid">
              <section className="card weight-card"><div className="card-heading"><div><span className="card-kicker">BODY METRICS</span><h2>Weight progress</h2></div><button className="subtle-button" onClick={() => setModal('weight')}><Plus size={16} /> Log weight</button></div><div className="weight-summary"><div><strong>{latestWeight ? latestWeight.value.toFixed(1) : '—'}</strong><span>kg current</span></div>{latestWeight && <div className={`change-pill ${weightDelta > 0 ? 'up' : ''}`}>{weightDelta <= 0 ? <TrendingDown size={15} /> : <ArrowUpRight size={15} />}{Math.abs(weightDelta).toFixed(1)} kg since first log</div>}</div><WeightChart weights={data.weights} /><div className="card-foot"><span><span className="legend-dot" /> Your weight</span><span>Goal: <strong>{data.goals.targetWeight} kg</strong></span></div></section>
              <section className="card macros-card"><div className="card-heading"><div><span className="card-kicker">NUTRITION</span><h2>Macros breakdown</h2></div><span className="small-badge">{dateLabel}</span></div><div className="macro-content"><div className="donut-wrap"><div className="donut" style={{ background: macroGradient(totals) }}><div className="donut-hole"><span>TOTAL</span><strong>{totals.calories.toLocaleString()}</strong><small>kcal eaten</small></div></div></div><div className="macro-legend"><MacroLine label="Protein" value={totals.protein} goal={data.goals.protein} color="var(--green)" /><MacroLine label="Carbs" value={totals.carbs} goal={data.goals.carbs} color="var(--blue)" /><MacroLine label="Fats" value={totals.fat} goal={data.goals.fat} color="var(--yellow)" /></div></div><div className="macro-foot"><span>Daily calorie goal</span><strong>{Math.round(clamp(totals.calories / data.goals.calories * 100))}% <span>of {data.goals.calories.toLocaleString()} kcal</span></strong></div><div className="progress-track"><span style={{ width: `${clamp(totals.calories / data.goals.calories * 100)}%` }} /></div></section>
              <section className="card food-card"><div className="card-heading"><div><span className="card-kicker">FOOD DIARY</span><h2>Food log</h2></div><button className="text-button" onClick={() => setModal('food')}>Add food <ArrowRight size={16} /></button></div>{todayFoods.length ? <div className="food-list">{todayFoods.map((food) => <div className="food-row" key={food.id}><span className="food-icon"><UtensilsCrossed size={18} /></span><div className="food-main"><strong>{food.name}</strong><small>{food.meal} · P {food.protein}g · C {food.carbs}g · F {food.fat}g</small></div><div className="food-calories"><strong>{food.calories}</strong><small>kcal</small></div><button className="row-delete" aria-label={`Delete ${food.name}`} title="Delete food" onClick={() => remove('foods', food.id)}><Trash2 size={16} /></button></div>)}</div> : <EmptyState icon={UtensilsCrossed} text="No food logged for this day." action="Log your first meal" onClick={() => setModal('food')} />}</section>
              <section className="card activity-card"><div className="card-heading"><div><span className="card-kicker">MOVEMENT</span><h2>Activity</h2></div><button className="text-button" onClick={() => chooseView('activity')}>View all <ArrowRight size={16} /></button></div>{dayWorkouts.length ? dayWorkouts.map((workout) => <div className="mini-workout" key={workout.id}><span className="workout-icon"><Dumbbell size={21} /></span><div><strong>{workout.name}</strong><small>{workout.category} · {workout.minutes} min</small></div><span className="done-check"><Check size={16} /></span></div>) : <EmptyState icon={Dumbbell} text="No workout logged for this day." action="Add a workout" onClick={() => setModal('workout')} />}<button className="activity-add" onClick={() => setModal('workout')}><Plus size={17} /> Log a workout</button></section>
            </div>
          </> : <ActivityPage data={data} selectedDate={selectedDate} setSelectedDate={setSelectedDate} weeklyWorkouts={weeklyWorkouts} openWorkout={() => setModal('workout')} removeWorkout={(entryId) => remove('workouts', entryId)} />}
          <footer className="footer">Made for your journey <span>✳</span> One day at a time.</footer>
        </div>
      </main>
      {modal && <Modal title={{ food: 'Log food', weight: 'Log weight', workout: 'Log workout', settings: 'Your goals' }[modal]} onClose={close}>
        {modal === 'food' && <FoodForm date={selectedDate} onSave={(entry) => { update('foods', [entry, ...data.foods]); close() }} />}
        {modal === 'weight' && <WeightForm date={selectedDate} initial={data.weights.find((entry) => entry.date === selectedDate)?.value} onSave={(entry) => { update('weights', [...data.weights.filter((item) => item.date !== entry.date), entry]); close() }} />}
        {modal === 'workout' && <WorkoutForm date={selectedDate} onSave={(entry) => { update('workouts', [entry, ...data.workouts]); close() }} />}
        {modal === 'settings' && <SettingsForm goals={data.goals} sample={data.sample} onSave={(goals) => { setData((current) => ({ ...current, goals })); close() }} onClear={() => { setData({ ...sampleData(), sample: false, weights: [], foods: [], workouts: [] }); close() }} />}
      </Modal>}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, unit, detail, tone, progress, action }) {
  return <div className={`stat-card stat-${tone}`}><div className="stat-top"><span className="stat-icon"><Icon size={20} strokeWidth={2.1} /></span>{action && <button className="stat-action" aria-label="Log weight" onClick={action}><Plus size={17} /></button>}</div><span className="stat-label">{label}</span><div className="stat-value">{value} <span>{unit}</span></div><div className="stat-bottom"><span>{detail}</span>{progress !== undefined && <div className="mini-track"><i style={{ width: `${clamp(progress * 100)}%` }} /></div>}</div></div>
}

function WeightChart({ weights }) {
  const points = [...weights].sort((a, b) => a.date.localeCompare(b.date)).slice(-7)
  if (!points.length) return <div className="chart-empty">Your weight trend will appear after your first weigh-in.</div>
  const min = Math.min(...points.map((item) => number(item.value))) - 0.5
  const max = Math.max(...points.map((item) => number(item.value))) + 0.5
  const range = Math.max(1, max - min)
  const x = (i) => points.length === 1 ? 50 : 32 + (i / (points.length - 1)) * 536
  const y = (value) => 168 - ((number(value) - min) / range) * 128
  const line = points.map((item, i) => `${i ? 'L' : 'M'} ${x(i)} ${y(item.value)}`).join(' ')
  const area = `${line} L ${x(points.length - 1)} 188 L ${x(0)} 188 Z`
  return <div className="chart-wrap"><div className="chart-y-labels"><span>{max.toFixed(1)}</span><span>{((max + min) / 2).toFixed(1)}</span><span>{min.toFixed(1)}</span></div><svg viewBox="0 0 600 205" role="img" aria-label="Weight trend over recent entries" preserveAspectRatio="none"><defs><linearGradient id="weight-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#82ce93" stopOpacity=".25"/><stop offset="100%" stopColor="#82ce93" stopOpacity="0"/></linearGradient></defs><path d="M 0 40 H 600 M 0 104 H 600 M 0 168 H 600" fill="none" stroke="#e9eeeb" strokeDasharray="4 6"/><path d={area} fill="url(#weight-fill)"/><path d={line} fill="none" stroke="#40ae64" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>{points.map((item, i) => <circle key={item.date} cx={x(i)} cy={y(item.value)} r={i === points.length - 1 ? 7 : 4} fill={i === points.length - 1 ? '#40ae64' : '#fff'} stroke="#40ae64" strokeWidth="3" vectorEffect="non-scaling-stroke"><title>{prettyDate(item.date)}: {item.value} kg</title></circle>)}</svg><div className="chart-x-labels">{points.map((item) => <span key={item.date}>{prettyDate(item.date, { weekday: 'short' })}</span>)}</div></div>
}

function macroGradient(totals) {
  const proteinCalories = totals.protein * 4
  const carbCalories = totals.carbs * 4
  const fatCalories = totals.fat * 9
  const total = proteinCalories + carbCalories + fatCalories
  if (!total) return 'conic-gradient(#e9eeeb 0 100%)'
  const protein = proteinCalories / total * 100
  const carbs = protein + carbCalories / total * 100
  return `conic-gradient(var(--green) 0 ${protein}%, var(--blue) ${protein}% ${carbs}%, var(--yellow) ${carbs}% 100%)`
}

function MacroLine({ label, value, goal, color }) {
  return <div className="macro-line"><div className="macro-line-top"><span><i style={{ background: color }} />{label}</span><strong>{value}<em> / {goal}g</em></strong></div><div className="macro-track"><i style={{ background: color, width: `${clamp(value / goal * 100)}%` }} /></div></div>
}

function EmptyState({ icon: Icon, text, action, onClick }) {
  return <div className="empty-state"><span><Icon size={22} /></span><p>{text}</p><button onClick={onClick}>{action} <ArrowRight size={15} /></button></div>
}

function ActivityPage({ data, selectedDate, setSelectedDate, weeklyWorkouts, openWorkout, removeWorkout }) {
  const sessions = [...data.workouts].sort((a, b) => b.date.localeCompare(a.date))
  const totalMinutes = data.workouts.reduce((sum, workout) => sum + number(workout.minutes), 0)
  const currentWeek = Array.from({ length: 7 }, (_, i) => moveDay(dayKey(), i - 6))
  return <><div className="page-heading activity-heading"><div><div className="eyebrow">YOUR MOVEMENT <span className="eyebrow-line" /></div><h1>Keep moving<span className="heading-period">.</span></h1><p>Every session is a step toward a stronger you.</p></div><button className="primary-button heading-action" onClick={openWorkout}><Plus size={18} /> Log workout</button></div><div className="activity-hero"><div><span className="hero-kicker"><span className="hero-sparkle">✳</span> YOUR WEEK IN MOTION</span><h2>You're building<br />momentum.</h2><p>Show up, do the work, feel the difference.</p><button onClick={openWorkout}>Add a session <ArrowRight size={17} /></button></div><div className="hero-art"><div className="hero-circle circle-one"/><div className="hero-circle circle-two"/><Dumbbell size={112} strokeWidth={1.15} /></div></div><div className="activity-stats"><div><span className="activity-stat-icon green"><Dumbbell size={21}/></span><small>WORKOUTS THIS WEEK</small><strong>{weeklyWorkouts}<span> / {data.goals.workouts}</span></strong><p>{Math.max(0, data.goals.workouts - weeklyWorkouts)} sessions until your weekly goal</p></div><div><span className="activity-stat-icon blue"><Clock3 size={21}/></span><small>TOTAL TIME LOGGED</small><strong>{totalMinutes}<span> min</span></strong><p>Every minute counts</p></div><div><span className="activity-stat-icon orange"><Flame size={21}/></span><small>ALL-TIME SESSIONS</small><strong>{data.workouts.length}</strong><p>Keep your streak going</p></div></div><section className="card week-card"><div className="card-heading"><div><span className="card-kicker">CONSISTENCY</span><h2>The last 7 days</h2></div><span className="small-badge">This week</span></div><div className="week-days">{currentWeek.map((date) => { const count = data.workouts.filter((item) => item.date === date).length; return <button key={date} className={`week-day ${date === selectedDate ? 'selected' : ''}`} onClick={() => setSelectedDate(date)} title={prettyDate(date)}><span>{prettyDate(date, { weekday: 'short' })}</span><i className={count ? 'completed' : ''}>{count ? <Check size={18} /> : prettyDate(date, { day: 'numeric' })}</i><small>{count ? `${count} session${count > 1 ? 's' : ''}` : 'Rest day'}</small></button> })}</div></section><section className="card sessions-card"><div className="card-heading"><div><span className="card-kicker">YOUR LOG</span><h2>Workout history</h2></div><button className="subtle-button" onClick={openWorkout}><Plus size={16} /> Add activity</button></div>{sessions.length ? <div className="sessions-list">{sessions.map((workout) => <div className="session-row" key={workout.id}><span className={`session-icon ${workout.category.toLowerCase()}`}><Dumbbell size={22}/></span><div className="session-main"><strong>{workout.name}</strong><small>{workout.note || workout.category}</small></div><span className="session-category">{workout.category}</span><span className="session-time"><Clock3 size={15} /> {workout.minutes} min</span><span className="session-date">{prettyDate(workout.date, { month: 'short', day: 'numeric' })}</span><button className="row-delete" title="Delete workout" aria-label={`Delete ${workout.name}`} onClick={() => removeWorkout(workout.id)}><Trash2 size={17}/></button></div>)}</div> : <EmptyState icon={Dumbbell} text="No workouts yet. Your first session starts here." action="Log a workout" onClick={openWorkout}/>}</section></>
}

function Modal({ title, onClose, children }) {
  useEffect(() => { const onKey = (event) => { if (event.key === 'Escape') onClose() }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey) }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="modal" role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><div><span className="card-kicker">PACE TRACKER</span><h2>{title}</h2></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={21} /></button></div>{children}</div></div>
}

function Field({ label, children, hint }) { return <label className="form-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label> }

function FoodForm({ date, onSave }) {
  const [form, setForm] = useState({ name: '', meal: 'Breakfast', calories: '', protein: '', carbs: '', fat: '' })
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  return <form onSubmit={(event) => { event.preventDefault(); onSave({ id: id(), date, name: form.name.trim(), meal: form.meal, calories: number(form.calories), protein: number(form.protein), carbs: number(form.carbs), fat: number(form.fat) }) }}><p className="form-intro">Adding to {prettyDate(date)}. Include macros to see your daily breakdown.</p><Field label="Food name"><input autoFocus required maxLength="80" placeholder="e.g. Oatmeal with banana" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field><Field label="Meal"><select value={form.meal} onChange={(e) => set('meal', e.target.value)}><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></Field><div className="form-grid"><Field label="Calories (kcal)"><input required type="number" min="0" max="10000" placeholder="350" value={form.calories} onChange={(e) => set('calories', e.target.value)} /></Field><Field label="Protein (g)"><input type="number" min="0" max="1000" placeholder="25" value={form.protein} onChange={(e) => set('protein', e.target.value)} /></Field><Field label="Carbs (g)"><input type="number" min="0" max="1000" placeholder="45" value={form.carbs} onChange={(e) => set('carbs', e.target.value)} /></Field><Field label="Fat (g)"><input type="number" min="0" max="1000" placeholder="10" value={form.fat} onChange={(e) => set('fat', e.target.value)} /></Field></div><button className="primary-button form-submit" type="submit"><Plus size={18} /> Add food</button></form>
}

function WeightForm({ date, initial, onSave }) {
  const [value, setValue] = useState(initial ?? '')
  return <form onSubmit={(event) => { event.preventDefault(); onSave({ date, value: number(value) }) }}><p className="form-intro">Record your weight for {prettyDate(date)}. You can update this day's entry later.</p><Field label="Weight (kg)"><input autoFocus required type="number" step="0.1" min="20" max="500" placeholder="75.6" value={value} onChange={(e) => setValue(e.target.value)} /></Field><button className="primary-button form-submit" type="submit"><Check size={18} /> Save weight</button></form>
}

function WorkoutForm({ date, onSave }) {
  const [form, setForm] = useState({ name: '', category: 'Strength', minutes: '', note: '' })
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  return <form onSubmit={(event) => { event.preventDefault(); onSave({ id: id(), date, name: form.name.trim(), category: form.category, minutes: number(form.minutes), note: form.note.trim() }) }}><p className="form-intro">Add a completed session for {prettyDate(date)}.</p><Field label="Activity name"><input autoFocus required maxLength="80" placeholder="e.g. Full body strength" value={form.name} onChange={(e) => set('name', e.target.value)} /></Field><div className="form-grid"><Field label="Type"><select value={form.category} onChange={(e) => set('category', e.target.value)}><option>Strength</option><option>Cardio</option><option>Mobility</option><option>Sports</option><option>Other</option></select></Field><Field label="Duration (minutes)"><input required type="number" min="1" max="1440" placeholder="45" value={form.minutes} onChange={(e) => set('minutes', e.target.value)} /></Field></div><Field label="Notes (optional)"><textarea rows="3" maxLength="240" placeholder="Exercises, sets, distance, or how it felt" value={form.note} onChange={(e) => set('note', e.target.value)} /></Field><button className="primary-button form-submit" type="submit"><Plus size={18} /> Save workout</button></form>
}

function SettingsForm({ goals, sample, onSave, onClear }) {
  const [form, setForm] = useState(goals)
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }))
  return <form onSubmit={(event) => { event.preventDefault(); onSave(Object.fromEntries(Object.entries(form).map(([key, value]) => [key, number(value)]))) }}><p className="form-intro">Set the targets that work for you. You can change them anytime.</p><div className="form-grid"><Field label="Daily calories"><input type="number" required min="500" max="10000" value={form.calories} onChange={(e) => set('calories', e.target.value)} /></Field><Field label="Target weight (kg)"><input type="number" required step="0.1" min="20" max="500" value={form.targetWeight} onChange={(e) => set('targetWeight', e.target.value)} /></Field><Field label="Protein (g)"><input type="number" required min="1" max="1000" value={form.protein} onChange={(e) => set('protein', e.target.value)} /></Field><Field label="Carbs (g)"><input type="number" required min="1" max="1000" value={form.carbs} onChange={(e) => set('carbs', e.target.value)} /></Field><Field label="Fat (g)"><input type="number" required min="1" max="1000" value={form.fat} onChange={(e) => set('fat', e.target.value)} /></Field><Field label="Weekly workouts"><input type="number" required min="1" max="14" value={form.workouts} onChange={(e) => set('workouts', e.target.value)} /></Field></div><button className="primary-button form-submit" type="submit"><Check size={18} /> Save goals</button><div className="settings-footer"><p>{sample ? 'Ready to use your own data?' : 'Your entries are saved only in this browser.'}</p><button type="button" onClick={() => { if (window.confirm('Remove all food, weight, and workout entries? This cannot be undone.')) onClear() }}>Start fresh and clear entries</button></div></form>
}

export default App
