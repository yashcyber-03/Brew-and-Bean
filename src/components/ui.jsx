import {Leaf} from 'lucide-react'
export const Field=({label,error,children})=><label className="block text-sm"><span className="block mb-1 font-medium">{label}</span>{children}{error&&<span className="text-red-700 text-xs">{error}</span>}</label>
export const State=({loading,error,empty,text='Nothing here yet.'})=>loading?<div className="py-16 flex justify-center" role="status" aria-label="Loading"><div className="h-8 w-8 rounded-full border-2 border-bean/20 border-t-bean animate-spin"/></div>:error?<p className="py-16 text-center text-red-700">{error}</p>:empty?<p className="py-16 text-center">{text}</p>:null
export const Veg=()=><span title="Vegetarian" className="inline-flex items-center gap-1 text-xs text-sage"><Leaf size={13}/>Veg</span>
export const Head=({title,sub})=><div className="max-w-6xl mx-auto px-5 pt-14 pb-8"><h1 className="text-4xl md:text-5xl">{title}</h1>{sub&&<p className="mt-3 max-w-xl">{sub}</p>}</div>
// Inline error shown above a form's submit button (f comes from useForm in pages/Pages.jsx).
export const Notice=({f})=>f.fail?<p role="alert" className="text-sm text-red-700">{f.fail}</p>:null
// Success panel that replaces a form after it is sent.
export const Done=({f,title})=><div className="max-w-xl mx-auto px-5" role="status"><div className="border border-sage p-6"><p className="font-serif text-2xl text-bean">{title}</p><p className="mt-2">{f.done}</p><button className="btn btn-o mt-4" onClick={f.again}>Send another</button></div></div>
export const Logo=({h='h-7'})=><span className="inline-flex items-center gap-2"><img src="/favicon.svg" alt="" className={`${h} w-auto`}/><span className="font-serif text-xl sm:text-2xl text-bean whitespace-nowrap">Brew &amp; Bean</span></span>
