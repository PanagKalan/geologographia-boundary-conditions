// A mobile artwork occupies its own grid cell, rather than the space behind text.
export function frameViewport(stage,slot,view,width,mode){
 const useSlot=view==='sleipner'&&(width<=760||mode==='slice')&&slot;
 const b=useSlot?slot:stage;
 return{left:useSlot?Math.max(0,b.left-stage.left):0,top:useSlot?Math.max(0,b.top-stage.top):0,width:Math.max(1,b.width),height:Math.max(1,b.height)};
}
