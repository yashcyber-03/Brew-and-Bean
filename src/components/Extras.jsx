import {useEffect,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {motion,useScroll,useSpring} from 'framer-motion'
import {ArrowUp,Moon,Sun,X,Phone,MessageCircle,Copy,Check,ChevronDown} from 'lucide-react'
import useCollection from '../hooks/useCollection'

export function ProgressBar(){
  const {scrollYProgress}=useScroll(),scaleX=useSpring(scrollYProgress,{stiffness:120,damping:30})
  return <motion.div id="progress" aria-hidden="true" style={{scaleX,transformOrigin:'0 0'}} className="fixed top-0 inset-x-0 h-1 bg-sage z-[70]"/>
}
export function BackToTop(){
  const [show,setShow]=useState(false)
  useEffect(()=>{const f=()=>setShow(window.scrollY>600);f();window.addEventListener('scroll',f,{passive:true});return()=>window.removeEventListener('scroll',f)},[])
  return show?<button id="totop" aria-label="Back to top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} className="btn !rounded-full !p-3 fixed bottom-20 right-4 z-50 shadow-lg"><ArrowUp size={18}/></button>:null
}
export function ThemeToggle(){
  const [dark,setDark]=useState(()=>document.documentElement.classList.contains('dark'))
  const flip=()=>{const d=!dark;setDark(d);document.documentElement.classList.toggle('dark',d);try{localStorage.setItem('bb:theme',d?'dark':'light')}catch{}}
  return <button onClick={flip} aria-label={dark?'Switch to light mode':'Switch to dark mode'} className="p-2">{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
}
export function CookieBanner(){
  const [show,setShow]=useState(()=>{try{return !localStorage.getItem('bb:cookies')}catch{return false}})
  if(!show)return null
  const close=v=>{try{localStorage.setItem('bb:cookies',v)}catch{}setShow(false)}
  return <div id="cookie" role="dialog" aria-label="Cookie notice" className="fixed bottom-0 inset-x-0 z-[75] bg-ink text-cream p-4 text-sm"><div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
    <p className="max-w-2xl">We use your browser's storage to remember your preferences (like dark mode) and which link brought you here. No ads, no selling data.</p>
    <div className="flex gap-2"><button className="btn !py-2 !bg-cream !text-bean" onClick={()=>close('accepted')}>Accept</button><button className="btn btn-o !py-2 !text-cream !border-cream" onClick={()=>close('declined')}>Decline</button></div></div></div>
}
export function FloatingContact({phone}){
  const [open,setOpen]=useState(false)
  return <div id="float" className="fixed bottom-4 left-4 z-50 flex flex-col items-start gap-2">
    {open&&<><a className="btn !py-2" href={`tel:${phone.replace(/\s/g,'')}`}><Phone size={16}/>Call us</a><Link className="btn !py-2" to="/contact" onClick={()=>setOpen(false)}>Send a message</Link></>}
    <button aria-label={open?'Close contact options':'Contact us'} aria-expanded={open} onClick={()=>setOpen(!open)} className="btn !rounded-full !p-3 shadow-lg">{open?<X size={20}/>:<MessageCircle size={20}/>}</button></div>
}
export function SearchModal({onClose}){
  const {data}=useCollection('menuItems','name'),[q,setQ]=useState(''),nav=useNavigate()
  useEffect(()=>{const h=e=>e.key==='Escape'&&onClose();window.addEventListener('keydown',h);return()=>window.removeEventListener('keydown',h)},[onClose])
  const pages=[['Menu','/menu'],['Reserve a table','/reserve'],['About','/about'],['Gallery','/gallery'],['Contact','/contact']]
  const t=q.trim().toLowerCase(),items=t?data.filter(i=>`${i.name} ${i.category} ${i.description}`.toLowerCase().includes(t)).slice(0,6):[],ps=t?pages.filter(([n])=>n.toLowerCase().includes(t)):[]
  const go=to=>{onClose();nav(to)}
  return <div role="dialog" aria-modal="true" aria-label="Search the site" className="fixed inset-0 z-[80] bg-ink/50 p-4 pt-20" onClick={onClose}>
    <div className="bg-white max-w-lg mx-auto p-4 shadow-xl" onClick={e=>e.stopPropagation()}>
      <div className="flex gap-2 items-center"><input autoFocus className="inp" placeholder="Search dishes and pages" aria-label="Search" value={q} onChange={e=>setQ(e.target.value)}/><button aria-label="Close search" onClick={onClose}><X/></button></div>
      <ul className="mt-3 divide-y text-sm">
        {ps.map(([n,to])=><li key={to}><button className="w-full text-left py-2" onClick={()=>go(to)}>{n} <span className="opacity-60">· page</span></button></li>)}
        {items.map(i=><li key={i.id}><button className="w-full text-left py-2" onClick={()=>go(`/menu?q=${encodeURIComponent(i.name)}`)}>{i.name} <span className="opacity-60">· {i.category} · ₹{i.price}</span></button></li>)}
        {t&&!items.length&&!ps.length&&<li className="py-2">Nothing found for "{q}".</li>}</ul></div></div>
}
export function CopyButton({text,label='Copy'}){
  const [ok,setOk]=useState(false)
  const copy=async()=>{try{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),1800)}catch{}}
  return <button type="button" onClick={copy} className="inline-flex items-center gap-1 text-sm underline no-print">{ok?<Check size={14}/>:<Copy size={14}/>}{ok?'Copied':label}</button>
}
export function FAQ({items}){
  const [open,setOpen]=useState(null)
  return <div className="divide-y border-y">{items.map(([q,a],i)=><div key={q}><h3 className="!font-sans !text-base"><button className="w-full flex justify-between items-center py-4 text-left font-medium" aria-expanded={open===i} onClick={()=>setOpen(open===i?null:i)}>{q}<ChevronDown size={18} className={`shrink-0 transition-transform ${open===i?'rotate-180':''}`}/></button></h3>{open===i&&<p className="pb-4 text-sm">{a}</p>}</div>)}</div>
}
// const [ask,modal]=useConfirm(); ask('Delete this?',()=>doIt()); render {modal} in the component.
export function useConfirm(){
  const [s,setS]=useState(null)
  const ask=(message,onYes)=>setS({message,onYes})
  const modal=s&&<div role="alertdialog" aria-modal="true" aria-label="Please confirm" className="fixed inset-0 z-[90] bg-ink/50 grid place-items-center p-4" onClick={()=>setS(null)}>
    <div className="bg-white p-6 max-w-sm w-full" onClick={e=>e.stopPropagation()}><p className="font-medium">{s.message}</p>
      <div className="flex gap-2 justify-end mt-6"><button className="btn btn-o" onClick={()=>setS(null)}>Cancel</button><button className="btn" autoFocus onClick={()=>{const f=s.onYes;setS(null);f()}}>Confirm</button></div></div></div>
  return [ask,modal]
}
