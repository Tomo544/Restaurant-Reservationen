
import { useEffect, useState, useRef } from 'react'
import { Routes, Route, Link } from 'react-router-dom'
import Login from './Login.jsx'
import Admin from './Admin.jsx'
import './App.css'
import About from './about.jsx'

function Startseite() {
  const [restaurants, setRestaurants] = useState([])
  const [laden, setLaden] = useState(true)
  const [fehler, setFehler] = useState('')

  const [ausgewaehltesRestaurant, setAusgewaehltesRestaurant] = useState(null)
  const [bestaetigung, setBestaetigung] = useState(null)

  const reservationRef = useRef(null)

  const [formular, setFormular] = useState({
    datum: '',
    uhrzeit: '',
    anzahl_gaeste: '2',
    gastname: '',
    email: ''
  })

  const [absenden, setAbsenden] = useState(false)
  const [reservierungsFehler, setReservierungsFehler] = useState('')
  // Restaurantfilter
const [ortFilter, setOrtFilter] = useState('')
const [kuecheFilter, setKuecheFilter] = useState('')
const [nurVegetarisch, setNurVegetarisch] = useState(false)

// Orte und Küchen dynamisch aus den Restaurants ermitteln
const ortOptionen = [...new Set(
  restaurants.map((r) => r.ort).filter(Boolean)
)].sort((a, b) => a.localeCompare(b, 'de-CH'))

const kuechenOptionen = [...new Set(
  restaurants.map((r) => r.kueche).filter(Boolean)
)].sort((a, b) => a.localeCompare(b, 'de-CH'))

// Restaurants anhand der Filter auswählen
const gefilterteRestaurants = restaurants.filter((restaurant) => {
  const ortPasst =
    !ortFilter || restaurant.ort === ortFilter

  const kuechePasst =
    !kuecheFilter || restaurant.kueche === kuecheFilter

  const vegetarischPasst =
    !nurVegetarisch || restaurant.hat_vegi_gerichte === true

  return ortPasst && kuechePasst && vegetarischPasst
})

  useEffect(() => {
    async function restaurantsLaden() {
      try {
        const response = await fetch(
          'https://restaurant-reservationen.onrender.com/api/restaurants'
        )

        if (!response.ok) {
          throw new Error('Restaurants konnten nicht geladen werden.')
        }

        const daten = await response.json()
        setRestaurants(daten)

      } catch (error) {
        console.error('Fehler beim Laden:', error)
        setFehler(error.message)

      } finally {
        setLaden(false)
      }
    }

    restaurantsLaden()
  }, [])

  function formularAendern(event) {
    const { name, value } = event.target

    setFormular({
      ...formular,
      [name]: value
    })
  }

  function restaurantAuswaehlen(restaurant) {
    setAusgewaehltesRestaurant(restaurant)
    setBestaetigung(null)
    setReservierungsFehler('')

    setTimeout(() => {
      reservationRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  async function reservierungAbsenden(event) {
    event.preventDefault()

    setAbsenden(true)
    setReservierungsFehler('')

    try {
      const response = await fetch(
        'https://restaurant-reservationen.onrender.com/api/reservations',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            restaurantId: ausgewaehltesRestaurant.id,
            datum: formular.datum,
            uhrzeit: formular.uhrzeit,
            anzahlGaeste: Number(formular.anzahl_gaeste),
            gastname: formular.gastname,
            email: formular.email
          })
        }
      )

      const daten = await response.json()

      if (!response.ok) {
        throw new Error(
          daten.message ||
          daten.error ||
          'Die Tischanfrage konnte nicht gespeichert werden.'
        )
      }

      // Angaben für die Bestätigung sichern
      console.log('Bestätigung wird gesetzt:', {
  restaurant: ausgewaehltesRestaurant.name,
  datum: formular.datum,
  uhrzeit: formular.uhrzeit,
  anzahlGaeste: formular.anzahl_gaeste,
  gastname: formular.gastname,
  email: formular.email
})

setBestaetigung({
  restaurant: ausgewaehltesRestaurant.name,
  datum: formular.datum,
  uhrzeit: formular.uhrzeit,
  anzahlGaeste: formular.anzahl_gaeste,
  gastname: formular.gastname,
  email: formular.email
})

      // Formular zurücksetzen
      setFormular({
        datum: '',
        uhrzeit: '',
        anzahl_gaeste: '2',
        gastname: '',
        email: ''
      })

    } catch (error) {
      console.error('Fehler beim Absenden:', error)
      setReservierungsFehler(error.message)

    } finally {
      setAbsenden(false)
    }
  }

  function neueReservierung() {
    setBestaetigung(null)

    setTimeout(() => {
      reservationRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  function datumFormatieren(datum) {
    return new Date(datum + 'T00:00:00').toLocaleDateString('de-CH', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  return (
    <div className="app">

      <header className="header">
        <h1>Restaurant Reservationen</h1>

        <nav>
          <a href="#restaurants">Restaurants</a>
          <Link to="/about">Über uns</Link>
          <Link to="/login">Restaurant-Login</Link>
        </nav>
      </header>

      <main>

        <section className="hero">
          <h2>Finde dein Restaurant</h2>

          <p>
            Entdecke verschiedene Restaurants und stelle
            deine Tischanfrage einfach online.
          </p>

          <a href="#restaurants" className="main-button">
            Restaurants entdecken
          </a>
        </section>

        <section id="restaurants" className="restaurants">
          <h2>Unsere Restaurants</h2>
          {/* Restaurantfilter */}
<div className="restaurant-filters">

  <label className="filter-field">
    Ort
    <select
      value={ortFilter}
      onChange={(event) => setOrtFilter(event.target.value)}
    >
      <option value="">Alle Orte</option>

      {ortOptionen.map((ort) => (
        <option key={ort} value={ort}>
          {ort}
        </option>
      ))}
    </select>
  </label>

  <label className="filter-field">
    Küche
    <select
      value={kuecheFilter}
      onChange={(event) => setKuecheFilter(event.target.value)}
    >
      <option value="">Alle Küchen</option>

      {kuechenOptionen.map((kueche) => (
        <option key={kueche} value={kueche}>
          {kueche}
        </option>
      ))}
    </select>
  </label>

  <label className="filter-checkbox">
    <input
      type="checkbox"
      checked={nurVegetarisch}
      onChange={(event) => setNurVegetarisch(event.target.checked)}
    />
    Vegetarische Gerichte verfügbar
  </label>

</div>

          {laden && <p>Restaurants werden geladen ...</p>}

          {fehler && <p className="error">{fehler}</p>}
          {!laden && !fehler && gefilterteRestaurants.length === 0 && (
  <p className="no-results">
    Keine Restaurants für diese Filter gefunden.
  </p>
)}

          {!laden && !fehler && (
            <div className="restaurant-list">

              {gefilterteRestaurants.map((restaurant) => (
                <article
                  className="restaurant-card"
                  key={restaurant.id}
                >

                  {restaurant.bild && (
                    <img
                      src={`/${restaurant.bild}`}
                      alt={restaurant.bild_alt || restaurant.name}
                      className="restaurant-image"
                    />
                  )}

                  <h3>{restaurant.name}</h3>

                  <p>Ort: {restaurant.ort}</p>

                  <p>Küche: {restaurant.kueche}</p>

                  <p>
                    Vegetarische Gerichte:{' '}
                    {restaurant.hat_vegi_gerichte ? 'Ja' : 'Nein'}
                  </p>

                  <button
                    type="button"
                    className="main-button"
                    onClick={() => restaurantAuswaehlen(restaurant)}
                  >
                    Tisch reservieren
                  </button>

                </article>
              ))}

            </div>
          )}
        </section>

        
        {ausgewaehltesRestaurant && (
          <section
            className="reservation-section"
            ref={reservationRef}
          >

            {!bestaetigung ? (
              <>
                <h2>
                  Tischanfrage bei {ausgewaehltesRestaurant.name}
                </h2>

                {reservierungsFehler && (
                  <p className="error">{reservierungsFehler}</p>
                )}

                <form
                  className="reservation-form"
                  onSubmit={reservierungAbsenden}
                >

                  <label>
                    Datum
                    <input
                      type="date"
                      name="datum"
                      value={formular.datum}
                      onChange={formularAendern}
                      required
                    />
                  </label>

                  <label>
                    Uhrzeit
                    <input
                      type="time"
                      name="uhrzeit"
                      value={formular.uhrzeit}
                      onChange={formularAendern}
                      required
                    />
                  </label>

                  <label>
                    Anzahl Gäste
                    <input
                      type="number"
                      name="anzahl_gaeste"
                      min="1"
                      max="20"
                      value={formular.anzahl_gaeste}
                      onChange={formularAendern}
                      required
                    />
                  </label>

                  <label>
                    Name
                    <input
                      type="text"
                      name="gastname"
                      value={formular.gastname}
                      onChange={formularAendern}
                      required
                    />
                  </label>

                  <label>
                    E-Mail
                    <input
                      type="email"
                      name="email"
                      value={formular.email}
                      onChange={formularAendern}
                      required
                    />
                  </label>

                  <button
                    type="submit"
                    className="main-button"
                    disabled={absenden}
                  >
                    {absenden
                      ? 'Anfrage wird gesendet ...'
                      : 'Tischanfrage absenden'}
                  </button>

                </form>
              </>
            ) : (
              <div className="confirmation-card">

                <div className="confirmation-icon">
                  ✓
                </div>

                <h2>Tischanfrage erfolgreich!</h2>

                <p className="confirmation-intro">
                  Vielen Dank, {bestaetigung.gastname}!
                  Deine Tischanfrage wurde erfolgreich übermittelt.
                </p>

                <div className="confirmation-details">

                  <h3>Deine Anfrage</h3>

                  <div className="confirmation-row">
                    <span>Restaurant</span>
                    <strong>{bestaetigung.restaurant}</strong>
                  </div>

                  <div className="confirmation-row">
                    <span>Datum</span>
                    <strong>{datumFormatieren(bestaetigung.datum)}</strong>
                  </div>

                  <div className="confirmation-row">
                    <span>Uhrzeit</span>
                    <strong>{bestaetigung.uhrzeit} Uhr</strong>
                  </div>

                  <div className="confirmation-row">
                    <span>Anzahl Gäste</span>
                    <strong>{bestaetigung.anzahlGaeste}</strong>
                  </div>

                  <div className="confirmation-row">
                    <span>Name</span>
                    <strong>{bestaetigung.gastname}</strong>
                  </div>

                  <div className="confirmation-row">
                    <span>E-Mail</span>
                    <strong>{bestaetigung.email}</strong>
                  </div>

                </div>

                <p className="confirmation-note">
                  Hinweis: Deine Tischanfrage wurde gespeichert.
                  Die definitive Bestätigung erfolgt durch das Restaurant.
                </p>

                <button
                  type="button"
                  className="main-button"
                  onClick={neueReservierung}
                >
                  Weitere Tischanfrage stellen
                </button>

              </div>
            )}

          </section>
        )}

      </main>

      <footer className="footer">
        <p>Restaurant Reservationen</p>
      </footer>

    </div>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Startseite />} />
      <Route path="/about" element={<About />} />
      <Route path="/login" element={<Login />} />
      <Route path="/admin" element={<Admin />} />
    </Routes>
  )
}

export default App
