// A reading of one exported target, never another model or a fitted value.
export function exactTargetComparison(point,maximum,luminance){
 if(!point)return null;
 return ['computed','learned','reference'].map(kind=>{
  const account=point[kind],available=account?.available!==false&&Number.isFinite(account?.value),value=available?account.value:null;
  return{kind,value,state:!available?'unavailable':value===0?'present-zero':'present-positive',fraction:!available||value===0?0:luminance(Math.abs(value),maximum)};
 });
}
