import { Link } from 'react-router-dom'
import './about.css'

function About() {
  return (
    <div className="about-page">

      <header className="about-header">
        <h1>Restaurant Reservationen</h1>

        <nav>
          <Link to="/">Restaurants</Link>
          <Link to="/about">Über uns</Link>
          <Link to="/login">Restaurant-Login</Link>
        </nav>
      </header>

      <main>

        <section className="about-hero">
          <p className="about-eyebrow">ÜBER UNS</p>

          <h2>Restaurantbesuche einfach planen</h2>

          <p>
            Unsere Plattform verbindet Gäste mit Restaurants
            und macht die Tischanfrage einfach und unkompliziert.
            Entdecke verschiedene Restaurants und stelle
            deine Tischanfrage direkt online.
          </p>

          <Link to="/" className="main-button">
            Restaurants entdecken
          </Link>
        </section>

        <section className="about-information">

          <article className="about-card">
            <h3>Für Gäste</h3>

            <p>
              Finde passende Restaurants nach Standort und Küche.
              Stelle deine Tischanfrage bequem online und entdecke
              verschiedene gastronomische Angebote.
            </p>

            <Link to="/#restaurants" className="about-button">
              Restaurants entdecken
            </Link>
          </article>

          <article className="about-card">
            <h3>Für Restaurants</h3>

            <p>
              Verwalte eingehende Tischanfragen zentral an einem Ort.
              Behalte den Überblick und aktualisiere den Status
              deiner Reservationen einfach über das Dashboard.
            </p>

            <Link to="/login" className="about-button">
              Zum Restaurant-Login
            </Link>
          </article>

        </section>

      </main>
    </div>
  )
}

export default About