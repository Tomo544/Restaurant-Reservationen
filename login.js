
const loginForm = document.querySelector("#login-form");
const loginStatus = document.querySelector("#login-status");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    loginStatus.textContent = "Anmeldung wird überprüft ...";

    try {
        // Schritt 1: Login beim Backend
        const response = await fetch(
            "http://localhost:3000/api/login",
            {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const ergebnis = await response.json();

        if (!response.ok) {
            throw new Error(
                ergebnis.message || "Anmeldung fehlgeschlagen."
            );
        }

        console.log("Login-Antwort:", ergebnis);

        // Schritt 2: Session überprüfen
        loginStatus.textContent = "Session wird überprüft ...";

        const pruefung = await fetch(
            "http://localhost:3000/api/me",
            {
                credentials: "include"
            }
        );

        const pruefDaten = await pruefung.json();

        console.log("Session nach Login:", pruefDaten);
        console.log("HTTP-Status:", pruefung.status);

        if (!pruefung.ok) {
            throw new Error(
                "Login erfolgreich, aber Session wurde nicht erkannt."
            );
        }

        // Schritt 3: Erfolgreiche Anmeldung
        loginStatus.textContent = "Login erfolgreich!";

        // Kurz warten, damit die Anmeldung sichtbar bleibt
        setTimeout(() => {
            window.location.href = "admin.html";
        }, 500);

    } catch (error) {
        console.error("Login-Fehler:", error);
        loginStatus.textContent = error.message;
    }
});
