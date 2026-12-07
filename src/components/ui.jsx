import {useState} from 'react'
import {Leaf,CheckCircle} from 'lucide-react'
import {CAFE} from '../config'
export function Logo({h='h-10'}){const [bad,setBad]=useState(false);return bad?<span className="font-serif text-2xl text-bean">{CAFE.name}</span>:<img src={CAFE.logo} alt={CAFE.name} className={`${h} w-auto`} onError={()=>setBad(true)}/>}
export const Field=({label,error,children})=><label className="block text-sm"><span className="block mb-1 font-medium">{label}</span>{children}{error&&<span role="alert" className="text-red-700 text-xs">{error}</span>}</label>
export const State=({loading,error,empty,text='Nothing here yet.'})=>loading?<p role="status" className="py-16 flex justify-center items-center gap-2"><span className="spin inline-block w-5 h-5 border-2 border-bean border-t-transparent rounded-full"/>Loading…</p>:error?<p className="py-16 text-center text-red-700">{error}</p>:empty?<p className="py-16 text-center">{text}</p>:null
export const Veg=()=><span title="Vegetarian" className="inline-flex items-center gap-1 text-xs text-sage"><Leaf size={13}/>Veg</span>
export const Head=({title,sub})=><div className="max-w-6xl mx-auto px-5 pt-14 pb-8"><h1 className="text-4xl md:text-5xl">{title}</h1>{sub&&<p className="mt-3 max-w-xl">{sub}</p>}</div>
export const Notice=({f})=>!f.done&&(Object.keys(f.err).length>0||f.fail)?<p role="alert" className="sm:col-span-2 border border-red-700 text-red-700 text-sm p-3">{f.fail||'Please fix the highlighted fields.'}</p>:null
export const Done=({f,title})=><div role="status" className="max-w-xl mx-auto px-5 py-12 text-center"><CheckCircle className="mx-auto text-sage" size={44}/><h2 className="text-3xl mt-3">{title}</h2><p className="mt-2">{f.done}</p><button className="btn btn-o mt-6" onClick={f.again}>Send another</button></div>
