import {useEffect,useState} from 'react'
// Short brand intro (about 1.3 seconds) shown on first load of the website and the table QR page.
export default function Splash(){
  const [on,setOn]=useState(()=>{
    try{return !location.pathname.startsWith('/admin')&&!matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}
  })
  useEffect(()=>{if(!on)return;const t=setTimeout(()=>setOn(false),1300);return()=>clearTimeout(t)},[on])
  if(!on)return null
  return <div className="splash fixed inset-0 z-[100] bg-bean text-cream grid place-items-center" aria-hidden="true">
    <div className="text-center px-6"><p className="font-serif text-5xl sm:text-6xl">{[...'Brew & Bean'].map((c,i)=><span key={i} className="ch" style={{'--i':i}}>{c===' '?'\u00A0':c}</span>)}</p>
      <div className="splash-line h-px bg-cream/60 mx-auto mt-4"/></div></div>
}
