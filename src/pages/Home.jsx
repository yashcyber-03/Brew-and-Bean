import usePageMeta from '../hooks/usePageMeta'
import {useRef} from 'react'
import {Link} from 'react-router-dom'
import {motion,useScroll,useTransform,useMotionValueEvent} from 'framer-motion'
import {Clock,MapPin,Phone} from 'lucide-react'
import useCollection from '../hooks/useCollection'
import {State} from '../components/ui'
import {Item} from './Pages'
import {HOURS,PHONE,ADDRESS} from '../layouts/SiteLayout'

const img=(id,w=1400)=>`https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=70`
const HEADLINE='text-[clamp(3rem,11vw,9rem)] font-semibold uppercase leading-[0.9] tracking-tight'

const BEAN='#4B2E20'
// Optional: put a coffee-pour video in /public/videos/ and set e.g. '/videos/pour.mp4'.
// It will then play forward and backward as the visitor scrolls, instead of the built-in animation.
const VIDEO_SRC=''
const SCENES=[
  {n:'01',tag:'Specialty coffee',title:['Wake','the beans'],text:'Small-batch beans, roasted every week and ground the moment you order.'},
  {n:'02',tag:'Slow brewed',title:['Let it','bloom'],text:'Pour-over, cold brew and espresso, made by baristas who care about the cup.'},
  {n:'03',tag:'Made to linger',title:['Make time','taste better'],text:'A warm room, a good table and nowhere else to be.'}
]
const BEANS=[[165,0],[185,.02],[205,.04],[225,.06],[175,.08],[215,.1],[195,.12],[235,.14],[155,.16],[205,.18]]

function Hero(){
  const {scrollY}=useScroll(),y=useTransform(scrollY,[0,700],[0,90])
  return <section className="bg-cream min-h-[calc(100vh-4rem)] flex items-center overflow-hidden">
    <div className="max-w-7xl mx-auto px-5 py-12 w-full grid md:grid-cols-[1.3fr_1fr] gap-8 items-center">
      <div>
        <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:.8}} className={`${HEADLINE} text-bean`}>Good coffee.<br/>Great moments.</motion.h1>
        <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.5,duration:.8}}>
          <p className="mt-6 max-w-md">Freshly brewed coffee, a kitchen that cooks to order and a table with your name on it.</p>
          <div className="mt-8 flex gap-3 flex-wrap"><Link to="/menu" className="btn">Explore menu</Link><Link to="/reserve" className="btn btn-o">Reserve a table</Link></div>
        </motion.div>
      </div>
      <motion.img style={{y}} src={img('photo-1495474472287-4d71bcdd2085',1000)} alt="A fresh cup of coffee" className="w-full aspect-[4/5] object-cover"/>
    </div></section>
}

function Bean({x,d,p}){
  const y=useTransform(p,[d,0.26],[-60,150]),rotate=useTransform(p,[d,0.26],[0,360+d*900]),opacity=useTransform(p,[d,d+0.03,0.24,0.28],[0,1,1,0])
  return <motion.g style={{y,rotate,opacity,transformBox:'fill-box',transformOrigin:'center'}}><ellipse cx={x} cy={60} rx="13" ry="8.5" fill={BEAN}/><path d={`M${x-10} 60 q10 -6 20 0`} stroke="#F6EFE4" strokeWidth="1.8" fill="none"/></motion.g>
}

// Beans fall into the dripper, coffee streams into the carafe, the carafe fills and steam rises. All driven by scroll.
function PourArt({p}){
  const stream=useTransform(p,[0.33,0.5],[0,1]),streamFade=useTransform(p,[0.92,1],[1,0]),level=useTransform(p,[0.4,1],[175,0]),steam=useTransform(p,[0.72,0.95],[0,.7]),steamY=useTransform(p,[0.7,1],[24,-8])
  const body='M120 300 Q120 280 150 270 L150 252 L250 252 L250 270 Q280 280 280 300 L280 440 Q280 460 260 460 L140 460 Q120 460 120 440 Z'
  return <svg viewBox="0 0 400 500" className="w-full h-full" role="img" aria-label="Coffee beans falling into a dripper and brewing into a glass carafe">
    <defs><clipPath id="carafe"><path d={body}/></clipPath></defs>
    {BEANS.map(([x,d])=><Bean key={x+d} x={x} d={d} p={p}/>)}
    <rect x="96" y="108" width="208" height="12" rx="3" fill="#8E4A2B"/>
    <path d="M110 120 L290 120 L225 230 L175 230 Z" fill="#B5603A"/>
    <rect x="190" y="230" width="20" height="16" fill="#8E4A2B"/>
    <motion.path d="M200 246 L200 456" stroke={BEAN} strokeWidth="6" strokeLinecap="round" fill="none" style={{pathLength:stream,opacity:streamFade}}/>
    <path d={body} fill="rgba(255,255,255,.55)"/>
    <g clipPath="url(#carafe)"><motion.rect x="100" y="285" width="200" height="175" fill={BEAN} style={{y:level}}/></g>
    <path d={body} fill="none" stroke={BEAN} strokeWidth="4" strokeLinejoin="round"/>
    <motion.g style={{opacity:steam,y:steamY}} stroke={BEAN} strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" fill="none"><path d="M312 320 q-14 -22 0 -44 t0 -44"/><path d="M332 340 q-14 -22 0 -44 t0 -44"/></motion.g>
  </svg>
}

