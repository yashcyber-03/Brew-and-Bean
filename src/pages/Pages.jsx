import usePageMeta from '../hooks/usePageMeta'
import {useEffect,useMemo,useState} from 'react'
import {Link,useNavigate,useParams,useLocation,useSearchParams} from 'react-router-dom'
import {motion} from 'framer-motion'
import {Search,Clock,MapPin,Phone,Coffee,Wheat,Armchair,Smile} from 'lucide-react'
import {useApp} from '../context/AppContext'
import useCollection from '../hooks/useCollection'
import * as db from '../services/db'
import {inr,CATEGORIES,GALLERY_CATEGORIES,TAX_RATE,today,menuSort} from '../utils/format'
import {Field,State,Veg,Head,Notice,Done} from '../components/ui'
import {FAQ,CopyButton} from '../components/Extras'
const FAQS=[['Do I need a reservation?','No, walk-ins are welcome. To guarantee a table, send a reservation request. It stays pending until our staff confirm it.'],['How do I order from my table?','Scan the QR code on your table, enter your name and phone number, pick your items and place the order.'],['How do I pay?','Pay at the counter by cash, UPI or card. We do not take online payments.'],['Do you have vegetarian options?','Yes. Vegetarian dishes are marked Veg on the menu.']]
import {HOURS,PHONE,ADDRESS} from '../layouts/SiteLayout'
import {mapSrc} from '../config'
const HERO='https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1800&q=70'
const ABOUT='https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=70'
export function Item({i}){const {add}=useApp();return <article className={`group ${!i.isAvailable?'opacity-60':''}`}>
  <div className="aspect-[4/3] overflow-hidden bg-cream"><img src={i.imageUrl} alt={i.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/></div>
  <div className="pt-3 flex justify-between gap-3"><div><h3 className="text-xl">{i.name}</h3><p className="text-sm mt-1">{i.description}</p><p className="text-xs mt-2 flex gap-3 text-bean/70">{i.category}{i.isVegetarian&&<Veg/>}{!i.isAvailable&&<b>Out of stock</b>}</p></div>
  <div className="text-right shrink-0"><p className="font-semibold">{inr(i.price)}</p><button className="btn !px-3 !py-1.5 mt-2" disabled={!i.isAvailable} onClick={()=>add(i)}>Add</button></div></div></article>}
function Row({i}){
  const {add}=useApp()
  return <div className={`flex items-center justify-between gap-4 py-3 ${!i.isAvailable?'opacity-60':''}`}><div className="min-w-0"><p className="font-medium flex items-center gap-2 flex-wrap">{i.name}{i.isVegetarian&&<Veg/>}</p>{i.description&&<p className="text-sm">{i.description}</p>}{!i.isAvailable&&<p className="text-xs font-semibold">Out of stock</p>}</div>
    <div className="flex items-center gap-3 shrink-0"><span className="font-semibold">{inr(i.price)}</span><button className="btn !px-3 !py-1.5" disabled={!i.isAvailable} onClick={()=>add(i)}>Add</button></div></div>
}
export function MenuPage(){
  usePageMeta('Menu','Browse our coffee, tea, breakfast, sandwiches, burgers, pizza and desserts with prices in INR.')
  const {data,loading,error}=useCollection('menuItems','name'),[cat,setCat]=useState('All'),[sp]=useSearchParams(),[q,setQ]=useState(sp.get('q')||''),[sort,setSort]=useState('')
  useEffect(()=>{setQ(sp.get('q')||'')},[sp])
  const items=useMemo(()=>{let r=data.filter(i=>(cat==='All'||i.category===cat)&&(i.name+i.description).toLowerCase().includes(q.toLowerCase()));r=[...r].sort(sort?(a,b)=>sort==='asc'?a.price-b.price:b.price-a.price:menuSort);return r},[data,cat,q,sort])
  return <><Head title="Menu" sub="Prices in INR. Pay at the counter."/><div className="max-w-6xl mx-auto px-5">
    <div className="flex flex-wrap gap-3 mb-4"><div className="relative flex-1 min-w-[200px]"><Search size={16} className="absolute left-3 top-3.5"/><input className="inp !pl-9" placeholder="Search the menu" aria-label="Search menu" value={q} onChange={e=>setQ(e.target.value)}/></div>
      <select className="inp !w-auto" aria-label="Sort by price" value={sort} onChange={e=>setSort(e.target.value)}><option value="">Sort: featured</option><option value="asc">Price: low to high</option><option value="desc">Price: high to low</option></select></div>
    <div className="flex gap-2 overflow-x-auto pb-4">{['All',...CATEGORIES].map(c=><button key={c} onClick={()=>setCat(c)} className={`px-4 py-2 text-sm whitespace-nowrap border ${cat===c?'bg-bean text-white border-bean':'border-bean/25'}`}>{c}</button>)}</div>
    <State loading={loading} error={error} empty={!loading&&!error&&!items.length} text="No items match. Try another category or search."/>
    {(cat==='All'&&!sort&&!q?[...CATEGORIES,...new Set(items.map(i=>i.category).filter(c=>!CATEGORIES.includes(c)))]:[cat!=='All'&&!sort&&!q?cat:null]).map(c=>{const g=c?items.filter(i=>i.category===c):items,pic=c&&g.find(i=>i.imageUrl)?.imageUrl
    return g.length?<section key={c||'all'} className={`mt-10 grid gap-6 items-start ${c?'md:grid-cols-[240px_1fr]':''}`}><div className="md:sticky md:top-20">{c&&<h2 className="text-2xl mb-3">{c}</h2>}{pic&&<img src={pic} alt={c} loading="lazy" className="w-full aspect-[4/3] object-cover"/>}</div><div className="divide-y border-y">{g.map(i=><Row key={i.id} i={i}/>)}</div></section>:null})}</div></>
}
export function About(){usePageMeta('About','The story, philosophy and team behind Brew & Bean.');return <><Head title="Our story" sub="How a neighbourhood room became a favourite corner."/><div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10">
  <img src={ABOUT} alt="Café interior" className="w-full object-cover"/><div className="space-y-4"><h2 className="text-2xl">Philosophy</h2><p>Coffee should taste like where it came from, and food should taste like someone cared. We keep the menu short and the standards high.</p><h2 className="text-2xl">Quality</h2><p>Beans are roasted in small batches, milk is local and every plate is cooked to order.</p><h2 className="text-2xl">The room</h2><p>Warm wood, soft light and window seats made for long conversations.</p></div></div>
  <div className="max-w-6xl mx-auto px-5 mt-16"><h2 className="text-3xl mb-6">The team</h2><div className="grid sm:grid-cols-3 gap-6">{[['Head Barista','Name Surname'],['Head Chef','Name Surname'],['Café Manager','Name Surname']].map(([r,n])=><div key={r} className="border-t border-bean pt-3"><p className="font-serif text-xl text-bean">{n}</p><p className="text-sm">{r}</p></div>)}</div></div></>}
export function Gallery(){
  usePageMeta('Gallery','Photos of our café, coffee, food, desserts and events.')
  const {data,loading,error}=useCollection('gallery'),[cat,setCat]=useState('All'),[big,setBig]=useState(null),shown=data.filter(g=>cat==='All'||g.category===cat)
  return <><Head title="Gallery"/><div className="max-w-6xl mx-auto px-5"><div className="flex gap-2 overflow-x-auto pb-4">{['All',...GALLERY_CATEGORIES].map(c=><button key={c} onClick={()=>setCat(c)} className={`px-4 py-2 text-sm whitespace-nowrap border ${cat===c?'bg-bean text-white border-bean':'border-bean/25'}`}>{c}</button>)}</div>
    <State loading={loading} error={error} empty={!loading&&!error&&!shown.length} text="No photos in this category yet."/>
    <div className="columns-2 md:columns-3 gap-3">{shown.map(g=><button key={g.id} className="mb-3 block w-full" onClick={()=>setBig(g)} aria-label={`Open ${g.title}`}><img src={g.imageUrl} alt={g.title} loading="lazy" className="w-full"/></button>)}</div></div>
    {big&&<div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-ink/90 flex items-center justify-center p-4" onClick={()=>setBig(null)}><img src={big.imageUrl} alt={big.title} className="max-h-full max-w-full"/></div>}</>
}
function useForm(init,validate,submit,okMsg){
  const [v,setV]=useState(init),[err,setErr]=useState({}),[busy,setBusy]=useState(false),[done,setDone]=useState(null),[fail,setFail]=useState(''),{toast}=useApp()
  const set=k=>e=>setV({...v,[k]:e.target.value})
  const go=async e=>{e.preventDefault();setFail('');const er=validate(v);setErr(er);if(Object.keys(er).length)return;setBusy(true)
    try{const r=await submit(v);setDone(okMsg(r));setV(init)}catch(x){setFail('We could not send this. Check your connection and try again.');toast('Something went wrong. Please try again.','err')}setBusy(false)}
  return {v,set,err,busy,go,done,fail,again:()=>setDone(null)}
}
const phoneOk=p=>/^[+\d][\d\s-]{8,14}$/.test(p), emailOk=e=>/^\S+@\S+\.\S+$/.test(e)
const baseCheck=v=>{const e={};if(!v.customerName?.trim())e.customerName='Enter your name';if(!phoneOk(v.phone))e.phone='Enter a valid phone number';if(!emailOk(v.email))e.email='Enter a valid email';return e}
export function Reserve(){
  usePageMeta('Reserve a table','Request a table at Brew & Bean. Staff confirm every booking.')
  const f=useForm({customerName:'',phone:'',email:'',date:'',time:'',guests:2,specialRequests:''},v=>{const e=baseCheck(v);if(!v.date||v.date<today())e.date='Choose today or a future date';if(!v.time)e.time='Choose a time';return e},
    v=>db.placeReservation({...v,guests:Number(v.guests)}),id=>`Request ${id} received. It stays pending until our staff confirm it.`)
  return <><Head title="Reserve a table" sub="Your request is pending until café staff confirm it."/>{f.done?<Done f={f} title="Request received"/>:<form onSubmit={f.go} className="max-w-xl mx-auto px-5 grid gap-4 sm:grid-cols-2"><Notice f={f}/>
    <Field label="Name" error={f.err.customerName}><input className="inp" value={f.v.customerName} onChange={f.set('customerName')}/></Field><Field label="Phone" error={f.err.phone}><input className="inp" value={f.v.phone} onChange={f.set('phone')}/></Field>
    <div className="sm:col-span-2"><Field label="Email" error={f.err.email}><input className="inp" value={f.v.email} onChange={f.set('email')}/></Field></div>
    <Field label="Date" error={f.err.date}><input type="date" min={today()} className="inp" value={f.v.date} onChange={f.set('date')}/></Field><Field label="Time" error={f.err.time}><input type="time" className="inp" value={f.v.time} onChange={f.set('time')}/></Field>
    <Field label="Guests"><input type="number" min="1" max="20" className="inp" value={f.v.guests} onChange={f.set('guests')}/></Field>
    <div className="sm:col-span-2"><Field label="Special requests"><textarea className="inp" rows="3" value={f.v.specialRequests} onChange={f.set('specialRequests')}/></Field></div>
    <button className="btn sm:col-span-2" disabled={f.busy}>{f.busy?'Sending…':'Request reservation'}</button></form>}</>
}
export function Contact(){
  usePageMeta('Contact','Address, opening hours, phone and a contact form for Brew & Bean.')
  const f=useForm({name:'',email:'',phone:'',subject:'',message:''},v=>{const e={};if(!v.name.trim())e.name='Enter your name';if(!emailOk(v.email))e.email='Enter a valid email';if(!v.message.trim())e.message='Write a message';return e},v=>db.sendInquiry(v),()=>'Message sent. We will reply soon.')
  return <><Head title="Contact"/><div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10">{f.done?<Done f={f} title="Message sent"/>:<form onSubmit={f.go} className="grid gap-4"><Notice f={f}/>
    <Field label="Name" error={f.err.name}><input className="inp" value={f.v.name} onChange={f.set('name')}/></Field><Field label="Email" error={f.err.email}><input className="inp" value={f.v.email} onChange={f.set('email')}/></Field>
    <Field label="Phone"><input className="inp" value={f.v.phone} onChange={f.set('phone')}/></Field><Field label="Subject"><input className="inp" value={f.v.subject} onChange={f.set('subject')}/></Field>
    <Field label="Message" error={f.err.message}><textarea rows="5" className="inp" value={f.v.message} onChange={f.set('message')}/></Field><button className="btn" disabled={f.busy}>{f.busy?'Sending…':'Send message'}</button></form>}
    <div className="space-y-3"><p className="flex gap-2"><MapPin size={18}/>{ADDRESS} <CopyButton text={ADDRESS} label="Copy address"/></p><p className="flex gap-2"><Clock size={18}/>{HOURS}</p><a className="flex gap-2 hover:underline" href={`tel:${PHONE.replace(/\s/g,'')}`}><Phone size={18}/>{PHONE}</a><iframe title="Map" className="w-full h-64 border-0 bg-cream" loading="lazy" src={mapSrc}/></div></div><div className="max-w-3xl mx-auto px-5 mt-16"><h2 className="text-3xl mb-4">Questions</h2><FAQ items={FAQS}/></div></>
}
export function Checkout(){
  usePageMeta('Checkout','Review your order and check out at Brew & Bean.')
  const {cart,clear}=useApp(),nav=useNavigate(),sub=cart.reduce((s,i)=>s+i.price*i.qty,0),tax=Math.round(sub*TAX_RATE*100)/100
  const f=useForm({customerName:'',phone:'',orderType:'Pickup',specialInstructions:''},v=>{const e=baseCheck({...v,email:'a@b.co'});delete e.email;return e},
    async v=>{const id=await db.placeOrder({...v,items:cart,subtotal:sub,tax,total:sub+tax,paymentMethod:'Pay at counter'});clear();nav(`/confirmation/${id}`,{state:{total:sub+tax}});return id},id=>`Order ${id} placed`)
  if(!cart.length)return <p className="py-32 text-center">Your cart is empty. <Link className="underline" to="/menu">Browse the menu</Link></p>
  return <><Head title="Checkout" sub="Payment: cash or pay at the counter."/><form onSubmit={f.go} className="max-w-xl mx-auto px-5 grid gap-4"><Notice f={f}/>
    <Field label="Name" error={f.err.customerName}><input className="inp" value={f.v.customerName} onChange={f.set('customerName')}/></Field><Field label="Phone" error={f.err.phone}><input className="inp" value={f.v.phone} onChange={f.set('phone')}/></Field>
    <Field label="Order type"><select className="inp" value={f.v.orderType} onChange={f.set('orderType')}><option>Pickup</option><option>Dine-in</option></select></Field>
    <Field label="Special instructions"><textarea className="inp" value={f.v.specialInstructions} onChange={f.set('specialInstructions')}/></Field>
    <div className="border-t pt-3 text-sm"><p>{cart.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p><p className="mt-2 font-semibold">Total {inr(sub+tax)} (incl. tax {inr(tax)})</p></div>
    <button className="btn" disabled={f.busy}>{f.busy?'Placing order…':'Place order'}</button></form></>
}
export function Confirmation(){
  usePageMeta('Order received','Your order has been placed.')
  const {id}=useParams(),{state}=useLocation()
  return <div className="max-w-xl mx-auto px-5 py-24 text-center"><h1 className="text-4xl">Order received</h1><p className="mt-4">Your order ID is <b>{id}</b> <CopyButton text={id}/>.{state?.total&&<> Total to pay at the counter: <b>{inr(state.total)}</b>.</>}</p><p className="mt-2 text-sm">Keep this ID handy when you collect your order.</p><Link to="/menu" className="btn mt-8">Back to menu</Link> <button className="btn btn-o mt-8 ml-2 no-print" onClick={()=>window.print()}>Print</button></div>
}
