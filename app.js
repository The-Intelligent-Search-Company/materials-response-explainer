/* All graphics below are conceptual drawings. No experimental predictions are synthesized. */
(() => {
  'use strict';
  const n = x => Number(x).toFixed(2);
  const pts = a => a.map(p => p.map(n).join(',')).join(' ');
  const line = (a, cls = 'mesh', extra = '') => `<polyline points="${pts(a)}" class="${cls}" ${extra}/>`;
  const polygon = (a, cls, extra = '') => `<polygon points="${pts(a)}" class="${cls}" ${extra}/>`;
  const text = (x, y, value, cls = '', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${value}</text>`;
  const samples = (count, fn) => Array.from({length: count}, (_, i) => fn(-1 + 2 * i / (count - 1)));
  const dot = (x, y, r = 3, cls = 'dot', extra = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" class="${cls}" ${extra}/>`;
  const arrow = (x1, y1, x2, y2, cls = 'action') => {
    const a = Math.atan2(y2-y1, x2-x1), s = 7;
    return line([[x1,y1],[x2,y2]], cls) + line([[x2-s*Math.cos(a-.5),y2-s*Math.sin(a-.5)],[x2,y2],[x2-s*Math.cos(a+.5),y2-s*Math.sin(a+.5)]], cls);
  };
  const floor = () => '<ellipse cx="220" cy="192" rx="177" ry="25" class="floor"/>';
  function clothPoint(u, v, t, action = 'lift') {
    const stretch = action === 'stretch' ? t : 0;
    const lift = action === 'lift' ? t : .18;
    return [220+110*u*(1+.22*stretch)+39*v, 166+27*v+7*u*u-77*lift*Math.exp(-2*u*u)*(.72+.28*Math.cos(v*Math.PI/2))];
  }
  function grid(point, cls = 'mesh', count = 9) {
    let out = '';
    for (let i=0; i<count; i++) {
      const a=-1+2*i/(count-1);
      out += line(samples(25,b=>point(a,b)),cls)+line(samples(25,b=>point(b,a)),cls);
    }
    return out;
  }
  function boundary(point) {
    return [...samples(25,u=>point(u,-1)), ...samples(25,v=>point(1,v)), ...samples(25,u=>point(-u,1)), ...samples(25,v=>point(-1,-v))];
  }
  function surface(t, action='lift', ghost=false) {
    const f=(u,v)=>clothPoint(u,v,t,action);
    return polygon(boundary(f),ghost?'ghost':'surface') + (!ghost ? grid(f) : '');
  }
  function rope(t, action='lift', ghost=false) {
    const f=u=>[220+128*u*(action==='stretch'?1+.16*t:1),150+26*Math.cos(Math.PI*u)-(action==='lift'?78*t*Math.cos(Math.PI*u/2)**2:20*t*Math.cos(Math.PI*u))];
    const path=samples(49,f);
    return line(path,ghost?'ghost':'mesh',ghost?'':'style="stroke-width:13;stroke-linecap:round;opacity:.95"')+
      (!ghost?line(path,'mesh','style="stroke:var(--teal-soft);stroke-width:2.5;stroke-dasharray:2 8"')+samples(13,f).map(p=>dot(...p,2,'warm-dot')).join(''):'');
  }
  function soft(t,action='lift',ghost=false) {
    const f=(u,v)=>{
      const k=action==='stretch'?1+.24*t:1;
      return [220+103*u*k*(1-.13*v*v)+30*v,166+26*v-25*(1-u*u)*(1-v*v)-(action==='lift'?57*t*Math.exp(-2*u*u):0)];
    };
    const rim=boundary(f), bottom=rim.map(([x,y])=>[x,y+18]);
    return polygon(bottom,ghost?'ghost':'surface',ghost?'':'style="fill:var(--teal);opacity:.45"')+polygon(rim,ghost?'ghost':'surface')+(!ghost?grid(f,'mesh',8):'');
  }
  const drawMaterial = (kind,t,action,ghost=false) => kind==='rope'?rope(t,action,ghost):kind==='soft'?soft(t,action,ghost):surface(t,action,ghost);
  function scene(kind='cloth', action='lift', progress=.7, observed=false) {
    const t=observed?.18:.18+.75*progress;
    const movement=observed?'lift':action;
    let out=floor();
    if(!observed) out+=drawMaterial(kind,.18,'lift',true);
    out+=drawMaterial(kind,t,movement);
    if(observed) {
      out+=text(29,31,'Observed prefix','strong-label')+text(29,50,'A few moments of visible behavior');
      out+='<g transform="translate(31 215)"><rect width="38" height="5" rx="2" class="dot"/><rect x="45" width="38" height="5" rx="2" class="dot" opacity=".65"/><rect x="90" width="38" height="5" rx="2" class="dot" opacity=".35"/></g>';
    } else {
      out+=text(29,31,'Requested interaction','strong-label')+text(29,50,action==='lift'?'Lift one part; predict the rest.':'Pull apart; predict the deformation.');
      if(action==='lift') {
        const y=kind==='rope'?176-78*t:kind==='soft'?141-57*t:166-77*t;
        out+=dot(220,y,5,'warm-dot')+arrow(220,y-8,220,Math.max(65,y-45));
      } else {
        out+=arrow(102,145,67,145)+arrow(338,145,373,145)+dot(102,145,4,'warm-dot')+dot(338,145,4,'warm-dot');
      }
      out+=text(29,225,'Dashed outline: observed starting shape','label-small');
    }
    return out;
  }
  function featureScene(mode='patches', progress=.65, denoise='middle') {
    // Denoising changes the schematic feature markers only. The physical coordinates stay fixed.
    const t=.18+.65*progress, f0=(u,v)=>clothPoint(u,v,.18), f1=(u,v)=>clothPoint(u,v,t);
    const convert=(p,side)=>[p[0]*.88+(side?490:15),p[1]*1.02+12];
    let out=text(39,26,'Earlier observed moment','strong-label')+text(528,26,'Later observed moment','strong-label');
    out+=`<g transform="translate(15 12) scale(.88 1.02)">${surface(.18)}</g><g transform="translate(490 12) scale(.88 1.02)">${surface(t)}</g>`;
    out+='<rect x="65" y="84" width="291" height="143" rx="12" class="box"/><rect x="540" y="64" width="291" height="163" rx="12" class="box"/>';
    out+=text(67,248,'Broad object region','label-small')+text(542,248,'Same object, later in the clip','label-small');
    if(mode==='boxes') {
      out+=arrow(381,152,500,152)+text(442,132,'Region motion','label-small','text-anchor="middle"');
    } else {
      const neighborhoods=[[-.42,-.28],[.2,-.28],[.2,.42]];
      neighborhoods.forEach(([u,v],idx)=>{
        const a=convert(f0(u,v),0), b=convert(f1(u,v),1);
        const path=[[a[0]+17,a[1]], [399,71+idx*20],[479,71+idx*20], [b[0]-17,b[1]]];
        out+=line(path,'match','opacity=".58"');
        [f0,f1].forEach((f,side)=>{
          const region=[[-.16,-.21],[.16,-.21],[.16,.21],[-.16,.21]].map(([du,dv])=>convert(f(u+du,v+dv),side));
          out+=polygon(region,'patch');
          const center=convert(f(u,v),side);
          const pattern=denoise==='early'?[-7,0,7]:denoise==='middle'?[-5,5]:[0];
          pattern.forEach((dx,j)=>{ out+=dot(center[0]+dx,center[1]+(j%2?2:-2),denoise==='late'?3.2:2,'warm-dot'); });
          out+=text(center[0]-4,center[1]+22,String.fromCharCode(65+idx),'label-small');
        });
      });
      out+=text(442,48,'Local feature matches','label-small','text-anchor="middle"');
      out+=text(442,238,'Compare changes between neighbors','label-small','text-anchor="middle"');
    }
    return out;
  }
  function icon(name) {
    let body='';
    if(name==='observe') {
      [0,1,2].forEach(i=>{
        const x=14+54*i;
        body+=`<rect x="${x}" y="${19-i*4}" width="50" height="58" rx="4" class="surface"/>`+line([[x+6,62-i*4],[x+22,49-i*9],[x+43,61-i*4]],'mesh');
      });
    } else if(name==='generator') {
      [2,1,0].forEach(i=>{
        const x=40+i*17,y=34-i*9;
        body+=polygon([[x,y],[x+66,y-14],[x+97,y+19],[x+31,y+34]],'surface');
        for(let j=1;j<4;j++)body+=line([[x+16*j,y-3.5*j],[x+31+16*j,y+34-3.5*j]],'mesh');
      });
    } else if(name==='reader') {
      [0,1].forEach(i=>{
        const x=27+i*95;
        body+=`<rect x="${x}" y="27" width="42" height="42" rx="4" class="patch"/>`;
        for(let j=1;j<3;j++)body+=line([[x+14*j,27],[x+14*j,69]],'mesh')+line([[x,27+14*j],[x+42,27+14*j]],'mesh');
        body+=dot(x+21,48-i*5,4,'warm-dot');
      });
      body+=arrow(77,48,112,48);
    } else {
      body+=`<g transform="translate(-4 -29) scale(.46 .63)">${surface(.86)}</g>`;
      body+=arrow(98,40,98,11);
    }
    return `<svg viewBox="0 0 196 92" aria-hidden="true">${body}</svg>`;
  }
  const stages={
    observe:['The observation','Watch how the object moves.','A short observed clip supplies appearance and motion cues: one part stays in place, another stretches, a fold forms, a surface yields. Those changes can be more informative than a single still image. Initial 3D geometry and the requested gripper movement are supplied separately.'],
    generator:['The frozen video generator','Read the internal description of the scene.','As the generator processes the clip through its normal denoising passes, its internal arrays describe local regions at different video moments. We retain the spatial and temporal layout at selected layers and denoising checkpoints. The generator’s pretrained weights stay fixed.'],
    reader:['The compact reader','Learn how local changes relate to the response.','The reader compares corresponding neighborhoods at different moments. It combines these changes with initial shape and the requested gripper movement, then predicts point displacement directly. A shared reader is trained across the available materials and interactions.'],
    response:['The response prediction','Say where the material will go.','The output is a set of predicted 3D point displacements through the requested interaction. We compare predicted shapes and trajectories with observed ones. No explicit physical solver produces this response; it is the reader’s learned prediction.']
  };
  const approaches={
    physics:{title:'Fit a physical twin',kind:'Explicit physics',nodes:[['Observe','Video + reconstructed shape'],['Identify','Fit physical parameters'],['Simulate','Spring-based dynamics'],['Predict','Shape and motion']],explanation:'PhysTwin and NeuSpring recover a physical description of the observed object and use a simulator to compute its response. The physical model supplies an explicit structure for how forces and deformations interact.',tradeoff:'The comparison asks whether a learned readout can achieve useful accuracy without object-specific physical parameter fitting and solver-based prediction. Physical structure can be valuable; removing it is not automatically an advantage.'},
    prior:{title:'Use visual knowledge to help a simulator',kind:'Visual prior + explicit physics',nodes:[['Observe','Images or video'],['Infer','Visual material cues'],['Simulate','Predicted physical parameters'],['Predict','Shape and motion']],explanation:'Visual pretraining can supply clues about materials. DreamPhysics uses a video diffusion prior while learning a material field for MPM simulation. MatPhys uses video-encoder features and reusable material representations to predict spring-mass parameters.',tradeoff:'These are distinct pipelines, grouped by the role of the simulator. Our question is whether generator features can support the response prediction itself, rather than only helping identify a physical model.'},
    neural:{title:'Learn a dynamics model directly',kind:'Learned state evolution',nodes:[['Represent','Geometry + motion + actions'],['Relate','Particles, grids or graphs'],['Update','Learned dynamics'],['Predict','Shape and motion']],explanation:'PGND learns particle-grid dynamics; AIM learns adaptive interaction relations. Their networks learn how a physical state changes over time. They are important precedents for dynamics prediction without an explicit physical-law solver.',tradeoff:'Our proposed contribution is the reusable knowledge supplied by frozen video-generative pretraining and what a compact reader can extract from it. Being solver-free, by itself, is not new.'},
    ours:{title:'Our proposed route',kind:'Frozen generative pretraining',nodes:[['Observe','Short video prefix'],['Reuse','Frozen generator features'],['Read','Compact trained reader'],['Predict','Direct 3D response']],explanation:'A frozen video generator supplies local descriptions of the observed material across time. A compact reader compares those descriptions and combines them with initial geometry and the requested action to predict the response directly.',tradeoff:'We test accuracy, transfer, supervision requirements and total computation. The key control is whether detailed generator features help beyond the geometry, actions and coarse generator-derived object regions already given to the reader.'}
  };
  function route(name) { return approaches[name].nodes.map(([heading,description],i)=>`${i?'<span class="flow-arrow" aria-hidden="true">→</span>':''}<div class="route-node${name==='ours'?' active':''}"><span class="route-index">0${i+1}</span><strong>${heading}</strong><p>${description}</p></div>`).join(''); }
  const api={scene,featureScene,icon,route,stages,approaches};
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(typeof document==='undefined') return;
  const $=id=>document.getElementById(id);
  const state={material:'cloth',action:'lift',progress:.7,feature:'patches',video:.65,denoise:'middle'};
  function drawScenes(){
    $('observed-scene').innerHTML=scene(state.material,state.action,state.progress,true);
    $('response-scene').innerHTML=scene(state.material,state.action,state.progress,false);
    $('response-time-label').textContent=state.progress===0?'Start of movement':state.progress===1?'End of movement':`${Math.round(state.progress*100)}% of movement`;
    $('observed-caption').textContent=({cloth:'A cloth’s folds and local motion give clues about how it deforms.',rope:'A rope’s curve and observed motion give clues about its flexibility.',soft:'A soft body’s shape changes give clues about how it yields.'})[state.material];
    $('response-caption').textContent=state.action==='lift'?'Estimate where the material’s points move when one part is lifted.':'Estimate how the material’s points separate as the ends move apart.';
    $('observed-scene').setAttribute('aria-label',`Concept drawing of an observed ${state.material==='soft'?'soft body':state.material}.`);
    $('response-scene').setAttribute('aria-label',`Concept drawing of ${state.material==='soft'?'a soft body':state.material} responding to ${state.action==='lift'?'lifting':'pulling apart'}, ${Math.round(state.progress*100)} percent through the movement.`);
  }
  function drawFeatures(){
    $('feature-scene').innerHTML=featureScene(state.feature,state.video,state.denoise);
    $('video-time-label').textContent=state.video===0?'Same moment':`${Math.round(state.video*100)}% through clip`;
    $('feature-explanation').textContent=state.feature==='boxes'?'A broad region describes where the object is and how that region changes. It can be useful, but it does not explicitly describe how different parts move relative to one another.':'A broad region keeps attention on the object. Matching local neighborhoods lets the reader compare their movement, their feature changes and how far neighboring patches move relative to one another.';
  }
  function choose(attribute, callback){
    document.querySelectorAll(`[data-${attribute}]`).forEach(button=>button.addEventListener('click',()=>{
      document.querySelectorAll(`[data-${attribute}]`).forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      callback(button.dataset[attribute]);
    }));
  }
  function setStage(name){const [label,title,copy]=stages[name];$('stage-detail').innerHTML=`<p class="small-label">Selected stage · ${label}</p><h3>${title}</h3><p>${copy}</p>`;}
  function setApproach(name){const a=approaches[name];$('approach-title').textContent=a.title;$('approach-kind').textContent=a.kind;$('approach-flow').innerHTML=route(name);$('approach-explanation').textContent=a.explanation;$('approach-tradeoff').textContent=a.tradeoff;}
  choose('material',v=>{state.material=v;drawScenes();});
  choose('action',v=>{state.action=v;drawScenes();});
  choose('feature',v=>{state.feature=v;drawFeatures();});
  choose('denoise',v=>{state.denoise=v;drawFeatures();});
  choose('stage',setStage); choose('approach',setApproach);
  $('response-time').addEventListener('input',e=>{state.progress=Number(e.target.value)/100;drawScenes();});
  $('video-time').addEventListener('input',e=>{state.video=Number(e.target.value)/100;drawFeatures();});
  ['observe','generator','reader','response'].forEach(name=>{$(`icon-${name}`).innerHTML=icon(name);});
  drawScenes(); drawFeatures(); setStage('reader');setApproach('ours');
})();
