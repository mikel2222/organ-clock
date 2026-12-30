// Everything the app says about the tradition, and the separate modern-anatomy text, lives in this file.
window.App={};
{
const EL={
 Wood:{han:'木',c:'#86d98f',bg:'#102c20',season:'Spring',climate:'Wind',colour:'Green',note:'Jue 角',hz:329.63,voice:'Shouting',emotion:'Anger',taste:'Sour',sense:'Eyes',tissue:'Sinews',dir:'East',phase:'Sprouting'},
 Fire:{han:'火',c:'#ff7558',bg:'#3b1114',season:'Summer',climate:'Heat',colour:'Red',note:'Zhi 徵',hz:392,voice:'Laughing',emotion:'Joy',taste:'Bitter',sense:'Tongue',tissue:'Vessels',dir:'South',phase:'Growing'},
 Earth:{han:'土',c:'#f5bd45',bg:'#33240d',season:'Late summer',climate:'Damp',colour:'Yellow',note:'Gong 宮',hz:261.63,voice:'Singing',emotion:'Worry',taste:'Sweet',sense:'Mouth',tissue:'Flesh',dir:'Centre',phase:'Ripening'},
 Metal:{han:'金',c:'#eef1ee',bg:'#262c2f',season:'Autumn',climate:'Dryness',colour:'White',note:'Shang 商',hz:293.66,voice:'Weeping',emotion:'Grief',taste:'Pungent',sense:'Nose',tissue:'Skin and body hair',dir:'West',phase:'Harvesting'},
 Water:{han:'水',c:'#6db6ff',bg:'#0d2438',season:'Winter',climate:'Cold',colour:'Black',note:'Yu 羽',hz:440,voice:'Groaning',emotion:'Fear',taste:'Salty',sense:'Ears',tissue:'Bones',dir:'North',phase:'Storing'}};
// the two midline vessels are not one of the five elements and have no hour on the clock
EL.Ren={c:'#a9e0d8',bg:'#152b2c'};EL.Du={c:'#dcb0ff',bg:'#271d33'};
const SEQ=['Wood','Fire','Earth','Metal','Water'];            // generating order; two steps on is the controlling order
const step=(e,n)=>SEQ[(SEQ.indexOf(e)+n+10)%5];
const SHENG={Wood:'Wood feeds Fire',Fire:'Fire leaves ash, which becomes Earth',Earth:'Earth bears Metal',Metal:'Metal gathers Water',Water:'Water nourishes Wood'};
const KE={Wood:'Wood parts Earth',Earth:'Earth dams Water',Water:'Water quenches Fire',Fire:'Fire melts Metal',Metal:'Metal cuts Wood'};
// In qi order, starting at 3 am. turn = the camera angle (degrees) that shows the channel best.
const ORG=[
['LU','肺','Fèi','Lung','Metal','Yin','Hand Taiyin','Tiger','Governs breath and draws in qi, then sends it out to the rest of the body.',14,'Exchanges oxygen and carbon dioxide between air and blood.','#e6a8a2'],
['LI','大腸','Dàcháng','Large Intestine','Metal','Yang','Hand Yangming','Rabbit','Carries away what is no longer needed.',42,'Absorbs water and salts, and houses most of the gut’s microbes.','#d39a84'],
['ST','胃','Wèi','Stomach','Earth','Yang','Foot Yangming','Dragon','Receives food and “ripens” it, ready to be turned into qi.',16,'Mixes food with acid and enzymes, then releases it gradually into the small intestine.','#e0a08c'],
['SP','脾','Pí','Spleen','Earth','Yin','Foot Taiyin','Snake','Transforms food into qi and blood, and holds blood in its vessels.',-20,'Filters the blood, removes old red cells and supports the immune response.','#8a3d58'],
['HT','心','Xīn','Heart','Fire','Yin','Hand Shaoyin','Horse','Governs the blood and houses the shen, the spirit.',-6,'Pumps blood through the lungs and around the body.','#cf4a45'],
['SI','小腸','Xiǎocháng','Small Intestine','Fire','Yang','Hand Taiyang','Goat','Separates the clear from the turbid.',142,'Completes digestion and absorbs most nutrients.','#e9b5a4'],
['BL','膀胱','Pángguāng','Bladder','Water','Yang','Foot Taiyang','Monkey','Stores and releases fluids. Its channel runs the whole length of the back.',160,'Stores urine until it is released.','#e6cb9c'],
['KI','腎','Shèn','Kidney','Water','Yin','Foot Shaoyin','Rooster','Stores jing, the essence behind growth and ageing.',-24,'Filters the blood, balances water and salts, and helps regulate blood pressure.','#a5503f'],
['PC','心包','Xīnbāo','Pericardium','Fire','Yin','Hand Jueyin','Dog','Wraps and protects the Heart.',4,'The sac around the heart, which holds it in place and reduces friction.','#dccbb8'],
['TE','三焦','Sānjiāo','Triple Burner','Fire','Yang','Hand Shaoyang','Pig','Moves heat and fluids between upper, middle and lower body. A function rather than an organ.',118,'Has no single anatomical counterpart.','#dccbb8'],
['GB','膽','Dǎn','Gallbladder','Wood','Yang','Foot Shaoyang','Rat','Stores bile, and governs courage and decisions.',66,'Stores and concentrates bile, which helps to digest fats.','#7fa64e'],
['LR','肝','Gān','Liver','Wood','Yin','Foot Jueyin','Ox','Stores the blood and keeps qi moving smoothly.',-16,'Processes nutrients, makes bile and blood proteins, and breaks down drugs and toxins.','#99483a']
].map((a,i)=>({i,k:a[0],han:a[1],pin:a[2],name:a[3],el:a[4],pol:a[5],ch:a[6],hour:a[7],does:a[8],turn:a[9]*Math.PI/180,modern:a[10],nat:a[11]}));
const EXTRA=[{k:'CV',han:'任脈',pin:'Rènmài',name:'Conception Vessel',short:'Conception',el:'Ren',pol:'Yin',ch:'Ren Mai',turn:0,extra:1,about:'Conception Vessel, Ren Mai, the “sea of yin”. It runs up the front midline and has no hour on the organ clock.'},
{k:'GV',han:'督脈',pin:'Dūmài',name:'Governing Vessel',short:'Governing',el:'Du',pol:'Yang',ch:'Du Mai',turn:Math.PI,extra:1,about:'Governing Vessel, Du Mai, the “sea of yang”. It runs up the spine and over the head, and has no hour on the organ clock.'}];
const LINES=[...ORG,...EXTRA], by=Object.fromEntries(LINES.map(o=>[o.k,o]));
const PAIR={LU:'LI',LI:'LU',ST:'SP',SP:'ST',HT:'SI',SI:'HT',BL:'KI',KI:'BL',PC:'TE',TE:'PC',GB:'LR',LR:'GB'};
const SIX={LU:'SP',SP:'LU',LI:'ST',ST:'LI',HT:'KI',KI:'HT',SI:'BL',BL:'SI',PC:'LR',LR:'PC',TE:'GB',GB:'TE'};   // hand and foot channels of the same name
const inEl=e=>ORG.filter(o=>o.el===e);
// Names the tradition gives to a condition in an organ, where it has a well-known one.
const PATTERN={
 stagnation:{LR:['Liver qi stagnation','肝氣鬱結'],HT:['Heart blood stasis','心血瘀阻'],ST:['Food stagnating in the Stomach','食滯胃脘']},
 deficiency:{LU:['Lung qi deficiency','肺氣虛'],SP:['Spleen qi deficiency','脾氣虛'],HT:['Heart qi deficiency','心氣虛'],KI:['Kidney qi not firm','腎氣不固'],ST:['Stomach qi deficiency','胃氣虛'],LR:['Liver blood deficiency','肝血虛'],GB:['Gallbladder qi deficiency','膽氣虛'],BL:['Bladder deficient and cold','膀胱虛寒'],SI:['Small Intestine deficient and cold','小腸虛寒']},
 excess:{LR:['Liver fire blazing upward','肝火上炎'],HT:['Heart fire blazing','心火亢盛'],ST:['Stomach fire','胃火熾盛'],LU:['Heat in the Lung','肺熱'],SI:['Full heat in the Small Intestine','小腸實熱'],GB:['Damp-heat in Liver and Gallbladder','肝膽濕熱'],BL:['Damp-heat in the Bladder','膀胱濕熱'],LI:['Damp-heat in the Large Intestine','大腸濕熱'],SP:['Cold-damp encumbering the Spleen','寒濕困脾']},
 yin:{LU:['Lung yin deficiency','肺陰虛'],HT:['Heart yin deficiency','心陰虛'],ST:['Stomach yin deficiency','胃陰虛'],LR:['Liver yin deficiency','肝陰虛'],KI:['Kidney yin deficiency','腎陰虛'],SP:['Spleen yin deficiency','脾陰虛']},
 yang:{HT:['Heart yang deficiency','心陽虛'],SP:['Spleen yang deficiency','脾陽虛'],KI:['Kidney yang deficiency','腎陽虛']}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
Object.assign(App,{EL,EXTRA,LINES,SEQ,step,SHENG,KE,ORG,by,PAIR,SIX,inEl,PATTERN,esc,$:i=>document.getElementById(i),modes:{},still:matchMedia('(prefers-reduced-motion:reduce)').matches});
}
