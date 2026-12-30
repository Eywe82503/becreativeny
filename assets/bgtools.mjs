// Turns any picture file into a logo with no background, in the visitor's own browser.
// Uses the U2-Net (u2netp, Apache-2.0) model with ONNX Runtime Web (MIT) and PDF.js (Apache-2.0), all served from this site.
const V=new URL('./vendor/',import.meta.url).href;
let ortP=null, sessP=null, pdfP=null;
function ort(){ if(!ortP) ortP=import(V+'ort.wasm.bundle.min.mjs').then(m=>{const o=m.default||m; o.env.wasm.wasmPaths=V; o.env.wasm.numThreads=1; o.env.wasm.proxy=false; return o;}); return ortP; }
function session(){ if(!sessP) sessP=ort().then(o=>o.InferenceSession.create(V+'u2netp.onnx',{executionProviders:['wasm']}).then(s=>({o,s}))); return sessP; }
function pdf(){ if(!pdfP) pdfP=import(V+'pdf.min.mjs').then(p=>{p.GlobalWorkerOptions.workerSrc=V+'pdf.worker.min.mjs';return p;}); return pdfP; }
function loadImg(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=src;});}
export async function fileToCanvas(file,max=1200){
  const name=(file.name||'').toLowerCase(), isPdf=file.type==='application/pdf'||name.endsWith('.pdf');
  let src;
  if(isPdf){ const p=await pdf(); const doc=await p.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise; const pg=await doc.getPage(1);
    let vp=pg.getViewport({scale:1}); const k=Math.min(3,max/Math.max(vp.width,vp.height)); vp=pg.getViewport({scale:k});
    const c=document.createElement('canvas'); c.width=Math.round(vp.width); c.height=Math.round(vp.height); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height);
    await pg.render({canvasContext:x,viewport:vp}).promise; return c; }
  const url=URL.createObjectURL(file);
  try{ src=await loadImg(url); }catch(e){ URL.revokeObjectURL(url); throw new Error('unreadable'); }
  const w0=src.naturalWidth||src.width||800,h0=src.naturalHeight||src.height||800,k=Math.min(1,max/Math.max(w0,h0));
  const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w0*k)); c.height=Math.max(1,Math.round(h0*k)); c.getContext('2d').drawImage(src,0,0,c.width,c.height); URL.revokeObjectURL(url); return c;
}
export function hasAlpha(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let t=0;for(let i=3;i<d.length;i+=16){if(d[i]<250)t++;}return t>d.length/16*0.02;}
export function plainBackground(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,s=[];
  const add=(x,y)=>{const i=(y*w+x)*4;s.push([d[i],d[i+1],d[i+2]]);};
  for(let x=0;x<w;x+=Math.max(1,w/40|0)){add(x,0);add(x,h-1);} for(let y=0;y<h;y+=Math.max(1,h/40|0)){add(0,y);add(w-1,y);}
  const m=[0,1,2].map(j=>s.reduce((a,p)=>a+p[j],0)/s.length); const near=s.filter(p=>Math.hypot(p[0]-m[0],p[1]-m[1],p[2]-m[2])<40).length;
  return near/s.length>0.9?m:null;}
export function floodRemove(c,b){const w=c.width,h=c.height,x=c.getContext('2d'),id=x.getImageData(0,0,w,h),d=id.data,T=48,T2=86,seen=new Uint8Array(w*h),st=[];
  const dist=i=>Math.hypot(d[i]-b[0],d[i+1]-b[1],d[i+2]-b[2]);
  for(let i=0;i<w;i++){st.push(i,(h-1)*w+i);} for(let j=0;j<h;j++){st.push(j*w,j*w+w-1);}
  while(st.length){const q=st.pop();if(seen[q])continue;seen[q]=1;const i4=q*4,dd=dist(i4);if(dd>T2)continue;d[i4+3]=dd<=T?0:Math.round(d[i4+3]*(dd-T)/(T2-T));if(dd>T)continue;
    const px=q%w,py=q/w|0;if(px>0)st.push(q-1);if(px<w-1)st.push(q+1);if(py>0)st.push(q-w);if(py<h-1)st.push(q+w);}
  x.putImageData(id,0,0);return c;}
export async function aiRemove(c){const {o,s}=await session();const S=320,t=document.createElement('canvas');t.width=S;t.height=S;const tx=t.getContext('2d');tx.drawImage(c,0,0,S,S);
  const p=tx.getImageData(0,0,S,S).data;let mx=1;for(let i=0;i<p.length;i+=4){mx=Math.max(mx,p[i],p[i+1],p[i+2]);}
  const mean=[0.485,0.456,0.406],std=[0.229,0.224,0.225],f=new Float32Array(3*S*S);
  for(let i=0;i<S*S;i++){for(let k=0;k<3;k++){f[k*S*S+i]=(p[i*4+k]/mx-mean[k])/std[k];}}
  const out=await s.run({[s.inputNames[0]]:new o.Tensor('float32',f,[1,3,S,S])});const m=out[s.outputNames[0]].data;
  let lo=Infinity,hi=-Infinity;for(let i=0;i<S*S;i++){lo=Math.min(lo,m[i]);hi=Math.max(hi,m[i]);}
  const mk=document.createElement('canvas');mk.width=S;mk.height=S;const mx2=mk.getContext('2d'),md=mx2.createImageData(S,S);
  for(let i=0;i<S*S;i++){const v=Math.round(255*(m[i]-lo)/((hi-lo)||1));md.data[i*4+3]=v;}
  mx2.putImageData(md,0,0);
  const r=document.createElement('canvas');r.width=c.width;r.height=c.height;const rx=r.getContext('2d');rx.drawImage(mk,0,0,c.width,c.height);
  rx.globalCompositeOperation='source-in';rx.drawImage(c,0,0);return r;}
