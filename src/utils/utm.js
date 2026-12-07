// Remembers which link brought a visitor (utm_* parameters) for this browser session.
// Skipped if the visitor declined in the cookie banner.
const KEYS=['utm_source','utm_medium','utm_campaign','utm_term','utm_content']
export function captureUtm(){
  try{
    if(localStorage.getItem('bb:cookies')==='declined')return
    const p=new URLSearchParams(location.search),found={}
    KEYS.forEach(k=>{if(p.get(k))found[k.slice(4)]=p.get(k).slice(0,80)})
    if(Object.keys(found).length)sessionStorage.setItem('bb:utm',JSON.stringify({...found,landing:location.pathname}))
  }catch{}
}
export const getUtm=()=>{try{return JSON.parse(sessionStorage.getItem('bb:utm'))||undefined}catch{return undefined}}
