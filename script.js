const restaurants = [
    {
        id: 1,
        name: "Bistro am See",
        ort: "Luzern",
        kueche: "Mediterran",
        hatVegiGerichte: true,
        bild: "bilder/bistro-am-see.png",
        bildAlt:"Gedeckte Tische auf einer Terrasse am See"
    },
    {
        id: 2,
        name: "Grillstube",
        ort: "Rotkreuz",
        kueche: "Grill",
        hatVegiGerichte: false,
        bild: "bilder/grillstube.png",
        bildAlt: "Gastraum mit Holztischen und offenem Grill"
    },
    {
        id: 3,
        name: "Pizzeria Altstadt",
        ort: "Luzern",
        kueche: "Italienisch",
        hatVegiGerichte: true,
        bild: "bilder/pizzeria-altstadt.png",
        bildAlt: "Gastraum der Pizzeria Altstadt"
    },
    {
        id: 4,
        name: "Siam Garten",
        ort: "Zug",
        kueche: "Thailändisch",
        hatVegiGerichte: true,
        bild: "bilder/siam-garten.png",
        bildAlt: "Gastraum des Restaurants Siam Garten"
    },
    {
        id: 5,
        name: "Sakura Sushi",
        ort: "Ebikon",
        kueche: "Japanisch",
        hatVegiGerichte: true,
        bild: "bilder/sakura-sushi.png",
        bildAlt: "Gastraum des Restaurants Sakura Sushi"
    },
    {
        id: 6,
        name: "Mumbai Küche",
        ort: "Emmen",
        kueche: "Indisch",
        hatVegiGerichte: true,
        bild: "bilder/mumbai-kueche.png",
        bildAlt: "Gastraum des Restaurants Mumbai Küche"
    },
    {
        id: 7,
        name: "Seoul Tisch",
        ort: "Kriens",
        kueche: "Koreanisch",
        hatVegiGerichte: true,
        bild: "bilder/seoul-tisch.png",
        bildAlt: "Gastraum des Restaurants Seoul Tisch"
    },
    {
        id: 8,
        name: "Saigon Gasse",
        ort: "Baar",
        kueche: "Vietnamesisch",
        hatVegiGerichte: true,
        bild: "bilder/saigon-gasse.png",
        bildAlt: "Gastraum des Restaurants Saigon Gasse"
    },
    {
         id: 9,
        name: "Casa Milpa",
        ort: "Zug",
        kueche: "Mexikanisch",
        hatVegiGerichte: true,
        bild: "bilder/casa-milpa.png",
        bildAlt: "Gastraum des Restaurants Casa Milpa"
    },
    {
        id: 10,
        name: "Alpenstube",
        ort: "Stans",
        kueche: "Schweizerisch",
        hatVegiGerichte: true,
        bild: "bilder/alpenstube.png",
        bildAlt: "Gastraum der Alpenstube"
    },
    {
        id: 11,
        name: "Beirut am Platz",
        ort: "Luzern",
        kueche: "Libanesisch",
        hatVegiGerichte: true,
        bild: "bilder/beirut-am-platz.png",
        bildAlt: "Gastraum des Restaurants Beirut am Platz"
    },
    {
        id: 12,
        name: "Trattoria Limone",
        ort: "Cham",
        kueche: "Italienisch",
        hatVegiGerichte: true,
        bild: "bilder/trattoria-limone.png",
        bildAlt: "Gastraum der Trattoria Limone"
    },
    {
         id: 13,
        name: "Brasserie du Marché",
        ort: "Sursee",
        kueche: "Französisch",
        hatVegiGerichte: true,
        bild: "bilder/brasserie-du-marche.png",
        bildAlt: "Gastraum der Brasserie du Marché"
    },
    {
        id: 14,
        name: "Feuer & Glut",
        ort: "Kriens",
        kueche: "Grill",
        hatVegiGerichte: false,
        bild: "bilder/feuer-und-glut.png",
        bildAlt: "Gastraum des Grillrestaurants Feuer & Glut"
    },
    {
        id: 15,
        name: "Ramen am Gleis",
        ort: "Rotkreuz",
        kueche: "Japanisch",
        hatVegiGerichte: true,
        bild: "bilder/ramen-am-gleis.png",
        bildAlt: "Gastraum des Restaurants Ramen am Gleis"
    },
    {
        id: 16,
        name: "Taverna Elia",
        ort: "Küssnacht",
        kueche: "Griechisch",
        hatVegiGerichte: true,
        bild: "bilder/taverna-elia.png",
        bildAlt: "Gastraum der Taverna Elia"
    },
    {
        id: 17,
        name: "Chili & Wok",
        ort: "Emmen",
        kueche: "Chinesisch",
        hatVegiGerichte: true,
        bild: "bilder/chili-und-wok.png",
        bildAlt: "Gastraum des Restaurants Chili & Wok"
    },
    {
        id: 18,
        name: "Tapas am See",
        ort: "Cham",
        kueche: "Spanisch",
        hatVegiGerichte: true,
        bild: "bilder/tapas-am-see.png",
        bildAlt: "Gastraum des Restaurants Tapas am See"
    },
    {
        id: 19,
        name: "Landbeiz zur Linde",
        ort: "Sempach",
        kueche: "Schweizerisch",
        hatVegiGerichte: false,
        bild: "bilder/landbeiz-zur-linde.png",
        bildAlt: "Gastraum der Landbeiz zur Linde"
    },
    {
        id: 20,
        name: "Masala Hof",
        ort: "Baar",
        kueche: "Indisch",
        hatVegiGerichte: true,
        bild: "bilder/masala-hof.png",
        bildAlt: "Gastraum des Restaurants Masala Hof"
    }
    

];

