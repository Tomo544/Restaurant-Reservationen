// Restaurantnamen und Orte in URL-freundliche Slugs umwandeln
export function slugify(text) {
  return String(text ?? '')
    .toLowerCase()
    .trim()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Eindeutigen Restaurant-Slug erstellen
export function getRestaurantSlug(restaurant) {
  const name = slugify(restaurant.name)
  const ort = slugify(restaurant.ort)

  return ort ? `${name}-${ort}` : name
}