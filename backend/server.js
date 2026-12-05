const express = require("express");
const cors = require("cors");
const pool = require("./db");
const bcrypt = require("bcryptjs");
const session = require("express-session");
const PgSession = require("connect-pg-simple")(session);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
const erlaubteOrigins = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: erlaubteOrigins,
    credentials: true
}));

// JSON-Daten aus Anfragen lesen
app.use(express.json());


// Sessions verwalten
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}

app.use(session({
    store: new PgSession({
        pool: pool,
        tableName: "user_sessions",
        createTableIfMissing: true
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 1000 * 60 * 60 * 8
    }
}));

// ============================================
// ADMIN LOGIN
// ============================================

// Admin anmelden
app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "E-Mail und Passwort erforderlich."
            });
        }

        const result = await pool.query(
            `SELECT id, restaurant_id, email, password_hash
             FROM admin_users
             WHERE email = $1`,
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: "E-Mail oder Passwort falsch."
            });
        }

        const admin = result.rows[0];

        const passwordIsCorrect = await bcrypt.compare(
            password,
            admin.password_hash
        );

        if (!passwordIsCorrect) {
            return res.status(401).json({
                message: "E-Mail oder Passwort falsch."
            });
        }

        
req.session.user = {
    id: admin.id,
    restaurantId: admin.restaurant_id,
    email: admin.email
};

// Session ausdrücklich speichern
req.session.save((error) => {
    if (error) {
        console.error("Session-Speicherfehler:", error);

        return res.status(500).json({
            message: "Session konnte nicht gespeichert werden."
        });
    }

    res.json({
        message: "Login erfolgreich.",
        restaurantId: admin.restaurant_id,
        email: admin.email
    });
});


    } catch (error) {
        console.error("Login-Fehler:", error);

        res.status(500).json({
            message: "Interner Serverfehler."
        });
    }
});


// Prüfen, ob Admin angemeldet ist
app.get("/api/me", (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Nicht angemeldet."
        });
    }

    res.json({
        id: req.session.user.id,
        restaurantId: req.session.user.restaurantId,
        email: req.session.user.email
    });
});


// Admin abmelden
app.post("/api/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                message: "Abmeldung fehlgeschlagen."
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout erfolgreich."
        });
    });
});


// Middleware: Login erforderlich
function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: "Bitte zuerst anmelden."
        });
    }

    next();
}

// Test-Route
app.get("/", (req, res) => {
    res.send("Restaurant Reservations Backend läuft!");
});

// Restaurants aus PostgreSQL abrufen
app.get("/api/restaurants", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM restaurants ORDER BY id"
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Fehler beim Abrufen der Restaurants:", error);
        res.status(500).json({ error: "Serverfehler" });
    }
});


// ============================================
// Tischanfrage in PostgreSQL speichern
// ============================================

app.post("/api/reservations", async (req, res) => {
    try {
        const {
            restaurantId,
            datum,
            uhrzeit,
            anzahlGaeste,
            gastname,
            email
        } = req.body;

        // Eingaben überprüfen
        if (
            !restaurantId ||
            !datum ||
            !uhrzeit ||
            !anzahlGaeste ||
            !gastname ||
            !email
        ) {
            return res.status(400).json({
                error: "Bitte alle Felder ausfüllen."
            });
        }

        if (
            !Number.isInteger(Number(restaurantId)) ||
            !Number.isInteger(Number(anzahlGaeste)) ||
            Number(anzahlGaeste) <= 0
        ) {
            return res.status(400).json({
                error: "Ungültige Restaurant-ID oder Gästeanzahl."
            });
        }

        // Anfrage in PostgreSQL speichern
        const result = await pool.query(
            `INSERT INTO reservations
            (restaurant_id, datum, uhrzeit, anzahl_gaeste, gastname, email)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                Number(restaurantId),
                datum,
                uhrzeit,
                Number(anzahlGaeste),
                gastname,
                email
            ]
        );

        res.status(201).json({
            message: "Tischanfrage erfolgreich gespeichert.",
            reservation: result.rows[0]
        });

    } catch (error) {
        console.error("Fehler beim Speichern der Tischanfrage:", error);

        res.status(500).json({
            error: "Die Tischanfrage konnte nicht gespeichert werden."
        });
    }
});

// ============================================
// RESERVATIONEN DES ANGEMELDETEN RESTAURANTS
// ============================================

app.get("/api/reservations", requireAuth, async (req, res) => {
    try {
        const restaurantId = req.session.user.restaurantId;

        const result = await pool.query(
            `SELECT
                reservations.*,
                restaurants.name AS restaurant_name
             FROM reservations
             JOIN restaurants
                ON reservations.restaurant_id = restaurants.id
             WHERE reservations.restaurant_id = $1
             ORDER BY reservations.datum, reservations.uhrzeit`,
            [restaurantId]
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Fehler beim Abrufen der Reservationen:", error);

        res.status(500).json({
            message: "Fehler beim Abrufen der Reservationen."
        });
    }
});


// Reservationenstatus ändern
app.put("/api/reservations/:id/status", requireAuth, async (req, res) => {
    try {
        const reservationId = req.params.id;
        const restaurantId = req.session.user.restaurantId;
        const { status } = req.body;

        const erlaubteStatus = ["pending", "confirmed", "rejected"];

        if (!erlaubteStatus.includes(status)) {
            return res.status(400).json({
                message: "Ungültiger Status."
            });
        }

        const result = await pool.query(
            `UPDATE reservations
             SET status = $1
             WHERE id = $2 AND restaurant_id = $3
             RETURNING *`,
            [status, reservationId, restaurantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reservation nicht gefunden."
            });
        }

        res.json({
            message: "Status erfolgreich geändert.",
            reservation: result.rows[0]
        });

    } catch (error) {
        console.error("Fehler beim Ändern des Status:", error);

        res.status(500).json({
            message: "Fehler beim Ändern des Status."
        });
    }
});

// Reservation löschen
app.delete("/api/reservations/:id", requireAuth, async (req, res) => {
    try {
        const reservationId = req.params.id;
        const restaurantId = req.session.user.restaurantId;

        const result = await pool.query(
            `DELETE FROM reservations
             WHERE id = $1 AND restaurant_id = $2
             RETURNING *`,
            [reservationId, restaurantId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reservation nicht gefunden."
            });
        }

        res.json({
            message: "Reservation erfolgreich gelöscht."
        });

    } catch (error) {
        console.error("Fehler beim Löschen:", error);

        res.status(500).json({
            message: "Fehler beim Löschen der Reservation."
        });
    }
});


// Server starten
app.listen(PORT, () => {
    console.log(`Server läuft auf http://localhost:${PORT}`);
});