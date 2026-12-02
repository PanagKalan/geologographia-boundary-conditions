// A responsive screen reading of the frozen model export.
// The printable sheet has its own layout. Values, IDs, the common bounds,
// vertical exaggeration and fixed brightness scales come from the same core.
export function paintModelReading(c,{D,S,sample,kind,kept=null},{width,height},{zoom=1,panX=0,panY=0,plan=false,yaw=-.55,pitch=.42,pointPolicy='nonzero',floor=.19}={}){
 if(!['computed','learned','error'].includes(kind))throw Error('UNKNOWN_MODEL_READING');
 if(![width,height,zoom,panX,panY,yaw,pitch].every(Number.isFinite)||width<=0||height<=0||zoom<1||zoom>4||pitch< -1.4||pitch>1.4)throw Error('INVALID_READING_VIEWPORT');
 if(!['value','nonzero'].includes(pointPolicy))throw Error('UNKNOWN_POINT_READING_POLICY');
 if(!Number.isFinite(floor)||floor<0||floor>1)throw Error('INVALID_READING_CONTRAST');
 c.save();c.fillStyle='#e9e6dc';c.fillRect(0,0,width,height);
 c.font='11px Manrope, Arial, sans-serif';c.fillStyle='#49523e';
 if(!sample.available){c.fillText('Spatial field unavailable',16,height/2-8);c.fillText(sample.missing_reason,16,height/2+12);c.restore();return{available:false,missing_reason:sample.missing_reason,marks:[]};}
 const pose={yaw:plan?0:yaw,pitch:plan?Math.PI/2:pitch,zoom,whole:false};
 const frame=S.frameProjection(D,width,height,pose),positions=S.positionMap(D);
 const point=xyz=>{const p=frame.point(xyz);return{...p,x:p.x+panX*width,y:p.y+panY*height};};
 c.save();c.beginPath();c.rect(0,0,width,height);c.clip();
 c.fillStyle='#656b60';c.globalAlpha=.15;
 for(const id of D.positions.context_target_ids){const p=point(positions.get(id));c.fillRect(p.x,p.y,1,1);}
 const marks=S.pointsFor(D,sample.frame,kind);
 for(const mark of marks){
  const p=point(positions.get(mark.id)),strength=S.luminance(Math.abs(mark.value),kind==='error'?D.scales.error_absolute_maximum:D.scales.value_maximum);
  c.globalAlpha=pointPolicy==='value'?strength:floor+(1-floor)*strength;c.strokeStyle='#20211f';c.fillStyle='#20211f';c.lineWidth=pointPolicy==='value'?.8:1.1;c.beginPath();c.arc(p.x,p.y,pointPolicy==='value'?1.3:kind==='error'?2.1:1.8,0,Math.PI*2);
  if(kind==='error'&&mark.value<0)c.stroke();else c.fill();
 }
 c.globalAlpha=1;
 let selected=null;
 if(kept?.available&&kept.position.available){
  selected=point(kept.position.local_xyz_metres);const {x,y}=selected;
  c.strokeStyle='#20211f';c.lineWidth=1.4;c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.stroke();
  for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){c.beginPath();c.moveTo(x+dx*10,y+dy*10);c.lineTo(x+dx*16,y+dy*16);c.stroke();}
 }
 c.restore();
 c.fillStyle='#49523e';
 if(sample.frame.t===0){c.textAlign='center';c.fillText('Present targets = 0',width/2,height/2);c.textAlign='left';}
 c.font=(width>=500?'14':'11')+'px Manrope, Arial, sans-serif';
 c.fillText(plan?'Plan view / all model layers':'Oblique view / vertical ×4',12,height-10);
 c.restore();
 return{available:true,marks:marks.map(m=>({...m,...point(positions.get(m.id))})),selected,pose,pointPolicy,positiveOpacityFloor:pointPolicy==='value'?0:floor};
}
