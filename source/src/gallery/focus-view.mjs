// Reuse the live image, rather than creating a second scene or scientific state.
export class FocusView{
 constructor({beforeLayout=()=>{},afterLayout=()=>{}}={}){
  this.dialog=document.getElementById('focus-dialog');this.beforeLayout=beforeLayout;this.afterLayout=afterLayout;this.active=false;
  document.getElementById('focus-return').addEventListener('click',()=>this.close());
  this.dialog.addEventListener('cancel',e=>{e.preventDefault();this.close();});
 }
 open(route,opener){
  if(this.active||window.innerWidth>=1000)return;
  this.route=route;this.opener=opener;this.active=true;this.beforeLayout(true);
  this.homes=['visual-field','image-register','mobile-image-tools','camera-tools','mobile-model-controls'].map(id=>{const node=document.getElementById(id);return{node,parent:node.parentElement,index:[...node.parentElement.children].indexOf(node)};});
  const viewport=document.getElementById('focus-viewport'),tools=document.getElementById('focus-tools');
  for(const h of this.homes)(['mobile-image-tools','camera-tools','mobile-model-controls'].includes(h.node.id)?tools:viewport).append(h.node);
  document.getElementById('focus-title').textContent=({atlas:'The atlas',passage:'Storage beneath the sea',layers:'The interpreted ground',model:'Model and ML'})[route];
  document.getElementById('focus-open').hidden=true;this.dialog.showModal();this.afterLayout(true);document.getElementById('focus-return').focus();
 }
 close(){
  if(!this.active)return;this.beforeLayout(false);
  // Restore siblings by their original position, including the mobile toolbar.
  for(const parent of new Set(this.homes.map(h=>h.parent)))for(const h of this.homes.filter(h=>h.parent===parent).sort((a,b)=>a.index-b.index))parent.insertBefore(h.node,parent.children[h.index]||null);
  this.dialog.close();this.active=false;document.getElementById('focus-open').hidden=window.innerWidth>=1000;this.afterLayout(false);this.opener?.focus({preventScroll:true});
 }
 sync(route,width){if(this.active&&(route!==this.route||width>=1000))this.close();}
}