function ScrubVideo({p}){
  const v=useRef(null)
  useMotionValueEvent(p,'change',x=>{const el=v.current;if(el&&el.duration)el.currentTime=x*el.duration})
  return <video ref={v} src={VIDEO_SRC} muted playsInline preload="auto" className="w-full h-full object-cover"/>
}

function Scene({s,i,p}){
  const n=SCENES.length,a=i/n,b=(i+1)/n,f=0.05
  const opacity=useTransform(p,[a-f,a+f,b-f,b+f],[i===0?1:0,1,1,i===n-1?1:0]),y=useTransform(p,[a-f,a+f,b-f,b+f],[i===0?0:50,0,0,i===n-1?0:-50])
  return <motion.div style={{opacity,y}} className="absolute inset-0 flex flex-col justify-center">
    <p className="text-sm tracking-widest uppercase text-sage">{s.n} · {s.tag}</p>
    <h2 className={`${HEADLINE} !text-[clamp(2.4rem,6.5vw,5.8rem)] text-bean mt-3`}>{s.title[0]}<br/>{s.title[1]}</h2>
    <p className="mt-5 max-w-sm">{s.text}</p>
  </motion.div>
}

function Story(){
  const ref=useRef(null),{scrollYProgress}=useScroll({target:ref,offset:['start start','end end']})
  return <section ref={ref} className="relative bg-cream" style={{height:`${SCENES.length*130}vh`}} aria-label="Our story">
    <div className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden"><div className="max-w-7xl mx-auto px-5 h-full grid md:grid-cols-2 gap-4 items-center">
      <div className="h-[44vh] md:h-[78vh] md:order-last">{VIDEO_SRC?<ScrubVideo p={scrollYProgress}/>:<PourArt p={scrollYProgress}/>}</div>
      <div className="relative h-[32vh] md:h-[60vh]">{SCENES.map((s,i)=><Scene key={s.n} s={s} i={i} p={scrollYProgress}/>)}</div>
    </div></div></section>
}

export default function Home(){
  usePageMeta('','Brew & Bean: freshly brewed coffee, breakfast, burgers, pizza and desserts. Order online or reserve a table.')
  const {data,loading,error}=useCollection('menuItems'),feat=data.filter(i=>i.isFeatured&&i.isAvailable).slice(0,3)
  return <>
    <Hero/><Story/>
    <section className="max-w-6xl mx-auto px-5 py-24">
      <div className="flex items-end justify-between flex-wrap gap-3 mb-10"><h2 className={`${HEADLINE} !text-[clamp(2.2rem,6vw,4.5rem)]`}>Popular right now</h2><Link to="/menu" className="underline">See the full menu</Link></div>
      <State loading={loading} error={error} empty={!feat.length} text="Featured items will appear here once they are added in the admin."/>
      <div className="grid gap-8 md:grid-cols-3">{feat.map(i=><Item key={i.id} i={i}/>)}</div></section>
    <section className="bg-bean text-cream py-24"><div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10 items-center">
      <div><h2 className={`${HEADLINE} !text-cream !text-[clamp(2.5rem,7vw,5.5rem)]`}>Your table<br/>is waiting.</h2>
        <div className="mt-8 flex gap-3 flex-wrap"><Link to="/reserve" className="btn !bg-cream !text-bean">Reserve a table</Link><Link to="/menu" className="btn btn-o !text-cream !border-cream hover:!bg-cream hover:!text-bean">Order now</Link></div>
        <div className="mt-10 space-y-2 text-sm"><p className="flex gap-2"><MapPin size={18}/>{ADDRESS}</p><p className="flex gap-2"><Clock size={18}/>{HOURS}</p><a className="flex gap-2 hover:underline" href={`tel:${PHONE.replace(/\s/g,'')}`}><Phone size={18}/>{PHONE}</a></div></div>
      <iframe title="Map" className="w-full h-72 border-0 bg-cream" loading="lazy" src="https://www.google.com/maps?q=cafe&output=embed"/></div></section>
  </>
}
