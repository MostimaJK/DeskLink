import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Sidebar,Updates} from './chrome.jsx';
import {Laptop,Monitor,Radio} from 'lucide-react';
function App(){
  const [page,setPage]=useState(0);
  const [collapsed,setCollapsed]=useState(localStorage.getItem('compact')==='1');
  function toggle(){localStorage.setItem('compact',collapsed?'0':'1');setCollapsed(!collapsed);}
  const manual=page===1;
  const [state,setState]=useState({peers:[]});
  const [id,setId]=useState(''),[code,setCode]=useState('');
  const [feedback,setFeedback]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{
    let active=true;
    async function poll(){const s=await window.desk.snapshot();if(active)setState(s);}
    poll();const timer=setInterval(poll,1500);
    return ()=>{active=false;clearInterval(timer);};
  },[]);
  function open(peer){
    setId(peer?.id || '');setCode('');setFeedback('');setPage(1);
  }
  async function connect(e){
    e.preventDefault();setBusy(true);
    try {setFeedback(await window.desk.connect(id,code));setCode('');}
    catch {setFeedback('连接请求失败');}
    finally {setBusy(false);}
  }
  return <main className={collapsed?'compact':''}><Sidebar {...{state,collapsed,toggle,page}} select={v=>{if(v===1&&!busy)open();else setPage(v);}}/>
  <section key={page}><header><h1>{['附近设备','连接远程桌面','软件更新'][page]}</h1>
    {page===0 && <span className="count">{state.peers.length} 台设备</span>}</header>
  {page===2?<Updates/>:manual?<form onSubmit={connect}><label>远程设备 ID<input required pattern="[0-9]{9}" maxLength={9} value={id} onChange={e=>setId(e.target.value)} placeholder="9 位数字"/></label>
    <label>访问码<input required type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)}/></label>
    <button className="primary" disabled={busy}>{busy?'正在请求连接…':'打开远程桌面'}</button><p role="status">{feedback}</p></form>:
    <>{state.issue?<p role="alert">{state.issue}</p>:null}
    {state.peers.length?state.peers.map(p=><button className="peer" disabled={!p.id || busy} key={p.ip+'-'+p.name} onClick={()=>open(p)}><b>{p.name}</b><span>{p.ip} · {p.id?'连接':'等待远控引擎'}</span></button>):
    <article><div className="network-art" aria-hidden="true"><div className="orbit"/><Laptop className="laptop"/><Monitor className="screen"/><Radio className="radio"/></div><h2>等待附近的电脑</h2><p>在另一台电脑上打开 DeskLink，设备会自动出现在这里。</p><button onClick={()=>open()} disabled={busy}>用设备 ID 连接</button></article>}</>}
  </section></main>;
}
createRoot(document.getElementById('root')).render(<App/>);
