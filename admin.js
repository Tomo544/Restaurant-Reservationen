
const reservierungenListe = document.querySelector("#reservierungen-liste");
const ladeStatus = document.querySelector("#lade-status");
const aktualisierenButton = document.querySelector("#aktualisieren-button");

// Prüfen, ob ein Admin angemeldet ist

async function loginPruefen() {
    try {
        const response = await fetch(
            "http://localhost:3000/api/me",
            {
                credentials: "include"
            }
        );

        const daten = await response.json();

        console.log("Login-Prüfung:", daten);

        if (!response.ok) {
            window.location.href = "login.html";
            return false;
        }

        ladeStatus.textContent =
            `Angemeldet als: ${daten.email} | Restaurant-ID: ${daten.restaurantId}`;

        return true;

    } catch (error) {
        console.error("Login-Prüfung fehlgeschlagen:", error);
        ladeStatus.textContent = "Backend nicht erreichbar.";
        return false;
    }
}



// Tischanfragen laden
async function reservierungenLaden() {
    try {
        const angemeldet = await loginPruefen();

        if (!angemeldet) {
            return;
        }

        ladeStatus.textContent = "Tischanfragen werden geladen ...";

        const response = await fetch(
            "http://localhost:3000/api/reservations",
            {
                credentials: "include"
            }
        );

        if (!response.ok) {
            throw new Error("Tischanfragen konnten nicht geladen werden.");
        }

        const reservierungen = await response.json();

        reservierungenListe.innerHTML = "";

        if (reservierungen.length === 0) {
            ladeStatus.textContent = "Keine Tischanfragen vorhanden.";
            return;
        }

        reservierungen.forEach(reservierung => {
            const zeile = document.createElement("tr");
            console.log("Datum aus Datenbank:", reservierung.datum);
            const datum = new Date(
    reservierung.datum
).toLocaleDateString("de-CH", {
    timeZone: "Europe/Zurich"
});

            const werte = [
                reservierung.id,
                reservierung.restaurant_name,
                datum,
                reservierung.uhrzeit,
                reservierung.anzahl_gaeste,
                reservierung.gastname,
                reservierung.email
            ];

            werte.forEach(wert => {
                const zelle = document.createElement("td");
                zelle.textContent = wert;
                zeile.appendChild(zelle);
            });

            // Status-Dropdown
            const statusZelle = document.createElement("td");
            const statusAuswahl = document.createElement("select");

            const statusOptionen = [
                { value: "pending", text: "Offen" },
                { value: "confirmed", text: "Bestätigt" },
                { value: "rejected", text: "Abgelehnt" }
            ];

            statusOptionen.forEach(option => {
                const element = document.createElement("option");
                element.value = option.value;
                element.textContent = option.text;
                statusAuswahl.appendChild(element);
            });

            statusAuswahl.value = reservierung.status;

            statusAuswahl.addEventListener("change", async () => {
                await statusAktualisieren(
                    reservierung.id,
                    statusAuswahl
                );
            });

            statusZelle.appendChild(statusAuswahl);
            zeile.appendChild(statusZelle);

            // Löschen-Button
            const aktionenZelle = document.createElement("td");
            const loeschenButton = document.createElement("button");

            loeschenButton.textContent = "Löschen";
            loeschenButton.classList.add("loeschen-button");

            loeschenButton.addEventListener("click", async () => {
                await reservierungLoeschen(reservierung.id);
            });

            aktionenZelle.appendChild(loeschenButton);
            zeile.appendChild(aktionenZelle);

            reservierungenListe.appendChild(zeile);
        });

        ladeStatus.textContent =
            `${reservierungen.length} Tischanfrage(n) gefunden.`;

    } catch (error) {
        console.error("Fehler:", error);
        ladeStatus.textContent = error.message;
    }
}


// Status in PostgreSQL aktualisieren
async function statusAktualisieren(id, auswahl) {
    const neuerStatus = auswahl.value;

    try {
        auswahl.disabled = true;

        const response = await fetch(
            `http://localhost:3000/api/reservations/${id}/status`,
            {
                method: "PUT",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ status: neuerStatus })
            }
        );

        const ergebnis = await response.json();

        if (!response.ok) {
            throw new Error(
                ergebnis.message || "Status konnte nicht gespeichert werden."
            );
        }

        ladeStatus.textContent =
            `Status der Tischanfrage #${id} wurde gespeichert.`;

    } catch (error) {
        console.error("Fehler beim Speichern:", error);
        ladeStatus.textContent = "Fehler: " + error.message;

        await reservierungenLaden();

    } finally {
        auswahl.disabled = false;
    }
}


// Tischanfrage aus PostgreSQL löschen
async function reservierungLoeschen(id) {
    const bestaetigung = confirm(
        `Möchtest du die Tischanfrage #${id} wirklich löschen?`
    );

    if (!bestaetigung) {
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:3000/api/reservations/${id}`,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        const ergebnis = await response.json();

        if (!response.ok) {
            throw new Error(
                ergebnis.message || "Tischanfrage konnte nicht gelöscht werden."
            );
        }

        ladeStatus.textContent =
            `Tischanfrage #${id} wurde erfolgreich gelöscht.`;

        await reservierungenLaden();

    } catch (error) {
        console.error("Fehler beim Löschen:", error);
        ladeStatus.textContent = error.message;
    }
}


// Aktualisieren-Button
aktualisierenButton.addEventListener("click", reservierungenLaden);

// Beim Öffnen automatisch laden
reservierungenLaden();
