/* Adapted from the artist's Carbon Recursion sound engine. Original synthesis;
   no recorded samples, outside media or scientific sonification. */
(function(root){
'use strict';let ac=null,master=null,voices=[],enabled=false,level=.32,epoch=0;
function ensure(){
 if(ac)return;const AC=root.AudioContext||root.webkitAudioContext;if(!AC)throw Error('AUDIO_NOT_SUPPORTED');ac=new AC();master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
 for(const [i,f]of [55,82.4069,110,164.8138].entries()){const o=ac.createOscillator(),g=ac.createGain();o.type=i===1?'triangle':'sine';o.frequency.value=f;g.gain.value=[.085,.018,.022,.009][i];o.connect(g).connect(master);o.start();voices.push(o);}
 const buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=buf.getChannelData(0);let seed=1979;
 for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=(seed/4294967296*2-1)*.25;}
 const noise=ac.createBufferSource(),filter=ac.createBiquadFilter(),g=ac.createGain();noise.buffer=buf;noise.loop=true;filter.type='lowpass';filter.frequency.value=240;g.gain.value=.025;noise.connect(filter).connect(g).connect(master);noise.start();
}
async function enable(value){const ticket=++epoch;if(!value){enabled=false;if(ac)master.gain.setTargetAtTime(0,ac.currentTime,.15);return false;}ensure();await ac.resume();if(ticket!==epoch)return enabled;enabled=true;master.gain.setTargetAtTime(level,ac.currentTime,.5);return true;}
function volume(v){if(!Number.isFinite(Number(v)))return;level=Math.max(0,Math.min(.6,Number(v)));if(ac&&enabled)master.gain.setTargetAtTime(level,ac.currentTime,.18);}
function cue(index){if(!enabled||!ac)return;const shift=[1,1,Math.pow(2,-2/12),Math.pow(2,-5/12),Math.pow(2,-3/12),Math.pow(2,-7/12),1][index%7];voices.forEach((o,i)=>o.frequency.setTargetAtTime([55,82.4069,110,164.8138][i]*shift,ac.currentTime,1.2));}
function suspend(){epoch++;enabled=false;if(ac){master.gain.setTargetAtTime(0,ac.currentTime,.05);ac.suspend().catch(()=>{});}}
root.GG_SOUND={enable,volume,cue,suspend,get enabled(){return enabled}};
})(window);
