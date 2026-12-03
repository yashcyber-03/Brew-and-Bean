export const inr = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n||0)
export const CATEGORIES = ['Coffee','Tea','Cold Beverages','Breakfast','Sandwiches','Burgers','Pizza','Desserts','Snacks']
export const GALLERY_CATEGORIES = ['Café Interior','Coffee','Food','Desserts','Events']
export const ORDER_STATUSES = ['Pending','Confirmed','Preparing','Ready','Completed','Cancelled']
export const RES_STATUSES = ['Pending','Confirmed','Rejected','Cancelled']
const rawTax = parseFloat(String(import.meta.env.VITE_TAX_RATE ?? '').replace('%',''))
// Accepts 0.05 or 5 (meaning 5%); anything invalid falls back to 5%.
export const TAX_RATE = Number.isFinite(rawTax) && rawTax >= 0 ? (rawTax > 1 ? rawTax / 100 : rawTax) : 0.05
export const newId = p => `${p}-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2,5).toUpperCase()}`
export const today = () => new Date().toISOString().slice(0,10)
const u = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`
export const SAMPLE_MENU = [
 ['Flat White','Double ristretto with silky steamed milk.',190,'Coffee',true,'photo-1577968897966-3d4325b36b61',true],
 ['Cold Brew','Steeped 18 hours, served over ice.',220,'Coffee',true,'photo-1517701604599-bb29b565090c',false],
 ['Masala Chai','Assam leaf simmered with fresh spices.',120,'Tea',true,'photo-1561336313-0bd5e0b27ec8',false],
 ['Peach Iced Tea','Black tea, peach, lemon.',170,'Cold Beverages',true,'photo-1556679343-c7306c1976bc',false],
 ['Avocado Toast','Sourdough, smashed avocado, chilli flakes.',290,'Breakfast',true,'photo-1541519227354-08fa5d50c44d',true],
 ['Grilled Veg Sandwich','Pesto, roasted peppers, cheddar.',240,'Sandwiches',true,'photo-1528735602780-2552fd46c7af',false],
 ['House Burger','Smashed patty, caramelised onion, house sauce.',340,'Burgers',false,'photo-1568901346375-23c9450c58cd',false],
 ['Margherita Pizza','Wood-fired, basil, buffalo mozzarella.',420,'Pizza',true,'photo-1574071318508-1cdbab80d002',true],
 ['Tiramisu','Espresso-soaked ladyfingers, mascarpone.',260,'Desserts',true,'photo-1571877227200-a0d98ea607e9',true],
 ['Peri Peri Fries','Crisp fries with peri peri dust.',170,'Snacks',true,'photo-1573080496219-bb080dd4f877',false]
].map(([name,description,price,category,isVegetarian,img,isFeatured])=>({name,description,price,category,isVegetarian,isAvailable:true,isFeatured,imageUrl:u(img)}))
export const SAMPLE_GALLERY = [['Café Interior','photo-1554118811-1e0d58224f24'],['Coffee','photo-1495474472287-4d71bcdd2085'],['Food','photo-1504754524776-8f4f37790ca0'],['Desserts','photo-1551024601-bec78aea704b'],['Events','photo-1511795409834-ef04bbd61622'],['Coffee','photo-1447933601403-0c6688de566e']].map(([category,id],i)=>({title:`${category} ${i+1}`,category,imageUrl:u(id)}))
