import {useCallback,useEffect,useState} from 'react'
import {list,subscribe} from '../services/db'
// poll=truthy makes the list live (Firestore snapshots, or 3s refresh in demo mode).
export default function useCollection(name,order,poll=0){
  const [data,setData]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState('')
  const load=useCallback(async()=>{try{setData(await list(name,order));setError('')}catch{setError('Could not load data. Please refresh the page.')}setLoading(false)},[name,order])
  useEffect(()=>{if(!poll){load();return}
    return subscribe(name,order,r=>{setData(r);setError('');setLoading(false)},()=>{setError('Could not load data. Please refresh the page.');setLoading(false)})},[load,poll,name,order])
  return {data,loading,error,reload:load}
}
