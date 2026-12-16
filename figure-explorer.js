
(() => {
  const NS='http://www.w3.org/2000/svg';

  const original=document.querySelector('img[src="figures/fig_robotis_platforms.jpg"]');
  if(original){
    const host=document.createElement('div');host.className='platform-explorer';host.id='robot-platforms';
    const specs=[
      {id:'omy',name:'ROBOTIS OMY',subtitle:'Single arm · table mounted',photo:[0,0,700,450],cameras:[[235,17],[30,120],[550,200]],views:['omy_front.jpg','omy_side.jpg','omy_wrist.jpg'],labels:['Front camera','Side camera','Wrist camera']},
      {id:'ai',name:'ROBOTIS AI Worker',subtitle:'Bimanual · mobile platform',photo:[180,0,340,418],cameras:[[350,62],[239,157],[463,157]],views:['ai_head_l.jpg','ai_wrist_l.jpg','ai_wrist_r.jpg'],labels:['Head camera','Left wrist camera','Right wrist camera']},
    ];
    const PW=300,PH=225;
    for(const p of specs){
      const card=document.createElement('article');card.className='platform-card';
      card.innerHTML=`<h4>${p.name}</h4><p class="platform-subtitle">${p.subtitle}</p>
        <div class="platform-stage"><svg viewBox="0 0 700 450" role="img" aria-label="${p.name} and its three cameras"><image class="platform-photo" href="figures/platforms/${p.id}.png" x="${p.photo[0]}" y="${p.photo[1]}" width="${p.photo[2]}" height="${p.photo[3]}"/><path class="platform-link" d=""/><g class="platform-cams"></g></svg>
        <figure class="platform-pop" aria-hidden="true">${p.views.map(f=>`<img src="figures/platforms/${f}" alt="" decoding="async">`).join('')}<figcaption></figcaption></figure></div>`;
      const svg=card.querySelector('svg'),cams=card.querySelector('.platform-cams'),link=card.querySelector('.platform-link');
      const pop=card.querySelector('.platform-pop'),popImgs=pop.querySelectorAll('img'),popCap=pop.querySelector('figcaption');
      const marks=p.cameras.map(([x,y],i)=>{
        const g=document.createElementNS(NS,'g');g.setAttribute('class','platform-cam');g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',`Show the ${p.labels[i].toLowerCase()} view`);
        const short=p.labels[i].replace(/ camera$/,'');const tw=short.length*8.2+16;const lx=x+(x>560?-tw-24:24);
        g.innerHTML=`<circle class="ring" cx="${x}" cy="${y}" r="22"/><circle class="dot" cx="${x}" cy="${y}" r="8"/><rect class="tagbg" x="${lx}" y="${y-12}" width="${tw}" height="24" rx="12"/><text x="${lx+tw/2}" y="${y+5}" text-anchor="middle">${short}</text>`;
        cams.append(g);return g;
      });
      let pinned=null;
      const show=i=>{
        card.querySelectorAll('.platform-cam').forEach((g,k)=>g.classList.toggle('on',k===i));
        card.querySelectorAll('.platform-view').forEach((b,k)=>b.classList.toggle('on',k===i));
        if(i===null){pop.classList.remove('on');link.setAttribute('d','');return;}
        const [x,y]=p.cameras[i];const left=x>=350;const px=left?16:700-16-PW;const py=y>225?16:450-16-PH;
        Object.assign(pop.style,{left:`${px/7}%`,top:`${py/4.5}%`,width:`${PW/7}%`});
        popImgs.forEach((im,k)=>{im.classList.toggle('on',k===i);im.alt=k===i?`${p.labels[i]} view`:'';});popCap.textContent=p.labels[i];
        const cx=left?px+PW:px,cy=py>200?py:py+PH;link.setAttribute('d',`M${x} ${y} L${cx} ${cy}`);
        pop.classList.add('on');
      };
      const bind=(node,i)=>{
        node.addEventListener('pointerenter',()=>{if(pinned===null)show(i);});
        node.addEventListener('focus',()=>{if(pinned===null)show(i);});
        node.addEventListener('click',()=>{pinned=pinned===i?null:i;show(pinned);});
        node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pinned=pinned===i?null:i;show(pinned);}});
      };
      marks.forEach((g,i)=>bind(g,i));
      card.querySelectorAll('.platform-view').forEach((b,i)=>bind(b,i));
      card.addEventListener('pointerleave',()=>{if(pinned===null)show(null);});
      card.addEventListener('keydown',e=>{if(e.key==='Escape'){pinned=null;show(null);}});
      host.append(card);
    }
    original.replaceWith(host);
  }

  const tsne=document.querySelector('img.tsne');
  if(tsne){
    const panel=tsne.closest('figure');
    const CATS=[['robot','Robot','#2f86ff','Original robot annotations'],['recaption','Robot, recaptioned','#16a874','Robot annotations after language relabeling'],['human','Human','#9655ff','Human-video annotations']];
    const frame=document.createElement('div');frame.className='tsne-explorer';frame.id='annotation-tsne';
    frame.innerHTML='<div class="tsne-stage"><canvas aria-label="t-SNE of instruction word embeddings by annotation source" role="img"></canvas><div class="tsne-tip" hidden></div></div><p class="tsne-category-note"></p>';
    const canvas=frame.querySelector('canvas'),tip=frame.querySelector('.tsne-tip'),note=frame.querySelector('.tsne-category-note');
    const legend=panel.querySelector('.legend');legend.classList.add('tsne-legend');
    const state={hidden:new Set(),focus:null,pts:null,cursor:null};
    const buttons=[...legend.children].map((li,i)=>{
      const [id,name,col]=CATS[i];li.replaceChildren();
      const b=document.createElement('button');b.type='button';b.innerHTML=`<i class="sw dot" style="--c:${col}"></i>${name}`;
      b.setAttribute('aria-pressed','true');b.title='Click to show or hide; hover to spotlight';li.append(b);
      b.addEventListener('click',()=>{state.hidden.has(id)?state.hidden.delete(id):state.hidden.add(id);b.setAttribute('aria-pressed',String(!state.hidden.has(id)));draw();});
      b.addEventListener('pointerenter',()=>{state.focus=id;draw();});b.addEventListener('focus',()=>{state.focus=id;draw();});
      return [b,id];
    });
    legend.addEventListener('pointerleave',()=>{state.focus=null;draw();});
    legend.addEventListener('focusout',e=>{if(!legend.contains(e.relatedTarget)){state.focus=null;draw();}});
    const DEFAULT_NOTE='Hover a legend item to spotlight it, click to hide it, and move over the plot to see which annotations are nearby. Points are traced from the paper figure; no embeddings are recomputed.';
    note.textContent=DEFAULT_NOTE;
    function draw(){
      if(!state.pts)return;
      const {w,h,points}=state.pts,dpr=window.devicePixelRatio||1,cw=canvas.clientWidth||440,s=cw/w;
      canvas.width=Math.round(cw*dpr);canvas.height=Math.round(h*s*dpr);canvas.style.height=(h*s)+'px';
      const g=canvas.getContext('2d');g.setTransform(dpr*s,0,0,dpr*s,0,0);g.clearRect(0,0,w,h);
      const order=CATS.map(c=>c[0]).filter(id=>id!==state.focus).concat(state.focus?[state.focus]:[]);
      for(const id of order){
        if(state.hidden.has(id))continue;
        const [,,col]=CATS.find(c=>c[0]===id),a=points[id];
        g.globalAlpha=state.focus&&state.focus!==id?.12:.85;g.fillStyle=col;
        for(let k=0;k<a.length;k+=2){g.beginPath();g.arc(a[k],a[k+1],1.7,0,6.283);g.fill();}
      }
      g.globalAlpha=1;
      if(state.cursor){const [x,y]=state.cursor;g.strokeStyle='#15161a';g.lineWidth=1.2/s;g.beginPath();g.arc(x,y,26,0,6.283);g.stroke();}
      note.textContent=state.focus?CATS.find(c=>c[0]===state.focus)[3]+'. '+(state.focus==='human'?'Human annotations spread over a wide region of their own.':'Robot annotations stay in a narrower region, even after recaptioning.'):DEFAULT_NOTE;
    }
    canvas.addEventListener('pointermove',e=>{
      if(!state.pts)return;
      const r=canvas.getBoundingClientRect(),s=r.width/state.pts.w,x=(e.clientX-r.left)/s,y=(e.clientY-r.top)/s;
      state.cursor=[x,y];
      const n={};let tot=0;
      for(const [id] of CATS){const a=state.pts.points[id];let c=0;if(!state.hidden.has(id))for(let k=0;k<a.length;k+=2){const dx=a[k]-x,dy=a[k+1]-y;if(dx*dx+dy*dy<676)c++;}n[id]=c;tot+=c;}
      if(!tot){tip.hidden=true;}else{
        tip.hidden=false;tip.innerHTML='<b>Nearby annotations</b>'+CATS.filter(([id])=>n[id]).sort((a,b)=>n[b[0]]-n[a[0]]).map(([id,name,col])=>`<span><i class="sw dot" style="--c:${col}"></i>${name} <b>${Math.round(100*n[id]/tot)}%</b></span>`).join('');
        const px=e.clientX-r.left,py=e.clientY-r.top;tip.style.left=Math.min(px+14,r.width-170)+'px';tip.style.top=Math.max(py-10,0)+'px';
      }
      draw();
    });
    canvas.addEventListener('pointerleave',()=>{state.cursor=null;tip.hidden=true;draw();});
    window.addEventListener('resize',draw);
    fetch('figures/tsne-points.json?v=1').then(r=>r.json()).then(d=>{
      let q=7;const rnd=()=>((q=(q*16807)%2147483647)/2147483647-.5)*2.4;
      for(const id in d.points){const a=d.points[id];for(let k=0;k<a.length;k++)a[k]+=rnd();}
      state.pts=d;
      draw();
    });
    tsne.replaceWith(frame);
  }
})();
