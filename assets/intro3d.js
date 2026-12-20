/* 台南建築島開場：真3D外太空 Zoom in（外太空→地球→台灣→台南，每段2秒）
   音樂為全新原創 WebAudio 交響樂合成（弦樂/銅管/定音鼓漸強），非任何現成曲目。 */
const overlay=document.getElementById('intro3d');
if(overlay){
 const q=new URLSearchParams(location.search);
 let seen=false;try{seen=sessionStorage.getItem('tainan-intro-seen')==='1'}catch(e){}
 if(q.get('nointro')==='1'||(seen&&q.get('intro')!=='1')){overlay.remove();}
 else{
  const label=document.getElementById('introLabel'),sub=document.getElementById('introSub'),
        startBtn=document.getElementById('introStart'),skipBtn=document.getElementById('introSkip'),
        title=document.getElementById('introTitle');
  let finished=false,raf=0,audioCtx=null;
  const STAGES=[['外太空','OUTER SPACE'],['地球','EARTH'],['台灣','TAIWAN'],['台南','TAINAN']];
  const STAGE_MS=2000; /* 每段2秒 ≥1.5秒 */

  function finish(){
   if(finished)return;finished=true;
   try{sessionStorage.setItem('tainan-intro-seen','1')}catch(e){}
   cancelAnimationFrame(raf);
   overlay.classList.add('done');
   setTimeout(()=>overlay.remove(),900);
  }
  skipBtn.onclick=finish;

  /* ---------- 原創交響樂：創世紀感漸強（C大調日出進行，非查拉圖斯特拉） ---------- */
  function symphony(){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   audioCtx=new AC();const ctx=audioCtx,t0=ctx.currentTime+0.05;
   const master=ctx.createGain();master.gain.setValueAtTime(0.0001,t0);
   master.gain.exponentialRampToValueAtTime(0.5,t0+6.5);
   master.gain.setValueAtTime(0.5,t0+8.2);
   master.gain.exponentialRampToValueAtTime(0.0001,t0+10.5);
   const comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);
   const verb=ctx.createConvolver(); /* 簡易殘響 */
   const len=ctx.sampleRate*2.2,imp=ctx.createBuffer(2,len,ctx.sampleRate);
   for(let c=0;c<2;c++){const d=imp.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
   verb.buffer=imp;const wet=ctx.createGain();wet.gain.value=0.35;verb.connect(wet);wet.connect(master);
   const bus=ctx.createGain();bus.connect(master);bus.connect(verb);
   const F=m=>440*Math.pow(2,(m-69)/12);
   function tone(midi,start,dur,type,vol,attack=0.4,detune=0){
    const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
    o.type=type;o.frequency.value=F(midi);o.detune.value=detune;
    f.type='lowpass';f.frequency.setValueAtTime(type==='sawtooth'?900:2400,t0+start);
    f.frequency.linearRampToValueAtTime(type==='sawtooth'?2600:2400,t0+start+dur);
    g.gain.setValueAtTime(0.0001,t0+start);
    g.gain.exponentialRampToValueAtTime(vol,t0+start+attack);
    g.gain.setValueAtTime(vol,t0+start+dur-0.25);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+start+dur);
    o.connect(f);f.connect(g);g.connect(bus);o.start(t0+start);o.stop(t0+start+dur+0.1);
   }
   const strings=(notes,start,dur,vol)=>notes.forEach(n=>{tone(n,start,dur,'sawtooth',vol,0.7,-6);tone(n,start,dur,'sawtooth',vol,0.7,6);tone(n+12,start,dur,'triangle',vol*0.5,0.9);});
   const brass=(notes,start,dur,vol)=>notes.forEach(n=>{tone(n,start,dur,'sawtooth',vol,0.18);tone(n,start,dur,'square',vol*0.35,0.18);});
   function timpani(start,vol,roll=false){
    const hits=roll?14:1;
    for(let i=0;i<hits;i++){const s=start+i*0.09,v=vol*(roll?0.35+0.65*i/hits:1);
     const o=ctx.createOscillator(),g=ctx.createGain();
     o.type='sine';o.frequency.setValueAtTime(98,t0+s);o.frequency.exponentialRampToValueAtTime(49,t0+s+0.35);
     g.gain.setValueAtTime(v,t0+s);g.gain.exponentialRampToValueAtTime(0.0001,t0+s+0.5);
     o.connect(g);g.connect(bus);o.start(t0+s);o.stop(t0+s+0.55);}
   }
   function cymbal(start,dur,vol){
    const n=ctx.createBufferSource(),buf=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    n.buffer=buf;const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=6000;
    const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t0+start);
    g.gain.exponentialRampToValueAtTime(vol,t0+start+dur*0.8);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+start+dur);
    n.connect(f);f.connect(g);g.connect(bus);n.start(t0+start);
   }
   /* 段1 外太空：低弦微光 C–G 空五度 */
   strings([36,43,48],0,2.4,0.05);timpani(0,0.10);
   /* 段2 地球：弦樂升起 Am–F */
   strings([45,52,57],2,2.4,0.07);strings([41,48,53],3.2,2.2,0.07);timpani(2,0.14);
   /* 段3 台灣：銅管主題（原創旋律 C E G A G） */
   strings([48,55,60],4,2.4,0.08);brass([60],4.1,0.9,0.10);brass([64],4.9,0.9,0.11);brass([67],5.6,1.1,0.12);
   timpani(4,0.16,true);
   /* 段4 台南：全奏高潮 C 大調 + 定音鼓滾奏 + 鈸 */
   strings([48,52,55,60,64],6,3.4,0.10);brass([60,64,67,72],6.05,3.2,0.13);
   brass([69],7.0,1.0,0.12);brass([67],7.7,1.6,0.13);
   timpani(6,0.30,true);timpani(8.0,0.34);cymbal(6,2.6,0.05);cymbal(8.0,2.2,0.07);
  }

  /* ---------- 真3D場景 ---------- */
  async function run(){
   startBtn.style.display='none';skipBtn.style.display='block';
   symphony(); /* iPhone 點按後啟動聲音 */
   let THREE;
   try{THREE=await import('./three.module.js?v=3');}
   catch(e){finish();return;}
   const canvas=document.getElementById('introCanvas');
   const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
   const scene=new THREE.Scene();scene.background=new THREE.Color(0x02040c);
   const camera=new THREE.PerspectiveCamera(55,1,0.1,600);
   function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
   resize();addEventListener('resize',resize);

   /* 星場粒子（真深度分佈） */
   function stars(count,rMin,rMax,size,color){
    const pos=new Float32Array(count*3);
    for(let i=0;i<count;i++){
     const r=rMin+Math.random()*(rMax-rMin),th=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1);
     pos[i*3]=r*Math.sin(ph)*Math.cos(th);pos[i*3+1]=r*Math.cos(ph);pos[i*3+2]=r*Math.sin(ph)*Math.sin(th)-40;
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const sc=document.createElement('canvas');sc.width=sc.height=64;const sx=sc.getContext('2d');
    const sg=sx.createRadialGradient(32,32,0,32,32,32);sg.addColorStop(0,'rgba(255,255,255,1)');sg.addColorStop(0.4,'rgba(255,255,255,0.7)');sg.addColorStop(1,'rgba(255,255,255,0)');
    sx.fillStyle=sg;sx.fillRect(0,0,64,64);
    return new THREE.Points(g,new THREE.PointsMaterial({color,size,sizeAttenuation:true,transparent:true,opacity:0.95,map:new THREE.CanvasTexture(sc),depthWrite:false,blending:THREE.AdditiveBlending}));
   }
   const star1=stars(2600,60,240,0.55,0xffffff),star2=stars(900,40,160,0.9,0xbfd9ff),star3=stars(260,30,110,1.5,0xffe9b8);
   scene.add(star1,star2,star3);

   /* 地球：程序化紋理（海洋+大陸色塊+雲）+ 大氣光暈 shader */
   function earthTexture(){
    const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
    const grad=x.createLinearGradient(0,0,0,512);grad.addColorStop(0,'#7db8e8');grad.addColorStop(0.5,'#1b5fae');grad.addColorStop(1,'#7db8e8');
    x.fillStyle=grad;x.fillRect(0,0,1024,512);
    x.fillStyle='#3e9e5f';
    const blob=(cx,cy,r)=>{for(let i=0;i<26;i++){const a=Math.random()*6.28,d=Math.random()*r;
      x.beginPath();x.arc(cx+Math.cos(a)*d*1.7,cy+Math.sin(a)*d*0.8,r*(0.25+Math.random()*0.4),0,6.29);x.fill();}};
    blob(180,190,70);blob(300,330,48);blob(540,170,58);blob(580,300,62);blob(760,180,95);blob(880,350,42); /* 美洲/歐非/亞洲/澳洲示意 */
    x.fillStyle='#c9a86a';blob(575,285,34);blob(770,215,40);
    x.fillStyle='rgba(255,255,255,0.85)';x.fillRect(0,0,1024,26);x.fillRect(0,486,1024,26);
    x.fillStyle='rgba(255,255,255,0.35)';
    for(let i=0;i<130;i++){x.beginPath();x.ellipse(Math.random()*1024,40+Math.random()*432,26+Math.random()*60,5+Math.random()*9,0,0,6.29);x.fill();}
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
   }
   const earth=new THREE.Mesh(new THREE.SphereGeometry(10,64,64),
     new THREE.MeshStandardMaterial({map:earthTexture(),roughness:0.85,metalness:0.05}));
   earth.rotation.y=-2.15;scene.add(earth);
   const atmo=new THREE.Mesh(new THREE.SphereGeometry(10.55,64,64),new THREE.ShaderMaterial({
    vertexShader:'varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vN;void main(){float i=pow(0.72-dot(vN,vec3(0.0,0.0,1.0)),3.0);gl_FragColor=vec4(0.35,0.65,1.0,1.0)*i*1.6;}',
    blending:THREE.AdditiveBlending,side:THREE.BackSide,transparent:true,depthWrite:false}));
   scene.add(atmo);
   const sun=new THREE.DirectionalLight(0xfff3dd,2.6);sun.position.set(30,14,26);scene.add(sun);
   scene.add(new THREE.AmbientLight(0x33507a,1.1));

   /* 台灣輪廓（簡化多邊形，邊框線+著色，呼應台南島風格） */
   const TW=[[0.18,1.0],[0.42,0.92],[0.58,0.78],[0.66,0.6],[0.7,0.42],[0.66,0.22],[0.55,0.05],[0.42,-0.02],[0.3,0.12],[0.2,0.3],[0.12,0.52],[0.1,0.74],[0.12,0.9]];
   const shape=new THREE.Shape();TW.forEach((p,i)=>i?shape.lineTo(p[0]*10-4,p[1]*14-7):shape.moveTo(p[0]*10-4,p[1]*14-7));
   const twGroup=new THREE.Group();
   const twMesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),
     new THREE.MeshBasicMaterial({color:0x2e9e5b,transparent:true,opacity:0}));
   const twEdge=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(TW.map(p=>new THREE.Vector3(p[0]*10-4,p[1]*14-7,0.06))),
     new THREE.LineBasicMaterial({color:0xffe9a8,transparent:true,opacity:0}));
   twGroup.add(twMesh,twEdge);twGroup.position.set(0,0,11.5);twGroup.scale.setScalar(0.12);scene.add(twGroup);
   /* 台南光點（台灣西南部） */
   const tainan=new THREE.Mesh(new THREE.SphereGeometry(0.17,24,24),
     new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:0}));
   tainan.position.set(-1.55,-2.6,0.25);twGroup.add(tainan);
   const ring=new THREE.Mesh(new THREE.RingGeometry(0.3,0.38,40),
     new THREE.MeshBasicMaterial({color:0xffd34d,transparent:true,opacity:0,side:THREE.DoubleSide}));
   ring.position.copy(tainan.position);twGroup.add(ring);

   const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
   const lerp=(a,b,t)=>a+(b-a)*t;
   const tStart=performance.now();let curStage=-1;
   function frame(now){
    if(finished)return;
    const el=now-tStart,stage=Math.min(3,Math.floor(el/STAGE_MS)),p=ease(Math.min(1,(el-stage*STAGE_MS)/STAGE_MS));
    if(stage!==curStage){curStage=stage;label.textContent=STAGES[stage][0];sub.textContent=STAGES[stage][1];
     label.classList.remove('pop');void label.offsetWidth;label.classList.add('pop');}
    /* 鏡頭：外太空遠景 → 地球 → 台灣 → 台南 */
    const camZ=[150,52,26,18][stage],camZ0=[190,150,52,26][stage];
    camera.position.set(lerp(stage===0?14:6,0,p)*0.35,lerp(7,1.2,p),lerp(camZ0,camZ,p));
    camera.lookAt(0,0,0);
    earth.rotation.y+=0.0012+(stage===2?0.004*p:0);
    star1.rotation.y+=0.00016;star2.rotation.y+=0.0003;star3.rotation.y+=0.0005;
    const twIn=stage<2?0:stage===2?p:1;
    twMesh.material.opacity=twIn*0.96;twEdge.material.opacity=twIn;
    twGroup.scale.setScalar(lerp(0.12,stage===3?1.3:1.0,stage===2?p:(stage===3?p:0)));
    twGroup.position.x=stage===3?lerp(0,2.35,p):0;   /* 推向台南光點 */
    twGroup.position.y=stage===3?lerp(0,4.0,p):0;
    earth.material.transparent=true;earth.material.opacity=stage<2?1:stage===2?1-p*0.95:0.05;
    atmo.material.opacity=stage<2?1:stage===2?1-p:0;
    const tn=stage===3?p:0;tainan.material.opacity=tn;ring.material.opacity=tn*(0.55+0.45*Math.sin(now/180));
    ring.scale.setScalar(1+0.35*Math.sin(now/260));
    if(el>STAGE_MS*4){title.classList.add('show');setTimeout(finish,650);}
    renderer.render(scene,camera);
    raf=requestAnimationFrame(frame);
   }
   raf=requestAnimationFrame(frame);
  }
  startBtn.onclick=run;
 }
}
