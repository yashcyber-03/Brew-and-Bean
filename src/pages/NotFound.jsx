import {Link} from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta'
export default function NotFound(){
  usePageMeta('Page not found','The page you are looking for does not exist.')
  return <div className="max-w-xl mx-auto px-5 py-28 text-center"><p className="font-serif text-7xl text-bean">404</p><h1 className="text-3xl mt-2">This page isn't on the menu</h1><p className="mt-3">The link may be old or mistyped.</p>
    <div className="mt-8 flex gap-3 justify-center"><Link to="/" className="btn">Back to home</Link><Link to="/menu" className="btn btn-o">See the menu</Link></div></div>
}
