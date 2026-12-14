
import { Link } from 'react-router-dom'

function Home({ items, openForm }) {
  return (
    <>
      <section className="hero">
        <div className="hero-tag">
          ● O‘zbekiston bo‘ylab yo‘qolgan va topilgan buyumlar
        </div>

        <h1>
          Yo‘qolgan narsangizni<br />
          <span>birgalikda topamiz.</span>
        </h1>

        <p>
          Yo‘qotgan yoki topib olgan buyumingiz haqida e’lon joylashtiring.
          Balki kimdir aynan siz izlayotgan narsani topgandir.
        </p>

        <div className="hero-actions">
          <button className="add-btn big" onClick={openForm}>
            + E'lon joylashtirish
          </button>

          <Link className="outline-btn" to="/elonlar">
            E'lonlarni ko‘rish →
          </Link>
        </div>

        <div className="stats">
          <div>
            <strong>{items.length}</strong>
            <span>Jami e’lonlar</span>
          </div>

          <div>
            <strong>{items.filter(x => x.status === 'Topilgan').length}</strong>
            <span>Topilgan buyumlar</span>
          </div>

          <div>
            <strong>{items.filter(x => x.status === 'Yo‘qolgan').length}</strong>
            <span>Yo‘qolgan buyumlar</span>
          </div>
        </div>
      </section>
    </>
  )
}

export default Home
