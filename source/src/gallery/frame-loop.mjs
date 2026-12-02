// Each visual layer has its own failure boundary. Schedule the next frame first.
export class FrameLoop{
 constructor({ready=()=>true,tasks,request=fn=>requestAnimationFrame(fn),cancel=id=>cancelAnimationFrame(id)}){
  Object.assign(this,{ready,tasks,request,cancel});this.running=false;this.stats={callbacks:0,active_frames:0,last_time:null,layers:{}};this.tick=this.tick.bind(this);
 }
 start(){if(this.running)return;this.running=true;this.handle=this.request(this.tick);}
 stop(){this.running=false;this.cancel(this.handle);}
 tick(now){
  if(!this.running)return;this.handle=this.request(this.tick);this.stats.callbacks++;this.stats.last_time=now;if(!this.ready())return;this.stats.active_frames++;
  for(const [name,render]of Object.entries(this.tasks)){
   const layer=this.stats.layers[name]??={completed:0,failures:0,last_error:null};
   try{render(now);layer.completed++;}catch(error){layer.failures++;layer.last_error={message:String(error?.message||error),stack:String(error?.stack||'').slice(0,1600),time:now};}
  }
 }
 snapshot(){return JSON.parse(JSON.stringify(this.stats));}
}
