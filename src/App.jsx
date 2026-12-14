
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import './App.css'

import Home from './pages/Home'
import Listings from './pages/Listings'
import About from './pages/About'

const initialItems = [
  { id: 1, title: 'iPhone 13 telefon', category: 'Elektronika', place: 'Namangan, Chortoq', date: '14-dekabr', status: 'Yo‘qolgan', icon: '📱', description: 'Qora rangli iPhone 13. Topgan odamdan xabar berishini so‘rayman.' },
  { id: 2, title: 'Qora hamyon', category: 'Shaxsiy buyumlar', place: 'Namangan shahri', date: '13-dekabr', status: 'Topilgan', icon: '👛', description: 'Ichida hujjatlar bor qora hamyon topildi.' },
  { id: 3, title: 'Avtomobil kaliti', category: 'Kalitlar', place: 'Chortoq tumani', date: '12-dekabr', status: 'Yo‘qolgan', icon: '🔑', description: 'Avtomobil kaliti yo‘qolgan. Topgan odam bog‘lansin.' },
  { id: 4, title: 'Talabalik guvohnomasi', category: 'Hujjatlar', place: 'Namangan', date: '11-dekabr', status: 'Topilgan', icon: '🪪', description: 'Talabalik guvohnomasi topildi.' },
]

function AppContent() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('lostfound-theme') || 'night'
  )

  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('lostfound-items')
    return saved ? JSON.parse(saved) : initialItems
  })

  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState(null)

  const [form, setForm] = useState({
    title: '',
    category: 'Boshqa',
    place: '',
    status: 'Yo‘qolgan',
    description: ''
  })

  useEffect(() => {
    localStorage.setItem('lostfound-items', JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem('lostfound-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme(prev => prev === 'day' ? 'night' : 'day')
  }

  function addItem(e) {
    e.preventDefault()

    const newItem = {
      ...form,
      id: Date.now(),
      date: new Date().toLocaleDateString('uz-UZ'),
      icon: '📦'
    }

    setItems(prev => [newItem, ...prev])
    setShowForm(false)

    setForm({
      title: '',
      category: 'Boshqa',
      place: '',
      status: 'Yo‘qolgan',
      description: ''
    })
  }

  return (
    <div className={`app ${theme}`}>
      <header className="navbar">
        <Link className="brand" to="/">
          <span className="brand-icon">⌕</span> Lost<span>Found</span>
        </Link>

        <nav>
          <Link to="/">Bosh sahifa</Link>
          <Link to="/elonlar">E'lonlar</Link>
          <Link to="/about">Biz haqimizda</Link>
        </nav>

        <div className="nav-actions">
          <button className="theme-btn" onClick={toggleTheme}>
            {theme === 'day' ? '🌙 Tungi rejim' : '☀️ Kunduzgi rejim'}
          </button>

          <button className="add-btn" onClick={() => setShowForm(true)}>
            + E'lon berish
          </button>
        </div>
      </header>

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                items={items}
                openForm={() => setShowForm(true)}
              />
            }
          />

          <Route
            path="/elonlar"
            element={
              <Listings
                items={items}
                onSelect={setSelected}
              />
            }
          />

          <Route path="/about" element={<About />} />

          <Route
            path="*"
            element={
              <section className="about">
                <h2>Sahifa topilmadi</h2>
                <Link to="/">Bosh sahifaga qaytish</Link>
              </section>
            }
          />
        </Routes>
      </main>

      <footer>© 2026 LostFound. Barcha huquqlar himoyalangan.</footer>

      {showForm && (
        <div className="modal-bg" onClick={() => setShowForm(false)}>
          <form
            className="modal"
            onSubmit={addItem}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="close"
              onClick={() => setShowForm(false)}
            >
              ×
            </button>

            <h2>Yangi e’lon joylashtirish</h2>

            <label>
              Buyum nomi
              <input
                required
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="Masalan: Telefon, hamyon..."
              />
            </label>

            <label>
              Kategoriya
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {['Boshqa', 'Elektronika', 'Hujjatlar', 'Shaxsiy buyumlar', 'Kalitlar', 'Kiyim-kechak'].map(x => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>

            <label>
              Manzil
              <input
                required
                value={form.place}
                onChange={e => setForm({ ...form, place: e.target.value })}
                placeholder="Viloyat, tuman yoki manzil"
              />
            </label>

            <label>
              Holati
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
              >
                <option>Yo‘qolgan</option>
                <option>Topilgan</option>
              </select>
            </label>

            <label>
              Qo‘shimcha ma’lumot
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Buyum haqida yozing..."
              />
            </label>

            <button className="add-btn submit" type="submit">
              E’lonni joylashtirish
            </button>
          </form>
        </div>
      )}

      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>
              ×
            </button>

            <div className="item-icon large-icon">{selected.icon}</div>

            <span className={selected.status === 'Topilgan' ? 'status found' : 'status lost'}>
              {selected.status}
            </span>

            <h2>{selected.title}</h2>
            <p>{selected.description}</p>
            <p>📍 {selected.place}</p>
            <p>📅 {selected.date}</p>

            <button
              className="add-btn submit"
              onClick={() => setSelected(null)}
            >
              Yopish
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
