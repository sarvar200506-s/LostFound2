
import { useState } from 'react'

function Listings({ items, onSelect }) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Barchasi')

  const filtered = items.filter(item => {
    const text = `${item.title} ${item.place} ${item.category}`.toLowerCase()
    const matchesSearch = text.includes(search.toLowerCase())
    const matchesFilter = filter === 'Barchasi' || item.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <section className="listings">
      <div className="section-heading">
        <div>
          <span className="eyebrow">E'LONLAR</span>
          <h2>Barcha e’lonlar</h2>
          <p>Kerakli buyumni qidirib toping</p>
        </div>

        <span className="count">{filtered.length} ta e’lon</span>
      </div>

      <input
        className="search"
        placeholder="🔍 Buyum yoki manzilni qidiring..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="filters">
        {['Barchasi', 'Yo‘qolgan', 'Topilgan'].map(x => (
          <button
            key={x}
            className={filter === x ? 'filter active' : 'filter'}
            onClick={() => setFilter(x)}
          >
            {x}
          </button>
        ))}
      </div>

      <div className="cards">
        {filtered.map(item => (
          <article className="item-card" key={item.id}>
            <div className="item-icon">{item.icon}</div>

            <span className={item.status === 'Topilgan' ? 'status found' : 'status lost'}>
              {item.status}
            </span>

            <h3>{item.title}</h3>
            <p>{item.description}</p>

            <div className="item-meta">
              <span>📍 {item.place}</span>
              <span>📅 {item.date}</span>
            </div>

            <button
              className="details-btn"
              onClick={() => onSelect(item)}
            >
              Batafsil ko‘rish →
            </button>
          </article>
        ))}

        {filtered.length === 0 && (
          <p className="empty">Hech qanday e’lon topilmadi.</p>
        )}
      </div>
    </section>
  )
}

export default Listings
