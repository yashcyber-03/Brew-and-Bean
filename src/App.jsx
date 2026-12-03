import {Routes,Route} from 'react-router-dom'
import SiteLayout from './layouts/SiteLayout'
import {Home,MenuPage,About,Gallery,Contact,Reserve,Checkout,Confirmation} from './pages/Pages'
import Admin from './admin/Admin'
import TableOrder from './pages/TableOrder'
export default function App(){
  return <Routes>
    <Route path="/admin/*" element={<Admin/>}/>
    <Route path="/table/:no" element={<TableOrder/>}/>
    <Route element={<SiteLayout/>}>
      <Route path="/" element={<Home/>}/><Route path="/menu" element={<MenuPage/>}/><Route path="/about" element={<About/>}/>
      <Route path="/gallery" element={<Gallery/>}/><Route path="/contact" element={<Contact/>}/><Route path="/reserve" element={<Reserve/>}/>
      <Route path="/checkout" element={<Checkout/>}/><Route path="/confirmation/:id" element={<Confirmation/>}/>
      <Route path="*" element={<p className="p-24 text-center">Page not found.</p>}/>
    </Route></Routes>
}
