import {Link} from 'react-router-dom'
import {motion} from 'framer-motion'
import {Clock,MapPin,Phone,Coffee,Wheat,Armchair,Smile} from 'lucide-react'
import useCollection from '../hooks/useCollection'
import usePageMeta from '../hooks/usePageMeta'
import {State} from '../components/ui'
import {Item} from './Pages'
import {HOURS,PHONE,ADDRESS} from '../layouts/SiteLayout'
import {CAFE,mapSrc} from '../config'
const HERO='https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1400&q=60'
const ABOUT='https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=70'
const WHY=[[Coffee,'Freshly brewed coffee','Ground to order, dialled in daily.'],[Wheat,'Fresh ingredients','Local produce and daily-baked bread.'],[Armchair,'Comfortable atmosphere','Room to work, talk or do nothing.'],[Smile,'Friendly service','We remember how you take it.']]
const REVIEWS=[['Best flat white in the neighbourhood.','Sample guest A'],['Breakfast was fresh and the staff were warm.','Sample guest B'],['Our regular spot for Sunday catch-ups.','Sample guest C']]
export default function Home(){
  usePageMeta('','Brew & Bean: freshly brewed coffee, breakfast, burgers, pizza and desserts. Order online or reserve a table.')
  const {data,loading,error}=useCollection('menuItems'),{data:gal}=useCollection('gallery'),feat=data.filter(i=>i.isFeatured).slice(0,3)
  return <>
    <section className="relative h-[80vh] min-h-[480px] flex items-center"><img src={HERO} alt="Inside Brew & Bean café" className="absolute inset-0 w-full h-full object-cover"/><div className="absolute inset-0 bg-ink/55"/>
      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.7}} className="relative max-w-6xl mx-auto px-5 text-white">
        <h1 className="!text-white text-5xl md:text-7xl max-w-2xl">Good coffee. Great moments.</h1><p className="mt-4 max-w-md">Small-batch coffee, a kitchen that cooks to order and a table with your name on it.</p>
        <div className="mt-8 flex gap-3 flex-wrap"><Link to="/menu" className="btn !bg-white !text-bean">Explore menu</Link><Link to="/reserve" className="btn btn-o !text-white !border-white hover:!bg-white hover:!text-bean">Reserve a table</Link></div></motion.div></section>
    <section className="max-w-6xl mx-auto px-5 mt-20"><h2 className="text-3xl mb-8">Popular right now</h2><State loading={loading} error={error} empty={!feat.length} text="Featured items will appear here once the menu is loaded."/>
      <div className="grid gap-8 md:grid-cols-3">{feat.map(i=><Item key={i.id} i={i}/>)}</div></section>
    <section className="max-w-6xl mx-auto px-5 mt-24 grid md:grid-cols-2 gap-10 items-center"><img src={ABOUT} alt="Barista pouring coffee" loading="lazy" className="w-full aspect-[5/4] object-cover"/>
      <div><h2 className="text-3xl">A neighbourhood room with a good grinder</h2><p className="mt-4">We opened Brew &amp; Bean to give the street a place to slow down. Beans are roasted weekly, bread arrives each morning and nothing sits under a heat lamp.</p><Link to="/about" className="btn btn-o mt-6">Read our story</Link></div></section>
    <section className="max-w-6xl mx-auto px-5 mt-24"><h2 className="text-3xl mb-8">Why people come back</h2><div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
      {WHY.map(([I,t,d])=><div key={t}><I className="text-sage"/><h3 className="text-lg mt-3">{t}</h3><p className="text-sm mt-1">{d}</p></div>)}</div></section>
    <section className="bg-cream mt-24 py-16"><div className="max-w-6xl mx-auto px-5"><h2 className="text-3xl">What guests say</h2><p className="text-xs mt-1">Sample reviews, to be replaced with real ones.</p>
      <div className="grid md:grid-cols-3 gap-8 mt-8">{REVIEWS.map(([q,n])=><figure key={n}><blockquote className="font-serif text-xl text-bean">“{q}”</blockquote><figcaption className="text-sm mt-3">{n}</figcaption></figure>)}</div></div></section>
    {gal.length>0&&<section className="max-w-6xl mx-auto px-5 mt-24"><h2 className="text-3xl mb-8">From the café</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-3">{gal.slice(0,4).map(g=><img key={g.id} src={g.imageUrl} alt={g.title} loading="lazy" className="aspect-square object-cover w-full"/>)}</div></section>}
    <section className="max-w-6xl mx-auto px-5 mt-24 grid md:grid-cols-2 gap-8"><div className="space-y-3"><h2 className="text-3xl">Find us</h2><p className="flex gap-2"><MapPin size={18}/>{ADDRESS}</p><p className="flex gap-2"><Clock size={18}/>{HOURS}</p>
      <a className="flex gap-2 hover:underline" href={`tel:${PHONE.replace(/\s/g,'')}`}><Phone size={18}/>{PHONE}</a><a className="block hover:underline" href={`mailto:${CAFE.email}`}>{CAFE.email}</a></div>
      <iframe title="Map" className="w-full h-64 border-0 bg-cream" loading="lazy" src={mapSrc}/></section></>
}