const restaurantListe = document.querySelector(".restaurant-liste");
const vorlage = document.querySelector("#restaurant-vorlage");

for (const restaurant of restaurants) {
    const kopie = vorlage.content.cloneNode(true);
    const karte = kopie.querySelector(".restaurant");

    karte.dataset.id = restaurant.id;
    karte.dataset.ort = restaurant.ort;
    karte.dataset.kueche = restaurant.kueche;
    karte.dataset.vegi = restaurant.hatVegiGerichte ? "ja" : "nein";

    const bild = karte.querySelector(".restaurant-bild");
    bild.src = restaurant.bild;
    bild.alt = restaurant.bildAlt;

    karte.querySelector("h2").textContent = restaurant.name;
    karte.querySelector(".ort-kueche").textContent =
        restaurant.ort + " · " + restaurant.kueche;
    karte.querySelector(".vegi-hinweis").hidden = !restaurant.hatVegiGerichte;

    restaurantListe.append(kopie);
}    

const vegiFilter = document.querySelector("#vegi-filter");
const ortFilter = document.querySelector("#ort-filter");
const kuecheFilter = document.querySelector("#kueche-filter");
const orte = new Set();
const kuechen = new Set();

for (const restaurant of restaurants){
    orte.add(restaurant.ort);
    kuechen.add(restaurant.kueche);
}

for (const ort of Array.from(orte).sort()){
    ortFilter.add(new Option(ort, ort));
}

for (const kueche of Array.from(kuechen).sort()){
    kuecheFilter.add(new Option(kueche, kueche));
}

const restaurantKarten = document.querySelectorAll(".restaurant");

function restaurantsFiltern() {
    for (const karte of restaurantKarten) {
        const ortPasst = ortFilter.value === "" || karte.dataset.ort === ortFilter.value;
        const vegiPasst = !vegiFilter.checked || karte.dataset.vegi === "ja";

        const kuechePasst = kuecheFilter.value === "" || karte.dataset.kueche === kuecheFilter.value;
        karte.hidden = !(ortPasst && kuechePasst && vegiPasst);
    }
    const sichtbareKarte =restaurantListe.querySelector(".restaurant:not([hidden])");
    document.querySelector("#filter-hinweis").hidden = sichtbareKarte !== null;
}

ortFilter.addEventListener("change", restaurantsFiltern);
kuecheFilter.addEventListener("change", restaurantsFiltern)
vegiFilter.addEventListener("change", restaurantsFiltern);
restaurantsFiltern();

const anfrageButtons = document.querySelectorAll(".anfrage-button");
const anfrageBereich = document.querySelector("#anfrage-bereich");
const anfrageTitel = document.querySelector("#anfrage-titel");

for(const button of anfrageButtons){
    button.addEventListener("click", function(){
        const karte = button.closest(".restaurant");
        document.querySelector("#restaurant-id").value = karte.dataset.id;
        vorschauLeeren();
        const restaurantName = karte.querySelector("h2").textContent;

        anfrageTitel.textContent = "Tisch anfragen bei " + restaurantName;
        anfrageBereich.hidden = false;
        anfrageBereich.scrollIntoView({ behavior: "smooth"});
    });
}

const anfrageFormular = document.querySelector("#anfrage-formular");
function vorschauLeeren() {
    document.querySelector("#anfrage-vorschau").textContent = "";
}

anfrageFormular.addEventListener("input", vorschauLeeren);

anfrageFormular.addEventListener("submit", function(event){
    event.preventDefault();
    const daten = new FormData(anfrageFormular);
    const anfrage = Object.fromEntries(daten);
    anfrage.restaurantId = Number(anfrage.restaurantId);
    anfrage.anzahlGaeste = Number(anfrage.anzahlGaeste);
    console.table(anfrage);
    const restaurant = restaurants.find(eintrag => eintrag.id === anfrage.restaurantId);
    const [jahr, monat, tag] = anfrage.datum.split("-");
    const gaesteText = anfrage.anzahlGaeste === 1 ? "1 Gast" : `${anfrage.anzahlGaeste} Gäste`;

    document.querySelector("#anfrage-vorschau").textContent =
        `${restaurant.name} · ${tag}.${monat}.${jahr} um ${anfrage.uhrzeit} Uhr · ${gaesteText}. ` +
        "Deine Angaben sind geprüft. Die Anfrage wurde noch nicht versendet.";
});