import {createContext,useContext,useEffect,useState,useCallback} from 'react'
import {getRole} from '../services/db'
const Ctx=createContext()
export const useApp=()=>useContext(Ctx)
export function AppProvider({children}){
  const [cart,setCart]=useState([]),[toasts,setToasts]=useState([]),[user,setUser]=useState(null),[isAdmin,setAdmin]=useState(false),[authReady,setReady]=useState(true)
  const toast=useCallback((msg,type='ok')=>{const id=Math.random();setToasts(t=>[...t,{id,msg,type}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3500)},[])
  useEffect(()=>{getRole().then(r=>setAdmin(r==='admin'))},[])
  const add=i=>{setCart(c=>c.some(x=>x.id===i.id)?c.map(x=>x.id===i.id?{...x,qty:x.qty+1}:x):[...c,{id:i.id,name:i.name,price:i.price,qty:1}]);toast(`${i.name} added to cart`)}
  const setQty=(id,d)=>setCart(c=>c.map(x=>x.id===id?{...x,qty:x.qty+d}:x).filter(x=>x.qty>0))
  return <Ctx.Provider value={{cart,add,setQty,clear:()=>setCart([]),toast,user,isAdmin,authReady,setAdmin}}>
    {children}
    <div className="fixed bottom-4 right-4 z-[60] space-y-2" role="status">{toasts.map(t=><div key={t.id} className={`px-4 py-3 text-sm text-white shadow ${t.type==='err'?'bg-red-700':'bg-bean'}`}>{t.msg}</div>)}</div>
  </Ctx.Provider>
}
