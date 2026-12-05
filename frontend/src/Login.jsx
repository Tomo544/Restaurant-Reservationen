
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'

function Login() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [passwort, setPasswort] = useState('')
  const [fehler, setFehler] = useState('')
  const [laden, setLaden] = useState(false)

  async function loginAbsenden(event) {
    event.preventDefault()

    setFehler('')
    setLaden(true)

    try {
      const response = await fetch('https://restaurant-reservationen.onrender.com/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password: passwort
        })
      })

      const daten = await response.json()

      if (!response.ok) {
        throw new Error(
          daten.message || daten.error || 'Login fehlgeschlagen.'
        )
      }

      // Bei erfolgreichem Login zur Verwaltungsseite wechseln
      navigate('/admin')

    } catch (error) {
      console.error('Login-Fehler:', error)
      setFehler(error.message)

    } finally {
      setLaden(false)
    }
  }

  return (
    <main className="login-page">
      <div className="login-card">
        <h1>Restaurant-Login</h1>

        <p>
          Melde dich an, um die Tischanfragen deines
          Restaurants zu verwalten.
        </p>

        {fehler && (
          <p className="login-error">{fehler}</p>
        )}

        <form onSubmit={loginAbsenden} className="login-form">
          <label>
            E-Mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@restaurant.ch"
              required
            />
          </label>

          <label>
            Passwort
            <input
              type="password"
              value={passwort}
              onChange={(event) => setPasswort(event.target.value)}
              placeholder="Passwort eingeben"
              required
            />
          </label>

          <button type="submit" disabled={laden}>
            {laden ? 'Anmeldung läuft ...' : 'Anmelden'}
          </button>
        </form>

        <button
          type="button"
          className="back-button"
          onClick={() => navigate('/')}
        >
          Zurück zur Startseite
        </button>
      </div>
    </main>
  )
}

export default Login
