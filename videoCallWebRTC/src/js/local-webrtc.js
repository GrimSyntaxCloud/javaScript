// Native WebRTC adapter for the original classroom UI. Signaling is local,
// same-origin only; no public SimpleWebRTC service or external STUN endpoints.
export default class LocalWebRTC {
  constructor({localVideoEl}) {
    this.events = new Map();
    this.peers = new Map();
    this.pending = null;
    this.stream = null;
    this.socket = new WebSocket(location.origin.replace(/^http/, 'ws') + '/signal');
    this.socket.addEventListener('message', e => this.receive(JSON.parse(e.data)).catch(console.error));
    this.socket.addEventListener('close', () => {
      for (const id of this.peers.keys()) this.removePeer(id);
      if(this.pending) { this.pending(Error('Signaling unavailable')); this.pending=null; }
    });
    this.ready = navigator.mediaDevices.getUserMedia({audio:true,video:true}).then(stream=>{
      this.stream=stream;
      const el=document.getElementById(localVideoEl);
      el.srcObject=stream;el.muted=true;el.autoplay=true;el.playsInline=true;
      return new Promise((resolve,reject)=>{
        if(this.socket.readyState===WebSocket.OPEN)return resolve();
        if(this.socket.readyState!==WebSocket.CONNECTING)return reject(Error('Signaling unavailable'));
        this.socket.addEventListener('open',resolve,{once:true});
        this.socket.addEventListener('error',reject,{once:true});
      });
    });
    this.ready.then(()=>this.emit('readyToCall')).catch(console.error);
    window.addEventListener('pagehide',()=>{this.socket.close();this.stream?.getTracks().forEach(t=>t.stop());});
  }
  on(name,fn){const list=this.events.get(name)||[];list.push(fn);this.events.set(name,list);}
  emit(name,...args){for(const f of this.events.get(name)||[])f(...args);}
  getDomId(peer){return peer.id;}
  send(message){if(this.socket.readyState===WebSocket.OPEN)this.socket.send(JSON.stringify(message));}
  createRoom(room,callback){this.enter(room,'create',callback);}
  joinRoom(room,callback=()=>{}){this.enter(room,'join',callback);}
  enter(room,action,callback){this.ready.then(()=>{
    if(this.pending) return callback(Error('A room request is pending'));
    this.pending=callback;this.send({type:action,room});
  }).catch(callback);}
  peer(id){
    if(this.peers.has(id))return this.peers.get(id);
    const pc=new RTCPeerConnection({iceServers:[]});
    const p={id,pc,candidates:[],video:null};
    this.peers.set(id,p);
    this.stream.getTracks().forEach(t=>pc.addTrack(t,this.stream));
    pc.onicecandidate=e=>{if(e.candidate)this.send({type:'ice',to:id,data:e.candidate.toJSON()});};
    pc.ontrack=e=>{
      if(p.video)return;
      const element=document.createElement('video');element.autoplay=true;element.playsInline=true;element.srcObject=e.streams[0]||new MediaStream([e.track]);p.video=element;this.emit('videoAdded',element,p);
    };
    return p;
  }
  removePeer(id){const p=this.peers.get(id);if(p){p.pc.close();this.peers.delete(id);this.emit('videoRemoved',p.video,p);}}
  async receive(message){
    if(message.type==='error'){this.pending?.(Error(message.message));this.pending=null;return;}
    if(message.type==='joined'){
      const callback=this.pending;this.pending=null;callback?.(null,message.room);
      for(const id of message.peers){
        const p=this.peer(id);await p.pc.setLocalDescription(await p.pc.createOffer());this.send({type:'offer',to:id,data:p.pc.localDescription.toJSON()});
      }
      return;
    }
    if(message.type==='left'){this.removePeer(message.from);return;}
    if(!['offer','answer','ice'].includes(message.type))return;
    const p=this.peer(message.from);
    if(message.type==='ice'){
      if(p.pc.remoteDescription) await p.pc.addIceCandidate(message.data);else p.candidates.push(message.data);
      return;
    }
    await p.pc.setRemoteDescription(message.data);
    for(const candidate of p.candidates.splice(0))await p.pc.addIceCandidate(candidate);
    if(message.type==='offer'){await p.pc.setLocalDescription(await p.pc.createAnswer());this.send({type:'answer',to:p.id,data:p.pc.localDescription.toJSON()});}
  }
}
