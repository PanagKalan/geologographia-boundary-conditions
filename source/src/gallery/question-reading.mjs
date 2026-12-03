import {ATTENTION,visitComposition} from './visitor-tools.mjs';
import {careReading} from './critical-reading.mjs';

// Authored readings of visitor choices. These texts never become model inputs.
// Each reading names the writer it leans on, so the visitor can follow the thought back to its source.
const LENS={
 energy:{after:'After Parikka: storage is geological and technical at once; the energy that makes it is part of the place even when the drawing leaves it out.',ref:'Parikka, Jussi. 2015. A Geology of Media. Minneapolis: University of Minnesota Press.'},
 labour:{after:'After Haraway: every image is made from somewhere, by someone; an outline is a situated knowledge, not a view from nowhere.',ref:'Haraway, Donna. 1988. “Situated Knowledges: The Science Question in Feminism and the Privilege of Partial Perspective.” Feminist Studies 14 (3): 575–599.'},
 residue:{after:'After Nixon: harm and obligation that unfold slowly, out of sight, are easily read as absent.',ref:'Nixon, Rob. 2011. Slow Violence and the Environmentalism of the Poor. Cambridge, MA: Harvard University Press.'},
 custom:{after:'After Barad: the instrument takes part in what it shows; each apparatus makes some things visible and others not.',ref:'Barad, Karen. 2007. Meeting the Universe Halfway: Quantum Physics and the Entanglement of Matter and Meaning. Durham, NC: Duke University Press.'}
};
const READINGS={
 energy:{label:'Energy',passage:'Storage needs equipment as well as rock: separation, transport, injection and years of monitoring.',layers:'The outlines give storage a place. The energy used to create and maintain that place is outside this drawing.',model:'The surveys and the simulation describe where CO₂ spread. They do not add up the energy used by capture, transport or injection.',returning:'Carbon changes place; the material demands of an energy system remain. A storage image shows one part of that system.',limit:'These fields cannot establish the energy cost of storage or its net climate benefit.'},
 labour:{label:'Labour',passage:'A well is built, operated and maintained. Monitoring also needs people, instruments and time. This passage depends on that work.',layers:'Each outline is already an interpretation. Someone has measured, selected and drawn what becomes visible here.',model:'Each survey is a voyage, a crew and years of processing; the simulation is hours of adjusting. Neither image shows that work.',returning:'The image depends on work that it cannot show by itself: measurement, interpretation, maintenance and continued monitoring.',limit:'The model contains no account of working conditions, responsibility or who will carry out that work.'},
 residue:{label:'What remains',passage:'The CO₂ goes below the seabed. Out of sight, it still occupies a place.',layers:'The outlines give a remaining material a visible form. Their shape alone cannot tell us how much is stored or for how long.',model:'Twelve years of public surveys are a short window onto a commitment meant to last far longer. The public record ends in 2010.',returning:'What is put underground becomes part of a place and of the work inherited by others. The public record ends in 2010 while that question continues.',limit:'Twelve years of surveys and a simulation fitted to them cannot establish long-term permanence, future exposure or who will live with the consequences.'},
 custom:{label:'Your question',passage:'Your question stays with you in this passage. The drawing shows some things and leaves others out.',layers:'A representative depth is one kind of knowledge about a place. Your question may need others.',model:'The surveys and the simulation can answer only part of your question.',returning:'Your question now sits beside the places, drawing and model readings you chose. They offer evidence to think with, rather than a complete account of the place.',limit:'A numerical comparison cannot settle every social, ecological or political question about storage.'}
};
export function questionReading(visit,A){
 const c=visitComposition(visit,A),focus=visit?.question_focus&&READINGS[visit.question_focus]?visit.question_focus:ATTENTION[visit?.attention]?visit.attention:'custom',copy=READINGS[focus];
 const place=c.places.length?c.places.length+' archival '+(c.places.length===1?'place':'places'):'No archival places';
 const model=visit?.field_test_seen?'Layer 9, 1999–2010, surveyed and computed':'Layer 9 not yet opened';
 const target=visit?.inspected_target?' Target '+visit.inspected_target+' was kept.':'';
 return{question:c.question,focus,label:copy.label,lens:LENS[focus].after,lens_ref:LENS[focus].ref,passage:copy.passage,layers:copy.layers,model:copy.model,returning:copy.returning,limit:copy.limit,care:careReading(visit?.care),
  atlas:({energy:'These places are connected by energy production, transport and storage.',labour:'Each of these places needs people to build, measure and maintain it.',residue:'Production leaves things behind, and someone inherits the task of keeping watch.',custom:'Your connection goes with you to Sleipner. The images there can answer only part of your question.'})[focus],
  relation:c.places.map(p=>p.name+' ('+p.country+')').join(' → '),
  encountered:(c.places.length?'You connected '+c.places.map(p=>p.name+' ('+p.country+')').join(' → ')+'. ':place+' selected. ')+model+'.'+target,
  visitor_response:visit?.visitor_response||null,interpretation_scope:'AUTHORED_CURATORIAL_READING_NOT_AN_AUTOMATED_OR_SCIENTIFIC_ANSWER',changes_model:false};
}
