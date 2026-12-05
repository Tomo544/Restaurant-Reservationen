
// ============================================
// 1. Globale Variablen
// ============================================

let restaurants = [];

const restaurantListe = document.querySelector(".restaurant-liste");
const vorlage = document.querySelector("#restaurant-vorlage");

const vegiFilter = document.querySelector("#vegi-filter");
const ortFilter = document.querySelector("#ort-filter");
const kuecheFilter = document.querySelector("#kueche-filter");

const anfrageBereich = document.querySelector("#anfrage-bereich");
const anfrageTitel = document.querySelector("#anfrage-titel");
const anfrageFormular = document.querySelector("#anfrage-formular");


// ============================================
// 2. Restaurants aus der API laden
// ============================================

async function restaurantsLaden() {
    try {
        const response = await fetch("http://localhost:3000/api/restaurants");

        if (!response.ok) {
            throw new Error("Fehler beim Laden der Restaurants");
        }

        restaurants = await response.json();

        console.log("Restaurants aus der Datenbank:", restaurants);

        restaurantsAnzeigen();

    } catch (error) {
        console.error("Fehler beim Laden der Restaurants:", error);
    }
}


// ============================================
// 3. Restaurants auf der Webseite anzeigen
// ============================================

function restaurantsAnzeigen() {

    restaurantListe.innerHTML = "";

    for (const restaurant of restaurants) {

        const kopie = vorlage.content.cloneNode(true);
        const karte = kopie.querySelector(".restaurant");

        karte.dataset.id = restaurant.id;
        karte.dataset.ort = restaurant.ort;
        karte.dataset.kueche = restaurant.kueche;
        karte.dataset.vegi = restaurant.hat_vegi_gerichte ? "ja" : "nein";

        const bild = karte.querySelector(".restaurant-bild");

        bild.src = restaurant.bild || "bilder/standard.png";
        bild.alt = restaurant.bild_alt || restaurant.name;

        karte.querySelector("h2").textContent = restaurant.name;

        karte.querySelector(".ort-kueche").textContent =
            restaurant.ort + " · " + restaurant.kueche;

        karte.querySelector(".vegi-hinweis").hidden =
            !restaurant.hat_vegi_gerichte;

        restaurantListe.append(kopie);
    }

    filterOptionenErstellen();
}


// ============================================
// 4. Filteroptionen erstellen
// ============================================

function filterOptionenErstellen() {

    ortFilter.innerHTML = '<option value="">Alle Orte</option>';
    kuecheFilter.innerHTML = '<option value="">Alle Küchen</option>';

    const orte = new Set();
    const kuechen = new Set();

    for (const restaurant of restaurants) {
        orte.add(restaurant.ort);
        kuechen.add(restaurant.kueche);
    }

    for (const ort of Array.from(orte).sort()) {
        ortFilter.add(new Option(ort, ort));
    }

    for (const kueche of Array.from(kuechen).sort()) {
        kuecheFilter.add(new Option(kueche, kueche));
    }

    restaurantsFiltern();
}


// ============================================
// 5. Restaurants filtern
// ============================================

function restaurantsFiltern() {

    const restaurantKarten =
        restaurantListe.querySelectorAll(".restaurant");

    for (const karte of restaurantKarten) {

        const ortPasst =
            ortFilter.value === "" ||
            karte.dataset.ort === ortFilter.value;

        const vegiPasst =
            !vegiFilter.checked ||
            karte.dataset.vegi === "ja";

        const kuechePasst =
            kuecheFilter.value === "" ||
            karte.dataset.kueche === kuecheFilter.value;

        karte.hidden = !(ortPasst && kuechePasst && vegiPasst);
    }

    const sichtbareKarte =
        restaurantListe.querySelector(".restaurant:not([hidden])");

    document.querySelector("#filter-hinweis").hidden =
        sichtbareKarte !== null;
}


// ============================================
// 6. Filter-Event-Listener
// ============================================

ortFilter.addEventListener("change", restaurantsFiltern);
kuecheFilter.addEventListener("change", restaurantsFiltern);
vegiFilter.addEventListener("change", restaurantsFiltern);


// ============================================
// 7. Tischanfrage öffnen
// ============================================

restaurantListe.addEventListener("click", function(event) {

    const button = event.target.closest(".anfrage-button");

    if (!button) {
        return;
    }

    const karte = button.closest(".restaurant");

    document.querySelector("#restaurant-id").value =
        karte.dataset.id;

    vorschauLeeren();

    const restaurantName =
        karte.querySelector("h2").textContent;

    anfrageTitel.textContent =
        "Tisch anfragen bei " + restaurantName;

    anfrageBereich.hidden = false;

    anfrageBereich.scrollIntoView({
        behavior: "smooth"
    });
});


// ============================================
// 8. Vorschau leeren
// ============================================

function vorschauLeeren() {

    document.querySelector("#anfrage-vorschau").textContent = "";
}

anfrageFormular.addEventListener("input", vorschauLeeren);



 // ============================================
 // 9. Tischanfrage verarbeiten und speichern
 // ============================================

anfrageFormular.addEventListener("submit", async function(event) {

    event.preventDefault();

    const daten = new FormData(anfrageFormular);

    const anfrage = Object.fromEntries(daten);

    anfrage.restaurantId = Number(anfrage.restaurantId);
    anfrage.anzahlGaeste = Number(anfrage.anzahlGaeste);

    const restaurant = restaurants.find(
        eintrag => eintrag.id === anfrage.restaurantId
    );

    if (!restaurant) {
        console.error("Restaurant wurde nicht gefunden.");
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:3000/api/reservations",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(anfrage)
            }
        );

        const ergebnis = await response.json();

        if (!response.ok) {
            throw new Error(ergebnis.error || "Fehler beim Speichern.");
        }

        console.log("Tischanfrage gespeichert:", ergebnis);

        const [jahr, monat, tag] = anfrage.datum.split("-");

        const gaesteText =
            anfrage.anzahlGaeste === 1
                ? "1 Gast"
                : `${anfrage.anzahlGaeste} Gäste`;

        document.querySelector("#anfrage-vorschau").textContent =
            `${restaurant.name} · ${tag}.${monat}.${jahr} um ${anfrage.uhrzeit} Uhr · ${gaesteText}. ` +
            "Deine Tischanfrage wurde erfolgreich gespeichert.";

        anfrageFormular.reset();

    } catch (error) {
        console.error("Fehler beim Senden der Tischanfrage:", error);

        document.querySelector("#anfrage-vorschau").textContent =
            "Die Tischanfrage konnte nicht gespeichert werden. Bitte versuche es erneut.";
    }
});



// ============================================
// 10. Restaurants beim Seitenaufruf laden
// ============================================

restaurantsLaden();
