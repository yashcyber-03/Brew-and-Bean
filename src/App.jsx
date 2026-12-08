import {useEffect} from 'react'
import {Routes,Route} from 'react-router-dom'
import {captureUtm} from './utils/utm'
import SiteLayout from './layouts/SiteLayout'
import {MenuPage,About,Gallery,Contact,Reserve,Checkout,Confirmation} from './pages/Pages'
import Home from './pages/Home'
import Admin from './admin/Admin'
import TableOrder from './pages/TableOrder'
import NotFound from './pages/NotFound'
import Splash from './components/Splash'
export default function App(){
  useEffect(()=>{captureUtm()},[])
  return <><Splash/><Routes>
    <Route path="/admin/*" element={<Admin/>}/>
    <Route path="/table/:no" element={<TableOrder/>}/>
    <Route element={<SiteLayout/>}>
      <Route path="/" element={<Home/>}/><Route path="/menu" element={<MenuPage/>}/><Route path="/about" element={<About/>}/>
      <Route path="/gallery" element={<Gallery/>}/><Route path="/contact" element={<Contact/>}/><Route path="/reserve" element={<Reserve/>}/>
      <Route path="/checkout" element={<Checkout/>}/><Route path="/confirmation/:id" element={<Confirmation/>}/>
      <Route path="*" element={<NotFound/>}/>
    </Route></Routes></>
}
