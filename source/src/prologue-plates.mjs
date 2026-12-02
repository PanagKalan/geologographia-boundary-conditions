// Original cartographic frontispieces. These are authored diagrams, not site data.
const n=x=>Number(x.toFixed(2));
function contour(cx,cy,r,seed,stretch=.57){
 const p=[];
 for(let j=0;j<=144;j++){
  const t=j/144*Math.PI*2;
  const a=r*(1+.075*Math.sin(t*3+seed)+.045*Math.cos(t*5-seed));
  p.push(`${j?'L':'M'}${n(cx+Math.cos(t)*a)} ${n(cy+Math.sin(t)*a*stretch)}`);
 }
 return p.join(' ')+'Z';
}
function contours(cx,cy,r,seed,count=16){return Array.from({length:count},(_,i)=>`<path d="${contour(cx,cy,r-i*(r*.76/count),seed+i*.055)}" opacity="${n(.15+i/count*.42)}"/>`).join('');}
function tag(x,y,text,cls='plate-type'){return `<text x="${x}" y="${y}" class="${cls}">${text}</text>`;}
function rule(y,label){return `<path class="plate-rule" d="M70 ${y}H650"/>${tag(70,y-14,label)}`;}
export function prologuePlates(){
 const method=`<g class="folio folio-method">
  ${rule(104,'I / GROUND · ACCOUNT · INSCRIPTION')}
  <g class="plate-ink">${contours(366,310,249,.6)}
   <path class="plate-projection" d="M118 310V559M366 171V420M611 310V559M175 354L175 568M554 354V568"/>
   ${contours(366,559,249,.6,11)}
   <path class="plate-rule" d="M118 310H611M366 151V701M90 559H642"/>
  </g>
  ${tag(110,248,'GEO')}${tag(110,270,'the material ground','plate-caption')}
  ${tag(445,418,'LOGOS')}${tag(445,440,'the account of a place','plate-caption')}
  ${tag(110,670,'GRAPHIA')}${tag(110,692,'the image we make','plate-caption')}
  <path class="plate-rule" d="M110 279L181 298M445 450L470 497M110 648L177 604"/>
 </g>`;
 const shared=`<g class="folio folio-shared">
  ${rule(104,'II / SHARED GROUND')}
  <g class="plate-ink">${contours(365,407,258,2.7,20)}
   <path class="plate-projection" d="M117 401L117 558L365 666L619 550V401M365 260V666M196 314V487L457 603V461M530 308V493L274 601V467"/>
   <path d="M238 392L320 360L421 408L339 441ZM257 402V438L337 473L401 445V417M276 370V318L305 306V359M429 453L464 467L464 499L429 485Z" opacity=".7"/>
   <path d="M207 457C225 442 243 470 269 452S309 436 331 451S368 470 393 454S433 435 459 449S498 468 525 449" opacity=".8"/>
  </g>
  ${tag(70,219,'MINERALS')}${tag(70,242,'deep time','plate-caption')}
  ${tag(495,219,'MACHINES')}${tag(495,242,'operational time','plate-caption')}
  ${tag(70,624,'WATER / LIFE')}${tag(70,647,'other inhabitants','plate-caption')}
  ${tag(473,624,'HUMAN')}${tag(473,647,'unequal inheritances','plate-caption')}
  <path class="plate-rule" d="M147 251L241 347M548 251L464 383M166 612L254 487M508 612L436 520"/>
  ${rule(716,'POST-ANTHROPOCENE / A QUESTION OF DWELLING')}
 </g>`;
 const hidden=`<g class="folio folio-hidden">
  <defs><clipPath id="plate-cloud"><rect x="140" y="150" width="470" height="112"/></clipPath><clipPath id="plate-sea"><rect x="140" y="340" width="470" height="112"/></clipPath><clipPath id="plate-carbon"><rect x="140" y="530" width="470" height="112"/></clipPath></defs>
  ${rule(104,'III / THE NEGATIVE ATLAS')}
  <g class="plate-ink attention-energy" clip-path="url(#plate-cloud)">${contours(366,213,270,.8,19)}<path d="M180 174H208V245H180ZM220 174H248V245H220ZM260 174H288V245H260ZM300 174H328V245H300Z" opacity=".65"/></g>
  <g class="plate-ink attention-labour" clip-path="url(#plate-sea)">${contours(412,430,295,2.1,17)}<path d="M140 360Q180 350 225 360T315 360T405 360T495 360T610 360M285 360V442M282 365L289 367M282 378L289 380M282 391L289 393" opacity=".7"/></g>
  <g class="plate-ink attention-residue" clip-path="url(#plate-carbon)">${contours(357,614,239,3.5,16)}<path d="M460 531V585L433 615M140 552Q360 533 610 562M140 574Q380 563 610 583" opacity=".7"/></g>
  <g class="plate-rule"><path d="M140 150H610V262H140ZM140 340H610V452H140ZM140 530H610V642H140ZM110 150V642M103 150H117M103 340H117M103 530H117M103 642H117"/></g>
  ${tag(140,293,"THE CLOUD'S BODY")}${tag(140,315,'servers · land · heat','plate-caption')}
  ${tag(140,483,'THE BENTHIC SCAR')}${tag(140,505,'seabed · depth · extraction','plate-caption')}
  ${tag(140,673,'THE CARBON TOMB')}${tag(140,695,'injection · porous rock · time','plate-caption')}
 </g>`;
 return `<div class="prologue-plates" id="prologue-plates" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 760" fill="none" focusable="false"><g class="plate-registration"><path d="M45 71H65M55 61V81M655 71H675M665 61V81M45 730H65M55 720V740M655 730H675M665 720V740"/></g>${method}${shared}${hidden}</svg></div>`;
}
