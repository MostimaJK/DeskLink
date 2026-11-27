import {useEffect,useState} from 'react';
import React from 'react';
import {motion,MotionConfig} from 'motion/react';
import { PanelsTopLeft, PanelLeftClose, PanelLeftOpen, Radar, Cable, Download, Monitor } from 'lucide-react';

export function Sidebar({page,select,collapsed,toggle,state}){
  const Toggle=collapsed?PanelLeftOpen:PanelLeftClose;
  return <aside><div className="brand"><div className="app-icon"><PanelsTopLeft/></div>{!collapsed && <b>DeskLink</b>}</div>
    <MotionConfig reducedMotion="user"><nav aria-label="主导航">{[[0,Radar,'附近设备'],[1,Cable,'手动连接'],[2,Download,'软件更新']].map(([value,Icon,label])=>
      <button key={value} title={label} aria-label={label} aria-current={page===value?'page':undefined} onClick={()=>select(value)}>
        {page===value && <motion.span className="selection" layoutId="navigation" transition={{type:'spring',stiffness:540,damping:43,mass:1}}/>}
        <Icon size={19}/>{!collapsed && <span>{label}</span>}
      </button>)}</nav></MotionConfig>
    <footer><div className="machine" title={state.name}><Monitor size={19}/>{!collapsed && <div><small>此电脑</small><b>{state.name || '读取中'}</b></div>}</div>
    {!collapsed && <span>{state.hostId || state.engineError || '正在检查引擎'}</span>}
    <button onClick={toggle} aria-expanded={!collapsed} title={collapsed?'展开侧栏':'收起侧栏'}><Toggle size={18}/></button></footer></aside>;
}
export function Updates(){
  const [s,set]=useState({});
  useEffect(()=>{let live=true;const read=async()=>{const v=await window.desk.updateState();if(live)set(v);};read();const t=setInterval(read,350);return()=>{live=false;clearInterval(t);};},[]);
  return <form onSubmit={e=>e.preventDefault()}><div className="app-icon"><Download/></div><h2>DeskLink {s.version}</h2><p role="status">{s.message}</p>
    <button className="primary" type="button" disabled={!s.phase || ['checking','downloading'].includes(s.phase)} onClick={()=>window.desk.update()}>{s.phase==='ready'?'重启并安装':s.phase==='available'?'下载更新':'检查更新'}</button></form>;
}
