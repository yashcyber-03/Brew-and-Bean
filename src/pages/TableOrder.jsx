import usePageMeta from '../hooks/usePageMeta'
import {useEffect,useMemo,useState} from 'react'
import {useParams} from 'react-router-dom'
import {Plus,Minus} from 'lucide-react'
import useCollection from '../hooks/useCollection'
import * as db from '../services/db'
import {inr,CATEGORIES,TAX_RATE,menuSort} from '../utils/format'
import {Field,State,Veg,Logo} from '../components/ui'
import {CopyButton,useConfirm} from '../components/Extras'
const SK='bb:guest'
function TableOrderInner(){
  usePageMeta('Order from your table','Order food and drinks from your table at Brew & Bean.')
  const [ask,confirmModal]=useConfirm()
  const {no}=useParams(),{data,loading,error}=useCollection('menuItems','name'),[cat,setCat]=useState('All'),[qty,setQty]=useState({})
  const [guest,setGuest]=useState(()=>{try{return JSON.parse(sessionStorage.getItem(SK))}catch{return null}}),[name,setName]=useState(''),[phone,setPhone]=useState('')
  const [note,setNote]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[placed,setPlaced]=useState(null),[status,setStatus]=useState('Pending'),[total,setTotal]=useState(0)
  const items=data.filter(i=>cat==='All'||i.category===cat).sort(menuSort),chosen=useMemo(()=>data.filter(i=>qty[i.id]).map(i=>({id:i.id,name:i.name,price:i.price,qty:qty[i.id]})),[data,qty])
  const sub=chosen.reduce((s,i)=>s+i.price*i.qty,0),tax=Math.round(sub*TAX_RATE*100)/100
  const bump=(id,d)=>setQty(q=>({...q,[id]:Math.max(0,(q[id]||0)+d)}))
  useEffect(()=>{if(!placed)return;const t=setInterval(async()=>{try{const o=await db.getOrder(placed);if(o)setStatus(o.status)}catch{}},5000);return()=>clearInterval(t)},[placed])
  const login=e=>{e.preventDefault();if(!name.trim())return setErr('Enter your name');if(!/^[+\d][\d\s-]{8,14}$/.test(phone))return setErr('Enter a valid phone number');const g={name:name.trim(),phone};sessionStorage.setItem(SK,JSON.stringify(g));setGuest(g);setErr('')}
  const submit=async()=>{if(!chosen.length)return setErr('Add at least one item');setErr('');setBusy(true)
    try{const id=await db.placeOrder({customerName:guest.name,phone:guest.phone,email:'',orderType:'Dine-in',tableNumber:String(no),specialInstructions:note,items:chosen,subtotal:sub,tax,total:sub+tax,paymentMethod:'Pay at counter'});setTotal(sub+tax);setPlaced(id)}catch{setErr('Could not place the order. Please try again.')}setBusy(false)}
  const Brand=<header className="py-8"><Logo h="h-9"/><h1 className="text-4xl mt-1">Table {no}</h1></header>
  if(!guest)return <form onSubmit={login} className="px-5 pb-10">{Brand}<p className="text-sm mb-4">Tell us who to bring your order to.</p><div className="space-y-4"><Field label="Your name"><input className="inp" autoComplete="name" value={name} onChange={e=>setName(e.target.value)}/></Field>
    <Field label="Phone number"><input className="inp" inputMode="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)}/></Field>{err&&<p className="text-sm text-red-700">{err}</p>}<button className="btn w-full">See the menu</button></div></form>
  if(placed)return <div className="px-5 py-20 text-center"><h1 className="text-4xl">Thanks, {guest.name}</h1><p className="mt-4">Table <b>{no}</b> · Order <b>{placed}</b> <CopyButton text={placed}/></p><p className="mt-2">Status: <b>{status}</b></p><p className="mt-2 text-sm">Total {inr(total)}. Pay at the counter. This page updates as the kitchen works on it.</p>
    <button className="btn btn-o mt-6" onClick={()=>{setPlaced(null);setQty({});setNote('');setStatus('Pending')}}>Order more</button></div>
  return <div className="px-5 pb-44">{confirmModal}{Brand}<p className="text-sm -mt-4 mb-5">Hi {guest.name}. Add what you'd like and send it to the kitchen.</p>
    <div className="flex gap-2 overflow-x-auto pb-3">{['All',...CATEGORIES].map(c=><button key={c} onClick={()=>setCat(c)} className={`px-3 py-1.5 text-sm whitespace-nowrap border ${cat===c?'bg-bean text-white border-bean':'border-bean/25'}`}>{c}</button>)}</div>
    <State loading={loading} error={error} empty={!loading&&!error&&!items.length} text="No items here yet. Please ask our staff."/>
    <div className="divide-y">{items.map(i=><div key={i.id} className={`py-3 flex gap-3 items-center ${!i.isAvailable?'opacity-50':''}`}><img src={i.imageUrl} alt="" className="w-16 h-16 object-cover"/><div className="flex-1"><p className="font-medium">{i.name} {i.isVegetarian&&<Veg/>}</p><p className="text-sm">{inr(i.price)}{!i.isAvailable&&' · Out of stock'}</p></div>
      {i.isAvailable&&<div className="flex items-center gap-2"><button aria-label={`Remove ${i.name}`} className="border p-1.5" onClick={()=>bump(i.id,-1)}><Minus size={14}/></button><span className="w-5 text-center">{qty[i.id]||0}</span><button aria-label={`Add ${i.name}`} className="border p-1.5" onClick={()=>bump(i.id,1)}><Plus size={14}/></button></div>}</div>)}</div>
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-paper border-t p-4"><div className="space-y-2">
      {chosen.length>0&&<p className="text-sm max-h-16 overflow-auto">{chosen.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p>}
      <input className="inp" placeholder="Special instructions (optional)" value={note} onChange={e=>setNote(e.target.value)}/>{err&&<p className="text-sm text-red-700">{err}</p>}
      <button className="btn w-full" disabled={busy||!chosen.length} onClick={()=>ask('Send this order to the kitchen?',submit)}>{busy?'Sending…':chosen.length?`Place order · ${inr(sub+tax)}`:'Add items to order'}</button></div></div></div>
}

// The QR menu always renders in a phone-width column, even on a desktop screen.
export default function TableOrder(){
  return <div className="min-h-screen bg-cream"><div className="max-w-[430px] mx-auto bg-paper min-h-screen shadow-xl"><TableOrderInner/></div></div>
}
