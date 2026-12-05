
const readline = require("readline/promises");
const { stdin: input, stdout: output } = require("process");
const bcrypt = require("bcryptjs");
const pool = require("./db");

async function main() {
    const rl = readline.createInterface({ input, output });

    const restaurantId = Number(
        await rl.question("Restaurant-ID: ")
    );

    const email = (
        await rl.question("Admin-E-Mail: ")
    ).trim().toLowerCase();

    const password = await rl.question("Passwort: ");

    rl.close();

    if (!Number.isInteger(restaurantId) || restaurantId <= 0) {
        throw new Error("Ungültige Restaurant-ID.");
    }

    if (!email || password.length < 8) {
        throw new Error("E-Mail fehlt oder Passwort ist kürzer als 8 Zeichen.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
        `INSERT INTO admin_users
            (restaurant_id, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, restaurant_id, email`,
        [restaurantId, email, passwordHash]
    );

    console.log("\nAdmin erfolgreich erstellt:");
    console.log(result.rows[0]);
}

main()
    .catch((error) => {
        console.error("Fehler:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await pool.end();
    });
