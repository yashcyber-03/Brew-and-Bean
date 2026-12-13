import {useEffect,useState} from 'react'
import {Link,NavLink,Outlet,useLocation,useNavigate} from 'react-router-dom'
import {Menu,X,ShoppingBag,Plus,Minus,Instagram,Facebook,Search} from 'lucide-react'
import useCollection from '../hooks/useCollection'
import {ProgressBar,BackToTop,ThemeToggle,CookieBanner,FloatingContact,SearchModal} from '../components/Extras'
import {useApp} from '../context/AppContext'
import {inr,TAX_RATE} from '../utils/format'
import {CAFE} from '../config'
import {Logo} from '../components/ui'
export const HOURS=CAFE.hours, PHONE=CAFE.phone, ADDRESS=CAFE.address
const links=[['/','Home'],['/about','About'],['/menu','Menu'],['/gallery','Gallery'],['/contact','Contact']]
export function Cart({open,onClose}){
  const {cart,setQty}=useApp(),nav=useNavigate(),sub=cart.reduce((s,i)=>s+i.price*i.qty,0)
  if(!open)return null
  return <div className="fixed inset-0 z-50 flex justify-end bg-ink/40" onClick={onClose}>
    <aside className="w-full max-w-sm bg-paper h-full p-6 flex flex-col" onClick={e=>e.stopPropagation()} aria-label="Your cart">
      <div className="flex justify-between items-center mb-4"><h2 className="text-2xl">Your order</h2><button aria-label="Close cart" onClick={onClose}><X/></button></div>
      <div className="flex-1 overflow-auto divide-y">{cart.length===0&&<p className="text-sm py-8">Your cart is empty. Add something from the menu.</p>}
        {cart.map(i=><div key={i.id} className="py-3 flex justify-between items-center gap-2"><div><p className="font-medium">{i.name}</p><p className="text-sm">{inr(i.price)}</p></div>
          <div className="flex items-center gap-2"><button aria-label="Decrease" onClick={()=>setQty(i.id,-1)} className="border p-1"><Minus size={14}/></button><span>{i.qty}</span><button aria-label="Increase" onClick={()=>setQty(i.id,1)} className="border p-1"><Plus size={14}/></button></div></div>)}</div>
      <div className="pt-4 border-t text-sm space-y-1"><p className="flex justify-between"><span>Subtotal</span>{inr(sub)}</p><p className="flex justify-between"><span>Tax ({Math.round(TAX_RATE*10000)/100}%)</span>{inr(sub*TAX_RATE)}</p>
        <p className="flex justify-between font-semibold text-base"><span>Total</span>{inr(sub*(1+TAX_RATE))}</p>
        <button disabled={!cart.length} className="btn w-full mt-3" onClick={()=>{onClose();nav('/checkout')}}>Checkout</button></div></aside></div>
}
function LastUpdated(){
  const {data}=useCollection('menuItems'),t=data.map(i=>i.updatedAt||i.createdAt).filter(Boolean).sort().pop()
  return t?<p className="text-center text-xs opacity-70 pb-1">Menu last updated {new Date(t).toLocaleDateString('en-IN',{dateStyle:'long'})}</p>:null
}
export default function SiteLayout(){
  const [search,setSearch]=useState(false)
  const [nav,setNav]=useState(false),[cartOpen,setCart]=useState(false),{cart}=useApp(),{pathname}=useLocation(),n=cart.reduce((s,i)=>s+i.qty,0)
  useEffect(()=>{setNav(false);window.scrollTo(0,0)},[pathname])
  return <div className="min-h-screen flex flex-col">
    <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[90] focus:bg-paper focus:text-bean focus:p-3">Skip to content</a><ProgressBar/>
    <header className="sticky top-0 z-40 bg-paper/95 border-b border-bean/10"><div className="max-w-6xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
      <Link to="/" aria-label={CAFE.name} className="shrink-0"><Logo/></Link>
      <nav className="hidden md:flex gap-7 text-sm" aria-label="Main">{links.map(([to,l])=><NavLink key={to} to={to} className={({isActive})=>isActive?'text-bean font-semibold':'hover:text-bean'}>{l}</NavLink>)}</nav>
      <div className="flex items-center gap-1 sm:gap-3"><button aria-label="Search" className="p-2" onClick={()=>setSearch(true)}><Search size={18}/></button><ThemeToggle/><span className="hidden lg:block"><Link to="/reserve" className="btn btn-o whitespace-nowrap">Reserve a table</Link></span>
        <button className="btn !py-2.5 !px-3 sm:!px-5 whitespace-nowrap" onClick={()=>setCart(true)}><ShoppingBag size={16}/><span className="hidden sm:inline">Order now</span><span className="sm:hidden">Order</span>{n>0&&` (${n})`}</button>
        <button className="md:hidden" aria-label="Toggle menu" onClick={()=>setNav(!nav)}>{nav?<X/>:<Menu/>}</button></div></div>
      {nav&&<nav className="md:hidden border-t px-5 py-3 flex flex-col gap-3 bg-paper">{[...links,['/reserve','Reserve a table']].map(([to,l])=><Link key={to} to={to}>{l}</Link>)}</nav>}</header>
    <main id="main" tabIndex={-1} key={pathname} className="flex-1 outline-none page-in"><Outlet/></main>
    <footer className="bg-bean text-cream mt-20"><div className="max-w-6xl mx-auto px-5 py-12 grid gap-8 md:grid-cols-4 text-sm">
      <div><Link to="/" className="font-serif text-2xl block">Brew &amp; Bean</Link><p className="mt-2 opacity-80">{CAFE.tagline}</p></div>
      <div className="space-y-1">{links.map(([to,l])=><Link key={to} className="block hover:underline" to={to}>{l}</Link>)}</div>
      <div className="space-y-1 opacity-90"><p>{HOURS}</p><a className="block hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}>{ADDRESS}</a><a className="block hover:underline" href={`tel:${PHONE.replace(/\s/g,'')}`}>{PHONE}</a><a className="block hover:underline" href={`mailto:${CAFE.email}`}>{CAFE.email}</a></div>
      <div className="flex gap-4"><a aria-label="Instagram" href={CAFE.instagram} target="_blank" rel="noreferrer"><Instagram/></a><a aria-label="Facebook" href={CAFE.facebook} target="_blank" rel="noreferrer"><Facebook/></a></div></div>
      <LastUpdated/><p className="text-center text-xs opacity-70 pb-6">© {new Date().getFullYear()} Brew &amp; Bean. All rights reserved.</p></footer>
    <Cart open={cartOpen} onClose={()=>setCart(false)}/>
    <BackToTop/><FloatingContact phone={PHONE}/><CookieBanner/>{search&&<SearchModal onClose={()=>setSearch(false)}/>}</div>
}
