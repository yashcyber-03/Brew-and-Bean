// Edit these once with the café's real details; the whole site reads from here.
export const CAFE = {
  name: 'Brew & Bean',
  tagline: 'Good coffee. Great moments.',
  phone: '+91 00000 00000',
  email: 'hello@brewandbean.example',
  address: '12 Garden Road, Your City, India 000000',
  hours: 'Mon–Sun, 8:00 am – 10:30 pm',
  instagram: 'https://instagram.com/',
  facebook: 'https://facebook.com/',
  mapQuery: '12 Garden Road, Your City'
}
// Google Maps embed address built from CAFE.mapQuery.
export const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(CAFE.mapQuery)}&output=embed`
