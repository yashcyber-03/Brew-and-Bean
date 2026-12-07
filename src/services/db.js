// Data layer. With Firebase keys in .env it uses Firestore (shared across devices).
// Without keys it falls back to this browser's localStorage (demo mode, one device only).
import {initializeApp} from 'firebase/app'
import {initializeFirestore,collection,doc,getDocs,getDoc,setDoc,addDoc,updateDoc,deleteDoc,query,orderBy,onSnapshot,writeBatch} from 'firebase/firestore'
import {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged} from 'firebase/auth'
import {SAMPLE_MENU,SAMPLE_GALLERY,newId} from '../utils/format'
import {getUtm} from '../utils/utm'
const e=import.meta.env
export const configured=Boolean(e.VITE_FIREBASE_API_KEY&&e.VITE_FIREBASE_PROJECT_ID)
const ADMIN_EMAIL=(e.VITE_ADMIN_EMAIL||'').toLowerCase()
const PASS=e.VITE_ADMIN_PASSWORD||'admin123'
export const projectId=e.VITE_FIREBASE_PROJECT_ID||''
export const who=()=>auth?.currentUser?.email||''
const withTimeout=(p,ms=15000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('Timed out: the write did not reach Firebase (check rules and project)')),ms))])
const withUtm=o=>{const u=getUtm();return u?{...o,utm:u}:o}
const now=()=>new Date().toISOString()
const uid=()=>Math.random().toString(36).slice(2,10)
let fs,auth
if(configured){const app=initializeApp({apiKey:e.VITE_FIREBASE_API_KEY,authDomain:e.VITE_FIREBASE_AUTH_DOMAIN,projectId:e.VITE_FIREBASE_PROJECT_ID,storageBucket:e.VITE_FIREBASE_STORAGE_BUCKET,messagingSenderId:e.VITE_FIREBASE_MESSAGING_SENDER_ID,appId:e.VITE_FIREBASE_APP_ID});fs=initializeFirestore(app,{experimentalAutoDetectLongPolling:true});auth=getAuth(app)}

const rows=s=>s.docs.map(d=>({...d.data(),id:d.id}))
const qy=(n,o)=>query(collection(fs,n),orderBy(o,o==='createdAt'?'desc':'asc'))
const remote={
  list:async(n,o='createdAt')=>rows(await getDocs(qy(n,o))),
  subscribe:(n,o='createdAt',cb,err)=>onSnapshot(qy(n,o),s=>cb(rows(s)),err),
  get:async(n,id)=>{const d=await getDoc(doc(fs,n,id));return d.exists()?{...d.data(),id:d.id}:null},
  create:async(n,data)=>withTimeout(addDoc(collection(fs,n),{...data,createdAt:now()})),
  put:(n,id,data)=>setDoc(doc(fs,n,id),data),
  patch:(n,id,data)=>updateDoc(doc(fs,n,id),{...data,updatedAt:now()}),
  remove:(n,id)=>deleteDoc(doc(fs,n,id)),
  seed:async(n,items)=>{const b=writeBatch(fs);items.forEach(i=>b.set(doc(collection(fs,n)),{...i,createdAt:now()}));return withTimeout(b.commit())},
  login:async(em,p)=>{const c=await signInWithEmailAndPassword(auth,em,p);if(c.user.email.toLowerCase()!==ADMIN_EMAIL){await signOut(auth);throw new Error('not admin')}},
  logout:async()=>{await signOut(auth);location.reload()},
  role:()=>new Promise(r=>{const off=onAuthStateChanged(auth,u=>{off();r(u&&u.email?.toLowerCase()===ADMIN_EMAIL?'admin':null)})})
}
const key=n=>`bb:${n}`
const read=n=>{try{return JSON.parse(localStorage.getItem(key(n)))}catch{return null}}
const write=(n,v)=>localStorage.setItem(key(n),JSON.stringify(v))
const sortRows=(d,o)=>[...d].sort((a,b)=>String(a[o]??'').localeCompare(String(b[o]??''))*(o==='createdAt'?-1:1))
const local={
  seed:async(n,items)=>write(n,[...(read(n)||[]),...items.map(i=>({...i,id:uid(),createdAt:now()}))]),
  list:async(n,o='createdAt')=>{let d=read(n);if(d===null){write(n,[]);if(n==='menuItems')await local.seed(n,SAMPLE_MENU);if(n==='gallery')await local.seed(n,SAMPLE_GALLERY);d=read(n)}return sortRows(d,o)},
  subscribe:(n,o,cb)=>{const f=()=>local.list(n,o).then(cb);f();const t=setInterval(f,3000);return()=>clearInterval(t)},
  get:async(n,id)=>(read(n)||[]).find(r=>r.id===id)||null,
  create:async(n,data)=>{const r={...data,id:uid(),createdAt:now()};write(n,[...(read(n)||[]),r]);return r},
  put:async(n,id,data)=>write(n,[...(read(n)||[]),{...data,id}]),
  patch:async(n,id,data)=>write(n,(read(n)||[]).map(r=>r.id===id?{...r,...data,updatedAt:now()}:r)),
  remove:async(n,id)=>write(n,(read(n)||[]).filter(r=>r.id!==id)),
  login:async(_e,p)=>{if(p!==PASS)throw new Error('bad');sessionStorage.setItem('bb:admin','1')},
  logout:async()=>{sessionStorage.removeItem('bb:admin');location.reload()},
  role:async()=>sessionStorage.getItem('bb:admin')?'admin':null
}
const B=configured?remote:local
export const list=(...a)=>B.list(...a), subscribe=(...a)=>B.subscribe(...a), create=(...a)=>B.create(...a), patch=(...a)=>B.patch(...a), remove=(...a)=>B.remove(...a), seed=(...a)=>B.seed(...a)
export const getOrder=id=>B.get('orders',id), login=(...a)=>B.login(...a), logout=()=>B.logout(), getRole=()=>B.role()
export const placeOrder=async o=>{const orderId=newId('BB');await B.put('orders',orderId,withUtm({...o,orderId,status:'Pending',createdAt:now()}));return orderId}
export const placeReservation=async r=>{const reservationId=newId('RS');await B.put('reservations',reservationId,withUtm({...r,reservationId,status:'Pending',createdAt:now()}));return reservationId}
export const sendInquiry=i=>create('inquiries',withUtm({...i,status:'New'}))
// Resized image stored as a small data URL inside the document (no Firebase Storage needed).
export const uploadImage=(_f,file)=>new Promise((res,rej)=>{const img=new Image(),url=URL.createObjectURL(file)
  img.onload=()=>{const s=Math.min(1,640/img.width),c=document.createElement('canvas');c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.6))}
  img.onerror=rej;img.src=url})
