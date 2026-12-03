// Edit this file to customise the café's details. Put your logo at public/logo.png.
export const CAFE={
  name:'Brew & Bean',
  tagline:'Good coffee. Great moments.',
  logo:'/logo.png',
  address:'12 Garden Road, Your City, India 000000',
  phone:'+91 00000 00000',
  hours:'Mon–Sun, 8:00 am – 10:30 pm',
  instagram:'https://instagram.com/yourcafe',
  facebook:'https://facebook.com/yourcafe',
  mapQuery:'12 Garden Road, Your City, India'
}
export const mapSrc=`https://www.google.com/maps?q=${encodeURIComponent(CAFE.mapQuery)}&output=embed`
