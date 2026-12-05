
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Admin.css'

function Admin() {
  const navigate = useNavigate()

  const [reservierungen, setReservierungen] = useState([])
  const [laden, setLaden] = useState(true)
  const [fehler, setFehler] = useState('')
  const anzahlGesamt = reservierungen.length

const anzahlAusstehend = reservierungen.filter(
  (r) => r.status === 'pending'
).length

const anzahlBestaetigt = reservierungen.filter(
  (r) => r.status === 'confirmed'
).length
// Admin abmelden
async function abmelden() {
  try {
    const response = await fetch(
      'https://restaurant-reservationen.onrender.com/api/logout',
      {
        method: 'POST',
        credentials: 'include'
      }
    )

    if (!response.ok) {
      throw new Error('Abmeldung fehlgeschlagen.')
    }

    navigate('/login')

  } catch (error) {
    console.error(error)
    setFehler(error.message)
  }
}

  // Tischanfragen laden
  async function reservierungenLaden() {
    try {
      setFehler('')

      const response = await fetch(
        'https://restaurant-reservationen.onrender.com/api/reservations',
        {
          credentials: 'include'
        }
      )

      if (response.status === 401) {
        navigate('/login')
        return
      }

      if (!response.ok) {
        throw new Error('Tischanfragen konnten nicht geladen werden.')
      }

      const daten = await response.json()
      setReservierungen(daten)

    } catch (error) {
      console.error(error)
      setFehler(error.message)

    } finally {
      setLaden(false)
    }
  }

  // Status ändern
  async function statusAendern(id, neuerStatus) {
    try {
      const response = await fetch(
        `https://restaurant-reservationen.onrender.com/api/reservations/${id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({ status: neuerStatus })
        }
      )

      if (!response.ok) {
        throw new Error('Status konnte nicht geändert werden.')
      }

      await reservierungenLaden()

    } catch (error) {
      console.error(error)
      setFehler(error.message)
    }
  }

  // Tischanfrage löschen
  async function reservierungLoeschen(id) {
    const bestaetigung = window.confirm(
      'Möchtest du diese Tischanfrage wirklich löschen?'
    )

    if (!bestaetigung) {
      return
    }

    try {
      const response = await fetch(
        `https://restaurant-reservationen.onrender.com/api/reservations/${id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      )

      if (!response.ok) {
        throw new Error('Tischanfrage konnte nicht gelöscht werden.')
      }

      await reservierungenLaden()

    } catch (error) {
      console.error(error)
      setFehler(error.message)
    }
  }

  // Beim Öffnen der Seite Tischanfragen laden
  useEffect(() => {
    reservierungenLaden()
  }, [])

  return (
    <main className="admin-page">

      {/* Kopfbereich */}
        <div className="admin-header">
  <div>
    <h1>Restaurant-Dashboard</h1>
    <p>
      Verwalte die Tischanfragen deines Restaurants.
    </p>
  </div>

  <div className="admin-header-buttons">
    <button
      className="refresh-button"
      onClick={reservierungenLaden}
    >
      ↻ Aktualisieren
    </button>

    <button
      className="logout-button"
      onClick={abmelden}
    >
      Abmelden
    </button>
  </div>
</div>


{/* Dashboard-Kennzahlen */}
{!laden && !fehler && (
  <div className="admin-stats">

    <div className="stat-card">
      <h3>Alle Anfragen</h3>
      <p>{anzahlGesamt}</p>
    </div>

    <div className="stat-card">
      <h3>Ausstehend</h3>
      <p>{anzahlAusstehend}</p>
    </div>

    <div className="stat-card">
      <h3>Bestätigt</h3>
      <p>{anzahlBestaetigt}</p>
    </div>

  </div>
)}

      {/* Ladeanzeige */}
      {laden && (
        <p>Tischanfragen werden geladen ...</p>
      )}

      {/* Fehlermeldung */}
      {fehler && (
        <p className="admin-message">{fehler}</p>
      )}

      {/* Keine Tischanfragen */}
      {!laden && !fehler && reservierungen.length === 0 && (
        <p className="admin-empty">
          Es sind noch keine Tischanfragen vorhanden.
        </p>
      )}

      {/* Tabelle */}
      {reservierungen.length > 0 && (
        <section className="reservation-section">

          <h2>Tischanfragen</h2>

          <div className="reservation-table-wrapper">
            <table className="reservation-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Datum</th>
                  <th>Uhrzeit</th>
                  <th>Gäste</th>
                  <th>Name</th>
                  <th>E-Mail</th>
                  <th>Status</th>
                  <th>Aktionen</th>
                </tr>
              </thead>

              <tbody>
                {reservierungen.map((reservierung) => (
                  <tr key={reservierung.id}>

                    <td>{reservierung.id}</td>

                    <td>
                      {new Date(
                        reservierung.datum
                      ).toLocaleDateString('de-CH', {
                        timeZone: 'Europe/Zurich',
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric'
                      })}
                    </td>

                    <td>{reservierung.uhrzeit}</td>

                    <td>{reservierung.anzahl_gaeste}</td>

                    <td>{reservierung.gastname}</td>

                    <td>{reservierung.email}</td>

                    {/* Status ändern */}
                    <td>
                      <select
                        value={reservierung.status}
                        onChange={(event) =>
                          statusAendern(
                            reservierung.id,
                            event.target.value
                          )
                        }
                      >
                        <option value="pending">
                          Ausstehend
                        </option>

                        <option value="confirmed">
                          Bestätigt
                        </option>

                        <option value="rejected">Abgelehnt</option>
                      </select>
                    </td>

                    {/* Löschen */}
                    <td>
                      <button
                        className="delete-button"
                        onClick={() =>
                          reservierungLoeschen(reservierung.id)
                        }
                      >
                        Löschen
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        </section>
      )}

    </main>
  )
}

export default Admin
