const dgram = require('node:dgram');
const os = require('node:os');
const crypto = require('node:crypto');
const PORT = 45689;
function discovery(identity) {
  const socket = dgram.createSocket({type:'udp4', reuseAddr:true});
  const instance = crypto.randomUUID();
  const peers = new Map();
  let issue = '', timer;
  function announce() {
    const payload = Buffer.from(JSON.stringify({protocol:'DeskLink/1', instance, name:os.hostname(), id:identity()}));
    const destinations = new Set();
    for (const nic of Object.values(os.networkInterfaces()).flat()) {
      if (nic.family !== 'IPv4' || nic.internal) continue;
      const mask = nic.netmask.split('.');
      destinations.add(nic.address.split('.').map((v,i) => Number(v) | (255 ^ Number(mask[i]))).join('.'));
    }
    for (const ip of destinations) socket.send(payload, PORT, ip, () => {});
  }
  socket.on('message', (bytes, remote) => {
    if (bytes.length > 1024) return;
    try {
      const p = JSON.parse(bytes);
      if (p.protocol !== 'DeskLink/1' || p.instance === instance || typeof p.instance !== 'string' || typeof p.name !== 'string') return;
      peers.set(p.instance, {name:p.name.slice(0,64), id:/^\d{9}$/.test(p.id) ? p.id : '', ip:remote.address, seen:Date.now()});
    } catch {}
  });
  socket.on('error', e => { issue = e.message; });
  socket.bind(PORT, () => {socket.setBroadcast(true); announce(); timer = setInterval(announce, 3000);});
  return { state() {
    for (const [key,p] of peers) if (Date.now()-p.seen > 12000) peers.delete(key);
    return {peers:[...peers.values()], issue};
  }, close(){clearInterval(timer);socket.close();} };
}
module.exports = {discovery};
