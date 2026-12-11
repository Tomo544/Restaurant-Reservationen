import { useEffect, useState, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRestaurantSlug } from './restaurantUtils.js'
import './RestaurantDetail.css'

function RestaurantDetail() {
  const { slug } = useParams()

  const [restaurant, setRestaurant] = useState(null)
  const [laden, setLaden] = useState(true)
  const [fehler, setFehler] = useState('')

  const [formularAnzeigen, setFormularAnzeigen] = useState(false)
  const [absenden, setAbsenden] = useState(false)
  const [reservierungsFehler, setReservierungsFehler] = useState('')
  const [bestaetigung, setBestaetigung] = useState(null)

  const reservationFormRef = useRef(null)
  // Referenzen für Datum- und Uhrzeitpicker
const datumInputRef = useRef(null)
const uhrzeitInputRef = useRef(null)

// Datum- oder Uhrzeitpicker öffnen
function pickerOeffnen(inputRef) {
  const input = inputRef.current

  if (!input) return

  try {
    if (typeof input.showPicker === 'function') {
      input.showPicker()
    } else {
      input.focus()
    }
  } catch (error) {
    input.focus()
  }
}

  const [formular, setFormular] = useState({
    datum: '',
    uhrzeit: '',
    anzahl_gaeste: '2',
    gastname: '',
    email: ''
  })

  // Restaurant laden
  useEffect(() => {
    async function restaurantLaden() {
      try {
        setLaden(true)
        setFehler('')

        const response = await fetch(
          'https://restaurant-reservationen.onrender.com/api/restaurants'
        )

        if (!response.ok) {
          throw new Error('Restaurants konnten nicht geladen werden.')
        }

        const restaurants = await response.json()

        const gefundenesRestaurant = restaurants.find(
          (r) => getRestaurantSlug(r) === slug
        )

        if (!gefundenesRestaurant) {
          throw new Error('Restaurant wurde nicht gefunden.')
        }

        setRestaurant(gefundenesRestaurant)

      } catch (error) {
        console.error(error)
        setFehler(error.message)

      } finally {
        setLaden(false)
      }
    }

    restaurantLaden()
  }, [slug])

  // Formular aktualisieren
  function formularAendern(event) {
    const { name, value } = event.target

    setFormular({
      ...formular,
      [name]: value
    })
  }

  // Direkt zum Formular scrollen
  function tischReservieren() {
    setFormularAnzeigen(true)

    setTimeout(() => {
      reservationFormRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  // Tischanfrage absenden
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
            restaurantId: restaurant.id,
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
          'Tischanfrage konnte nicht gespeichert werden.'
        )
      }

      setBestaetigung({
        ...formular,
        restaurant: restaurant.name
      })

    } catch (error) {
      console.error(error)
      setReservierungsFehler(error.message)

    } finally {
      setAbsenden(false)
    }
  }

  // Weitere Tischanfrage
  function neueReservierung() {
    setBestaetigung(null)

    setFormular({
      datum: '',
      uhrzeit: '',
      anzahl_gaeste: '2',
      gastname: '',
      email: ''
    })

    setTimeout(() => {
      reservationFormRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    }, 100)
  }

  if (laden) {
    return <main className="detail-message">Restaurant wird geladen ...</main>
  }

  if (fehler) {
    return (
      <main className="detail-message">
        <p>{fehler}</p>
        <Link to="/">Zurück zu den Restaurants</Link>
      </main>
    )
  }

  return (
    <div className="restaurant-detail-page">

      <header className="detail-header">
        <h1>Restaurant Reservationen</h1>

        <nav>
          <Link to="/">Restaurants</Link>
          <Link to="/about">Über uns</Link>
          <Link to="/login">Restaurant-Login</Link>
        </nav>
      </header>

      <main className="detail-container">

        <Link to="/" className="detail-back">
          ← Zurück zu den Restaurants
        </Link>

        {restaurant.bild && (
          <img
            src={`/${restaurant.bild}`}
            alt={restaurant.bild_alt || restaurant.name}
            className="detail-image"
          />
        )}

        <section className="detail-content">

          <h2>{restaurant.name}</h2>

          <div className="detail-tags">
            <span>📍 {restaurant.ort}</span>
            <span>🍽️ {restaurant.kueche}</span>

            {restaurant.hat_vegi_gerichte && (
              <span>🌱 Vegetarische Gerichte</span>
            )}
          </div>

          <h3>Über das Restaurant</h3>

          <p className="detail-description">
            Entdecke {restaurant.name} in {restaurant.ort}.
            Das Restaurant bietet eine Küche mit der Ausrichtung
            {` ${restaurant.kueche}. `}
            Erfahre mehr über das gastronomische Angebot und
            stelle deine Tischanfrage bequem online.
          </p>

          <button
            type="button"
            className="main-button"
            onClick={tischReservieren}
          >
            Tisch reservieren
          </button>

        </section>

        {/* Reservationsformular direkt auf der Detailseite */}
        {formularAnzeigen && (
          <section
            className="detail-reservation-section"
            ref={reservationFormRef}
          >

            {!bestaetigung ? (
              <>
                <h2>Tischanfrage bei {restaurant.name}</h2>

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
  ref={datumInputRef}
  type="date"
  name="datum"
  value={formular.datum}
  onChange={formularAendern}
  onClick={() => pickerOeffnen(datumInputRef)}
  required
/>
                  </label>

                  <label>
                    Uhrzeit
                    <input
  ref={uhrzeitInputRef}
  type="time"
  name="uhrzeit"
  value={formular.uhrzeit}
  onChange={formularAendern}
  onClick={() => pickerOeffnen(uhrzeitInputRef)}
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

                <div className="confirmation-icon">✓</div>

                <h2>Tischanfrage erfolgreich!</h2>

                <p className="confirmation-intro">
                  Vielen Dank, {bestaetigung.gastname}!
                  Deine Tischanfrage wurde erfolgreich übermittelt.
                </p>

                <p>
                  Restaurant: {bestaetigung.restaurant}
                </p>

                <p>
                  Datum: {bestaetigung.datum}
                </p>

                <p>
                  Uhrzeit: {bestaetigung.uhrzeit}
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
    </div>
  )
}

export default RestaurantDetail