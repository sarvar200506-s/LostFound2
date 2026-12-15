
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { supabase } from './supabase'
import './App.css'

import Home from './pages/Home'
import Listings from './pages/Listings'
import About from './pages/About'

function AppContent() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('lostfound-theme') || 'night'
  )

  const [items, setItems] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [selected, setSelected] = useState(null)
  const [saving, setSaving] = useState(false)

  // Administrator holati
  const [user, setUser] = useState(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)

  // Login oynasi
  const [showLogin, setShowLogin] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)

  const [form, setForm] = useState({
    title: '',
    category: 'Boshqa',
    place: '',
    status: 'Yo‘qolgan',
    description: '',
    image: null
  })

  // Supabase'dan e'lonlarni olish
  useEffect(() => {
    async function loadItems() {
      const { data, error } = await supabase
        .from('items')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('E’lonlarni yuklashda xato:', error)
        alert('E’lonlarni yuklashda xato: ' + error.message)
        return
      }

      setItems(data || [])
    }

    loadItems()
  }, [])

  // Foydalanuvchining login holatini tekshirish
  useEffect(() => {
    let mounted = true

    async function getSession() {
      const { data, error } = await supabase.auth.getSession()

      if (error) console.error(error.message)

      if (mounted) {
        setUser(data.session?.user || null)
        setAuthChecked(true)
      }
    }

    getSession()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null)
      }
    )

    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  // Kirgan foydalanuvchi administrator ekanini tekshirish
  useEffect(() => {
    let active = true

    async function checkAdmin() {
      setIsAdmin(false)

      if (!user) return

      const { data, error } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle()

      if (error) {
        console.error('Admin tekshiruvida xato:', error.message)
      }

      if (active) {
        setIsAdmin(Boolean(data))
      }
    }

    checkAdmin()

    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    localStorage.setItem('lostfound-theme', theme)
  }, [theme])

  function toggleTheme() {
    setTheme(prev => prev === 'day' ? 'night' : 'day')
  }

  // Administrator sifatida kirish
  async function handleLogin(e) {
    e.preventDefault()
    setLoginLoading(true)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    setLoginLoading(false)

    if (error) {
      alert('Kirishda xatolik: ' + error.message)
      return
    }

    setPassword('')
    setShowLogin(false)
    alert('Hisobga kirildi. Administrator huquqi tekshirilmoqda.')
  }

  // Tizimdan chiqish
  async function handleLogout() {
    const { error } = await supabase.auth.signOut()

    if (error) {
      alert('Chiqishda xatolik: ' + error.message)
      return
    }

    setIsAdmin(false)
    alert('Administrator hisobidan chiqildi.')
  }

  // Yangi e'lon qo'shish
  async function addItem(e) {
    e.preventDefault()
    if (saving) return

    setSaving(true)

    try {
      let imageUrl = null

      // Rasm yuklash
      if (form.image) {
        const file = form.image
        const extension = file.name.split('.').pop()
        const filePath = `${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`

        const { error: uploadError } = await supabase.storage
          .from('lostfound-images')
          .upload(filePath, file)

        if (uploadError) {
          throw new Error('Rasm yuklashda xato: ' + uploadError.message)
        }

        const { data: urlData } = supabase.storage
          .from('lostfound-images')
          .getPublicUrl(filePath)

        imageUrl = urlData.publicUrl
      }

      const newItem = {
        title: form.title.trim(),
        category: form.category,
        place: form.place.trim(),
        status: form.status,
        description: form.description,
        date: new Date().toLocaleDateString('uz-UZ'),
        icon: '📦',
        image_url: imageUrl
      }

      // Bazaga e'lon qo'shish
      const { data, error } = await supabase
        .from('items')
        .insert([newItem])
        .select()
        .single()

      if (error) {
        throw error
      }

      setItems(prev => [data, ...prev])
      setShowForm(false)

      setForm({
        title: '',
        category: 'Boshqa',
        place: '',
        status: 'Yo‘qolgan',
        description: '',
        image: null
      })

      alert('E’lon muvaffaqiyatli joylashtirildi!')

    } catch (error) {
      console.error('E’lon qo‘shishda to‘liq xato:', error)

      alert(
        'Xatolik: ' +
        JSON.stringify({
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        })
      )
    } finally {
      setSaving(false)
    }
  }

  // E'lonni faqat administrator o'chiradi
  async function deleteItem(item) {
    if (!isAdmin) {
      alert('Bu amal faqat administrator uchun!')
      return
    }

    const { error } = await supabase
      .from('items')
      .delete()
      .eq('id', item.id)

    if (error) {
      alert('O‘chirishda xatolik: ' + error.message)
      return
    }

    setItems(prev => prev.filter(x => x.id !== item.id))

    if (selected?.id === item.id) {
      setSelected(null)
    }

    alert('E’lon o‘chirildi.')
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

          {isAdmin ? (
            <button className="theme-btn" onClick={handleLogout}>
              Admin chiqish
            </button>
          ) : (
            <button className="theme-btn" onClick={() => setShowLogin(true)}>
              Admin kirish
            </button>
          )}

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
                isAdmin={isAdmin}
                onDelete={deleteItem}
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

      {/* Administrator login oynasi */}
      {showLogin && (
        <div className="modal-bg" onClick={() => setShowLogin(false)}>
          <form
            className="modal"
            onSubmit={handleLogin}
            onClick={e => e.stopPropagation()}
          >
            <button
              type="button"
              className="close"
              onClick={() => setShowLogin(false)}
            >
              ×
            </button>

            <h2>Administrator kirishi</h2>

            <label>
              Email
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email manzilingiz"
              />
            </label>

            <label>
              Parol
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Parolingiz"
              />
            </label>

            <button
              className="add-btn submit"
              type="submit"
              disabled={loginLoading || !authChecked}
            >
              {loginLoading ? 'Tekshirilmoqda...' : 'Kirish'}
            </button>
          </form>
        </div>
      )}

      {/* Yangi e'lon oynasi */}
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

            <label>
              Buyum rasmi
              <input
                type="file"
                accept="image/*"
                onChange={e => setForm({ ...form, image: e.target.files?.[0] || null })}
              />
            </label>

            <button className="add-btn submit" type="submit" disabled={saving}>
              {saving ? 'Yuklanmoqda...' : 'E’lonni joylashtirish'}
            </button>
          </form>
        </div>
      )}

      {/* E'lon tafsilotlari */}
      {selected && (
        <div className="modal-bg" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)}>
              ×
            </button>

            {selected.image_url ? (
              <img
                src={selected.image_url}
                alt={selected.title}
                style={{
                  width: '100%',
                  maxHeight: '260px',
                  objectFit: 'contain'
                }}
              />
            ) : (
              <div className="item-icon large-icon">{selected.icon}</div>
            )}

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
