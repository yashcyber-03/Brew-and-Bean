import {useEffect,useRef,useState} from 'react'
import QRCode from 'qrcode'
import {Bell,Eye,EyeOff} from 'lucide-react'
import {useConfirm} from '../components/Extras'
import {Link} from 'react-router-dom'
import {BarChart,Bar,LineChart,Line,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {useApp} from '../context/AppContext'
import useCollection from '../hooks/useCollection'
import * as db from '../services/db'
import {inr,CATEGORIES,GALLERY_CATEGORIES,ORDER_STATUSES,RES_STATUSES,SAMPLE_MENU,SAMPLE_GALLERY} from '../utils/format'
import {State} from '../components/ui'
const day=t=>t?String(t).slice(0,10):''
// Status colours: [row tint + left bar, pill]. Alpha tints keep text readable in light and dark mode.
const PEND=['border-l-amber-500 bg-amber-500/15','bg-amber-500 text-white'],DONE=['border-l-green-700 bg-green-700/15','bg-green-700 text-white'],OFF=['border-l-stone-400 bg-stone-400/15 opacity-70','bg-stone-500 text-white']
const TONE={Pending:PEND,New:PEND,Confirmed:['border-l-sky-500 bg-sky-500/10','bg-sky-600 text-white'],Preparing:['border-l-orange-500 bg-orange-500/10','bg-orange-500 text-white'],Ready:['border-l-emerald-500 bg-emerald-500/10','bg-emerald-600 text-white'],Completed:DONE,Resolved:DONE,Cancelled:OFF,Rejected:OFF}
const tone=s=>`border-l-4 ${(TONE[s]||PEND)[0]}`
const Pill=({s})=><span className={`px-2 py-0.5 text-xs font-medium ${(TONE[s]||PEND)[1]}`}>{s}</span>
function Login(){
  const [em,setEm]=useState(''),[p,setP]=useState(''),[show,setShow]=useState(false),{toast,setAdmin}=useApp()
  return <div className="min-h-screen grid place-items-center px-5"><form className="w-full max-w-sm space-y-4" onSubmit={async x=>{x.preventDefault();try{await db.login(em,p);setAdmin(true)}catch(err){toast(err.code?`Sign-in failed (${err.code})`:err.message==='not admin'?'This email is not the admin email set in VITE_ADMIN_EMAIL':'Wrong password','err')}}}>
    <h1 className="text-3xl">Admin sign in</h1>
    {db.configured?<input className="inp" type="email" aria-label="Email" placeholder="Owner email" value={em} onChange={x=>setEm(x.target.value)}/>:<p className="text-sm">Demo mode. Password: <b>admin123</b></p>}
    <div className="relative"><input className="inp !pr-10" type={show?'text':'password'} aria-label="Password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/><button type="button" aria-label={show?'Hide password':'Show password'} className="absolute right-3 top-3" onClick={()=>setShow(!show)}>{show?<EyeOff size={16}/>:<Eye size={16}/>}</button></div><button className="btn w-full">Sign in</button></form></div>
}
function Overview(){
  const o=useCollection('orders',undefined,1),r=useCollection('reservations',undefined,1),m=useCollection('menuItems'),active=o.data.filter(x=>x.status!=='Cancelled')
  const by={},rev={},pop={};active.forEach(x=>{const d=day(x.createdAt);by[d]=(by[d]||0)+1;rev[d]=(rev[d]||0)+x.total;x.items?.forEach(i=>pop[i.name]=(pop[i.name]||0)+i.qty)})
  const series=k=>Object.keys(k).sort().map(d=>({d,v:k[d]})),popular=Object.entries(pop).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([n,v])=>({n,v}))
  const stats=[['Total orders',o.data.length],['Pending orders',o.data.filter(x=>x.status==='Pending').length],['Reservations',r.data.length],['Pending reservations',r.data.filter(x=>x.status==='Pending').length],['Menu items',m.data.length],['Revenue',inr(active.reduce((s,x)=>s+x.total,0))]]
  const C=({t,children})=><div className="border p-4"><p className="font-medium mb-2">{t}</p><div className="h-48"><ResponsiveContainer>{children}</ResponsiveContainer></div></div>
  return <div><div className="grid grid-cols-2 lg:grid-cols-3 gap-4">{stats.map(([l,v])=><div key={l} className="border p-4"><p className="text-sm">{l}</p><p className="font-serif text-3xl text-bean">{v}</p></div>)}</div>
    <div className="grid lg:grid-cols-3 gap-4 mt-6"><C t="Orders over time"><BarChart data={series(by)}><XAxis dataKey="d"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="v" fill="#4B2E20"/></BarChart></C>
    <C t="Revenue trend"><LineChart data={series(rev)}><XAxis dataKey="d"/><YAxis/><Tooltip/><Line dataKey="v" stroke="#6B7F62"/></LineChart></C>
    <C t="Popular items"><BarChart data={popular} layout="vertical"><XAxis type="number" allowDecimals={false}/><YAxis type="category" dataKey="n" width={90}/><Tooltip/><Bar dataKey="v" fill="#4B2E20"/></BarChart></C></div></div>
}
function Status({col,statuses,render}){
  const {data,loading,error,reload}=useCollection(col,undefined,1),{toast}=useApp()
  const set=async(id,s)=>{try{await db.patch(col,id,{status:s});toast('Status updated');reload()}catch{toast('Update failed','err')}}
  return <>{col==='orders'&&<div className="flex flex-wrap gap-2 mb-3">{statuses.map(s=><Pill key={s} s={s}/>)}</div>}<State loading={loading} error={error} empty={!data.length} text="Nothing here yet."/><div className="space-y-3">{data.map(x=><div key={x.id} className={`border p-4 flex flex-wrap justify-between gap-3 ${tone(x.status)}`}><div className="text-sm">{render(x)}</div>
    <div className="flex flex-col items-end gap-2 self-start"><Pill s={x.status}/><select className="inp !w-auto" aria-label="Status" value={x.status} onChange={e=>set(x.id,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></div></div>)}</div></>
}
function MenuAdmin(){
  const [ask,confirmModal]=useConfirm()
  const {data,loading,error,reload}=useCollection('menuItems','name'),{toast}=useApp(),blank={name:'',description:'',price:'',category:CATEGORIES[0],isAvailable:true,isVegetarian:false,isFeatured:false,imageUrl:''}
  const [f,setF]=useState(blank),[file,setFile]=useState(null),[editing,setEditing]=useState(null),[busy,setBusy]=useState(false)
  const save=async e=>{e.preventDefault();setBusy(true);try{let imageUrl=f.imageUrl;if(file)imageUrl=await db.uploadImage('menu',file);const {id,...rest}={...f,imageUrl,price:Number(f.price)}
    editing?await db.patch('menuItems',editing,rest):await db.create('menuItems',rest);toast('Menu saved');setF(blank);setFile(null);setEditing(null);reload()}catch{toast('Could not save item','err')}setBusy(false)}
  const chk=k=><label className="text-sm flex gap-1"><input type="checkbox" checked={f[k]} onChange={e=>setF({...f,[k]:e.target.checked})}/>{k.replace('is','')}</label>
  return <div>{confirmModal}<form onSubmit={save} className="border p-4 grid sm:grid-cols-2 gap-3 mb-6"><input required className="inp" placeholder="Name" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><input required type="number" min="0" className="inp" placeholder="Price (INR)" value={f.price} onChange={e=>setF({...f,price:e.target.value})}/>
    <input className="inp sm:col-span-2" placeholder="Description" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/><select className="inp" value={f.category} onChange={e=>setF({...f,category:e.target.value})}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select>
    <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])} aria-label="Image"/><div className="flex gap-4">{chk('isAvailable')}{chk('isVegetarian')}{chk('isFeatured')}</div><button className="btn" disabled={busy}>{editing?'Save changes':'Add item'}</button></form>
    <button className="btn btn-o mb-4 mr-2" onClick={async()=>{if(!(await ask('This deletes every current menu item and loads the 11:11 menu. Continue?')))return;try{for(const i of data)await db.remove('menuItems',i.id);await db.seed('menuItems',SAMPLE_MENU);toast('Menu replaced');reload()}catch(e){toast(`Could not replace the menu (${e.code||e.message})`,'err')}}}>Replace menu with the 11:11 menu</button>
    {!data.length&&!loading&&!error&&<button className="btn btn-o mb-4" onClick={async()=>{try{await db.seed('menuItems',SAMPLE_MENU);toast('Sample menu added');reload()}catch(e){toast(`Could not add items (${e.code||e.message}). Check your Firestore rules and admin email.`,'err')}}}>Load sample menu</button>}
    <State loading={loading} error={error}/><div className="divide-y">{data.map(i=><div key={i.id} className="py-3 flex items-center gap-3"><img src={i.imageUrl} alt="" className="w-14 h-14 object-cover"/><div className="flex-1 text-sm"><b>{i.name}</b> · {inr(i.price)} · {i.category}</div>
      <button className="text-sm underline" onClick={()=>db.patch('menuItems',i.id,{isAvailable:!i.isAvailable}).then(reload)}>{i.isAvailable?'Mark out of stock':'Mark available'}</button>
      <button className="text-sm underline" onClick={()=>{setF(i);setEditing(i.id);window.scrollTo(0,0)}}>Edit</button>
      <button className="text-sm underline text-red-700" onClick={()=>ask(`Delete ${i.name}?`,()=>db.remove('menuItems',i.id).then(reload))}>Delete</button></div>)}</div></div>
}
function GalleryAdmin(){
  const [ask,confirmModal]=useConfirm()
  const {data,loading,error,reload}=useCollection('gallery'),{toast}=useApp(),[t,setT]=useState(''),[c,setC]=useState(GALLERY_CATEGORIES[0]),[file,setFile]=useState(null)
  return <div>{confirmModal}<form className="border p-4 flex flex-wrap gap-3 mb-6" onSubmit={async e=>{e.preventDefault();if(!file)return toast('Choose an image','err');try{await db.create('gallery',{title:t||'Untitled',category:c,imageUrl:await db.uploadImage('gallery',file)});toast('Image added');setT('');setFile(null);reload()}catch{toast('Upload failed','err')}}}>
    <input className="inp !w-auto" placeholder="Title" value={t} onChange={e=>setT(e.target.value)}/><select className="inp !w-auto" value={c} onChange={e=>setC(e.target.value)}>{GALLERY_CATEGORIES.map(x=><option key={x}>{x}</option>)}</select><input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0])}/><button className="btn">Upload</button></form>
    {!data.length&&!loading&&!error&&<button className="btn btn-o mb-4" onClick={async()=>{try{await db.seed('gallery',SAMPLE_GALLERY);toast('Sample photos added');reload()}catch(e){toast(`Could not add photos (${e.code||e.message}). Check your Firestore rules and admin email.`,'err')}}}>Load sample photos</button>}<State loading={loading} error={error}/>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{data.map(g=><div key={g.id}><img src={g.imageUrl} alt={g.title} className="aspect-square object-cover w-full"/><p className="text-sm mt-1">{g.title} · {g.category}</p>
      <button className="text-sm underline" onClick={async()=>{const n=prompt('New title',g.title);if(n){await db.patch('gallery',g.id,{title:n});reload()}}}>Edit</button> <button className="text-sm underline text-red-700" onClick={()=>ask('Delete this image?',()=>db.remove('gallery',g.id).then(reload))}>Delete</button></div>)}</div></div>
}
function Payments(){
  const [ask,confirmModal]=useConfirm()
  const {data,loading,error}=useCollection('orders',undefined,1),{toast}=useApp(),[q,setQ]=useState(''),[show,setShow]=useState('unpaid')
  const rows=data.filter(o=>o.status!=='Cancelled'&&(show==='all'||o.paymentStatus!=='Paid')&&`${o.customerName} ${o.phone} ${o.tableNumber||''} ${o.orderId}`.toLowerCase().includes(q.toLowerCase()))
  const save=async(o,patch,msg)=>{try{await db.patch('orders',o.id,patch);toast(msg)}catch{toast('Could not save payment','err')}}
  const pay=(o,m)=>save(o,{paymentStatus:'Paid',paidWith:m,paidAt:new Date().toISOString()},`${o.customerName}: ${inr(o.total)} paid by ${m}`)
  return <div>{confirmModal}<div className="flex flex-wrap gap-3 mb-4"><input className="inp flex-1 min-w-[200px]" placeholder="Search by name, phone, table or order ID" aria-label="Search orders" value={q} onChange={e=>setQ(e.target.value)}/>
    <select className="inp !w-auto" aria-label="Filter" value={show} onChange={e=>setShow(e.target.value)}><option value="unpaid">Unpaid only</option><option value="all">All orders</option></select></div>
    <State loading={loading} error={error} empty={!loading&&!error&&!rows.length} text="No orders to collect payment for."/>
    <div className="grid md:grid-cols-2 gap-4">{rows.map(o=><div key={o.id} className={`border p-4 space-y-2 ${tone(o.status)}`}><div className="flex justify-between gap-2"><p>{o.tableNumber&&<b className="bg-bean text-white px-2 py-0.5 mr-2">Table {o.tableNumber}</b>}<b>{o.customerName}</b></p><Pill s={o.status}/></div>
      <p className="text-sm">{o.phone} · {o.orderId}</p><p className="text-sm">{o.items?.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p><p className="font-serif text-3xl text-bean">{inr(o.total)}</p>
      {o.paymentStatus==='Paid'?<div className="flex items-center justify-between text-sm"><b className="text-sage">Paid by {o.paidWith}</b><button className="underline" onClick={()=>save(o,{paymentStatus:'Unpaid',paidWith:'',paidAt:''},'Payment undone')}>Undo</button></div>
      :<div className="flex gap-2 flex-wrap"><span className="text-sm self-center mr-1">Take payment:</span>{['Cash','UPI','Card'].map(m=><button key={m} className="btn !py-2" onClick={()=>ask(`Collect ${inr(o.total)} from ${o.customerName} by ${m}?`,()=>pay(o,m))}>{m}</button>)}</div>}</div>)}</div></div>
}
function History(){
  const {data,loading,error}=useCollection('orders',undefined,1),[q,setQ]=useState(''),[range,setRange]=useState('7'),[st,setSt]=useState('all'),[pay,setPay]=useState('all')
  const start=range==='all'?0:(()=>{const d=new Date();d.setHours(0,0,0,0);if(range!=='0')d.setDate(d.getDate()-Number(range));return d.getTime()})()
  const rows=data.filter(o=>new Date(o.createdAt).getTime()>=start&&(st==='all'||o.status===st)&&(pay==='all'||(o.paymentStatus==='Paid'?'Paid':'Unpaid')===pay)&&`${o.customerName} ${o.phone} ${o.tableNumber||''} ${o.orderId}`.toLowerCase().includes(q.toLowerCase()))
  const live=rows.filter(o=>o.status!=='Cancelled'),paid=live.filter(o=>o.paymentStatus==='Paid').reduce((t,o)=>t+o.total,0),unpaid=live.filter(o=>o.paymentStatus!=='Paid').reduce((t,o)=>t+o.total,0)
  const when=o=>new Date(o.createdAt).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})
  const exportCsv=()=>{const esc=v=>`"${String(v??'').replace(/"/g,'""')}"`,head=['Order ID','Date','Table','Name','Phone','Items','Total','Status','Payment'],
    body=rows.map(o=>[o.orderId,when(o),o.tableNumber||'',o.customerName,o.phone,o.items?.map(i=>`${i.qty}x ${i.name}`).join('; '),o.total,o.status,o.paymentStatus==='Paid'?`Paid by ${o.paidWith}`:'Unpaid'])
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[head,...body].map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv'}));a.download='orders.csv';a.click()}
  return <div><div className="flex flex-wrap gap-3 mb-4"><input className="inp flex-1 min-w-[200px]" placeholder="Search name, phone, table or order ID" aria-label="Search history" value={q} onChange={e=>setQ(e.target.value)}/>
    <select className="inp !w-auto" aria-label="Period" value={range} onChange={e=>setRange(e.target.value)}><option value="0">Today</option><option value="1">Since yesterday</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="all">All time</option></select>
    <select className="inp !w-auto" aria-label="Status" value={st} onChange={e=>setSt(e.target.value)}><option value="all">All statuses</option>{ORDER_STATUSES.map(x=><option key={x}>{x}</option>)}</select>
    <select className="inp !w-auto" aria-label="Payment" value={pay} onChange={e=>setPay(e.target.value)}><option value="all">Paid and unpaid</option><option>Paid</option><option>Unpaid</option></select>
    <button className="btn btn-o" onClick={exportCsv} disabled={!rows.length}>Download CSV</button></div>
    <div className="grid grid-cols-3 gap-3 mb-4">{[['Orders',rows.length],['Collected',inr(paid)],['Unpaid',inr(unpaid)]].map(([l,v])=><div key={l} className="border p-3"><p className="text-sm">{l}</p><p className="font-serif text-2xl text-bean">{v}</p></div>)}</div>
    <State loading={loading} error={error} empty={!loading&&!error&&!rows.length} text="No orders match these filters."/>
    <div className="space-y-2">{rows.map(o=><div key={o.id} className={`border p-3 text-sm flex flex-wrap justify-between gap-2 ${tone(o.status)}`}><div><p>{o.tableNumber&&<b className="bg-bean text-white px-2 py-0.5 mr-2">Table {o.tableNumber}</b>}<b>{o.customerName}</b> · {o.phone}</p><p>{o.items?.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p><p className="opacity-70">{when(o)} · {o.orderId}</p></div>
      <div className="text-right"><p className="font-semibold">{inr(o.total)}</p><Pill s={o.status}/><p>{o.paymentStatus==='Paid'?`Paid by ${o.paidWith}`:'Unpaid'}</p></div></div>)}</div></div>
}
function QRAdmin(){
  const [n,setN]=useState(10),[qrs,setQrs]=useState([])
  useEffect(()=>{Promise.all(Array.from({length:n},(_,i)=>QRCode.toDataURL(`${location.origin}/table/${i+1}?utm_source=qr&utm_medium=table&utm_campaign=table-${i+1}`,{width:220,margin:1}))).then(setQrs)},[n])
  return <div><div className="flex items-center gap-3 mb-4 print:hidden"><label className="text-sm">Number of tables <input type="number" min="1" max="60" className="inp !w-20 ml-2" value={n} onChange={e=>setN(Math.min(60,Math.max(1,Number(e.target.value)||1)))}/></label><button className="btn" onClick={()=>window.print()}>Print QR codes</button></div>
    <p className="text-sm mb-4 print:hidden">Each code opens the ordering page for that table on this site's address.</p>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{qrs.map((q,i)=><div key={i} className="border p-3 text-center break-inside-avoid"><img src={q} alt={`QR code for table ${i+1}`} className="mx-auto"/><p className="font-serif text-xl text-bean mt-1">Table {i+1}</p><p className="text-xs">Scan to order</p></div>)}</div></div>
}
// Highlighted pop-up (with a short chime) whenever a new order arrives while the admin page is open.
function NewOrderAlerts({onView}){
  const {data,loading}=useCollection('orders',undefined,1),seen=useRef(null),[alerts,setAlerts]=useState([])
  useEffect(()=>{
    if(loading)return
    if(seen.current===null){seen.current=new Set(data.map(o=>o.id));return}
    const fresh=data.filter(o=>!seen.current.has(o.id))
    if(!fresh.length)return
    fresh.forEach(o=>seen.current.add(o.id))
    setAlerts(a=>[...fresh,...a].slice(0,4))
    try{const c=new (window.AudioContext||window.webkitAudioContext)(),t=c.currentTime;[880,1175].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f;o.connect(g);g.connect(c.destination);g.gain.setValueAtTime(.2,t+i*.18);g.gain.exponentialRampToValueAtTime(.001,t+i*.18+.3);o.start(t+i*.18);o.stop(t+i*.18+.3)})}catch{}
  },[data,loading])
  useEffect(()=>{const t=document.title;if(alerts.length)document.title=`(${alerts.length}) New order!`;return()=>{document.title=t}},[alerts.length])
  const close=id=>setAlerts(a=>a.filter(x=>x.id!==id))
  if(!alerts.length)return null
  return <div className="fixed top-4 right-4 z-[90] w-[min(24rem,calc(100vw-2rem))] space-y-3" role="alert" aria-live="assertive">{alerts.map(o=><div key={o.id} className="alert-pulse bg-card border-2 border-amber-500 shadow-2xl">
    <div className="bg-amber-500 text-white px-4 py-2 flex items-center gap-2 font-semibold"><Bell size={18}/>NEW ORDER{o.tableNumber&&` · TABLE ${o.tableNumber}`}</div>
    <div className="p-4 space-y-1 text-sm"><p className="text-base font-semibold">{o.customerName} · {o.phone}</p><p>{o.items?.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p><p className="font-serif text-2xl text-bean">{inr(o.total)}</p>
      <div className="flex gap-2 pt-2"><button className="btn !py-2" onClick={()=>{onView();close(o.id)}}>View order</button><button className="btn btn-o !py-2" onClick={()=>close(o.id)}>Dismiss</button></div></div></div>)}</div>
}
const tabs={Overview:<Overview/>,Menu:<MenuAdmin/>,'Table QR':<QRAdmin/>,
 Orders:<Status col="orders" statuses={ORDER_STATUSES} render={o=><><p>{o.tableNumber&&<b className="bg-bean text-white px-2 py-0.5 mr-2">Table {o.tableNumber}</b>}<b>{o.orderId}</b> · {o.orderType} · {inr(o.total)}</p><p>{[o.customerName,o.phone,o.email].filter(Boolean).join(', ')}</p><p>{o.items?.map(i=>`${i.qty}× ${i.name}`).join(', ')}</p>{o.utm?.source&&<p>Source: {o.utm.source}{o.utm.campaign?` / ${o.utm.campaign}`:''}</p>}<p>{o.paymentStatus==='Paid'?`Paid by ${o.paidWith}`:'Payment pending'}</p>{o.specialInstructions&&<p>Note: {o.specialInstructions}</p>}</>}/>,
 Payments:<Payments/>,
 History:<History/>,
 Reservations:<Status col="reservations" statuses={RES_STATUSES} render={r=><><p><b>{r.reservationId}</b> · {r.date} {r.time} · {r.guests} guests</p><p>{r.customerName}, {r.phone}, {r.email}</p>{r.specialRequests&&<p>Note: {r.specialRequests}</p>}</>}/>,
 Gallery:<GalleryAdmin/>,
 Inquiries:<Status col="inquiries" statuses={['New','Resolved']} render={i=><><p><b>{i.subject||'No subject'}</b> from {i.name} ({i.email} {i.phone})</p><p>{i.message}</p></>}/>}
export default function Admin(){
  const {isAdmin,authReady}=useApp(),[tab,setTab]=useState('Overview')
  if(!authReady)return <p className="p-20 text-center">Loading…</p>
  if(!isAdmin)return <Login/>
  return <div className="max-w-6xl mx-auto px-5 py-8"><NewOrderAlerts onView={()=>setTab('Orders')}/><div className="flex justify-between items-center mb-6"><div><h1 className="text-3xl">Brew &amp; Bean admin</h1><p className="text-xs mt-1">{db.configured?`Connected to ${db.projectId} · signed in as ${db.who()}`:'Demo mode (Firebase keys not found)'}</p></div><div className="flex gap-4 text-sm"><Link to="/" className="underline">View site</Link><button className="underline" onClick={db.logout}>Sign out</button></div></div>
    <nav className="flex gap-2 overflow-x-auto mb-6" aria-label="Admin sections">{Object.keys(tabs).map(t=><button key={t} onClick={()=>setTab(t)} className={`px-4 py-2 text-sm border ${tab===t?'bg-bean text-white border-bean':'border-bean/25'}`}>{t}</button>)}</nav>{tabs[tab]}</div>
}
