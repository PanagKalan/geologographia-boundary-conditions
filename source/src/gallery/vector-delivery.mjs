// Preparation is asynchronous; saving happens on a fresh visitor gesture.
// A prepared drawing must never survive a change to the exported composition.
export class VectorDelivery{
 constructor({make,save,change}){Object.assign(this,{make,save,change});this.key=null;this.epoch=0;this.artifact=null;this.busy=false;}
 update(key){if(key===this.key)return;this.key=key;this.epoch++;this.artifact=null;this.busy=false;this.change('idle');}
 async click(){
  if(this.artifact){this.save(this.artifact.name,this.artifact.data??this.artifact.text,this.artifact.type||'image/svg+xml');this.change('requested');return;}
  if(this.busy)return;
  const epoch=this.epoch;this.busy=true;this.change('preparing');
  try{const artifact=await this.make();if(epoch!==this.epoch)return;this.artifact=artifact;this.busy=false;this.change('ready');}
  catch(error){if(epoch!==this.epoch)return;this.busy=false;this.change('failed',error);}
 }
}
