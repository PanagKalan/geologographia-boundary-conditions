// One paper stays visible while its instruments move into a reversible drawer.
// Earlier drawing interfaces keep their original document homes.
export class ComposerStudio{
 constructor(){
  this.$=id=>document.getElementById(id);this.drawer=this.$('map-arrangement-drawer');
  this.homes=['map-navigation','map-composition-rail','map-sidebar','map-inspect-open'].map(id=>{const node=this.$(id);return{node,parent:node.parentElement,index:[...node.parentElement.children].indexOf(node)};});
  this.$('map-arrangement-done').addEventListener('click',()=>{this.close?.();this.$('map-edit-toggle').focus({preventScroll:true});});
 }
 sync(active,editing,close){
  this.close=close;this.drawer.hidden=!active||!editing;this.$('map-edit-toggle').setAttribute('aria-expanded',String(active&&editing));this.$('map-edit-toggle').setAttribute('aria-controls','map-arrangement-drawer');
  if(active){for(const h of this.homes){const destination=h.node.id==='map-composition-rail'?this.$('map-composition-settings'):this.drawer;if(h.node.parentElement!==destination)destination.append(h.node);}}
  else for(const h of this.homes)if(h.node.parentElement!==h.parent)h.parent.insertBefore(h.node,h.parent.children[h.index]||null);
 }
}
