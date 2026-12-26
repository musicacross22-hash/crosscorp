const $=i=>document.getElementById(i),cv=$('c');
/* ---------- MEDIDAS DEL DEPARTAMENTO (estimadas de las fotos) ---------- */
const BASE={W:3.05,L:4.9},ALTO=2.35;let D={...BASE};
let S; // sala calculada
function sala(){const W=D.W,L=D.L,e=L-4.9;
 return{W,L,Y:6+e,v1:[.9,2],v2:[3.1+e,4.3+e],bal:[.12,Math.min(2.7,W-.3)],coc:[0,L,1.12,L+.6],clo:[W-.43,3.7+e,W,4.25+e],
 b1:[2.05,4.75+e,W,6+e],b2:[2.25,4.25+e,W,4.75+e],
 zonas:[{n:'la cocina',r:[0,L-.68,1.15,L]},{n:'el clóset',r:[W-.45,3.28+e,W,3.7+e]},{n:'la entrada',r:[1.15,L-.3,2.05,6+e]},{n:'el baño',r:[1.3,L-.1,2.05,6+e]}],
 muros:[{r:0,x:0,a:0,b:L},{r:2,x:W,a:0,b:3.7+e},{r:1,y:0,a:0,b:W}]}}
/* ---------- ESTADO ---------- */
let P=[],sel=null,hist=[],mal=false; // P: [{id,x,y,r}]
const huella=(p,g=0)=>{const f=M[p.id],h=p.r%2?[f.w/2,f.d/2]:[f.d/2,f.w/2];return[p.x-h[0]-g,p.y-h[1]-g,p.x+h[0]+g,p.y+h[1]+g]};
const cruzan=(a,b)=>a[0]<b[2]-.004&&b[0]<a[2]-.004&&a[1]<b[3]-.004&&b[1]<a[3]-.004;
const area=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));
const alt=p=>{const f=M[p.id],h=f.h0||0;return[h,h+f.al]};
const frente=p=>{const f=M[p.id],n=DIR[p.r],b=huella(p),k=f.fr||0;return[b[0]+(n[0]<0?-k:n[0]>0?b[2]-b[0]:0),b[1]+(n[1]<0?-k:n[1]>0?b[3]-b[1]:0),n[0]>0?b[2]+k:n[0]<0?b[0]:b[2],n[1]>0?b[3]+k:n[1]<0?b[1]:b[3]]};
function choca(p,otros){const f=M[p.id],b=huella(p),h=alt(p);if(f.hueco)return false;
 if(b[0]<-.005||b[1]<-.005||b[2]>S.W+.005||b[3]>S.Y+.005)return true;
 for(const z of[[0,S.L,1.2,S.Y+1],S.b1,S.b2,S.clo])if(cruzan(b,z))return true;
 if(f.pared||f.al>1.2){for(const v of[S.v1,S.v2])if(b[0]<.12&&b[1]<v[1]-.004&&b[3]>v[0]+.004)return true;if(b[1]<.12&&b[0]<S.bal[1]&&b[2]>S.bal[0])return true}
 for(const o of otros){if(o===p||M[o.id].hueco)continue;const g=M[o.id];if(f.plano!==g.plano)continue;const k=alt(o);if(h[0]<k[1]&&k[0]<h[1]&&cruzan(b,huella(o)))return true}
 return false}
/* paso libre: hasta dónde llega una persona desde la puerta */
function paso(L){const c=.05,nx=Math.round(S.W/c),ny=Math.round(S.Y/c);
 const ob=[[0,S.L,1.2,S.Y],S.b1,S.b2,S.clo,...L.filter(p=>{const f=M[p.id];return!f.plano&&!f.hueco&&(f.h0||0)<.6}).map(p=>huella(p))];
 for(const r of[.45,.4,.35,.3,.25,.2]){const v=new Uint8Array(nx*ny);
  const ok=(i,j)=>{const x=(i+.5)*c,y=(j+.5)*c;if(x<r-.06||y<.08||x>S.W-r+.06||y>S.Y-.1)return false;for(const o of ob){const dx=Math.max(o[0]-x,0,x-o[2]),dy=Math.max(o[1]-y,0,y-o[3]);if(dx*dx+dy*dy<(r-.03)*(r-.03))return false}return true};
  const q=[],s=[Math.round(1.62/c),Math.round((S.Y-.45)/c)];if(ok(...s)){q.push(s);v[s[1]*nx+s[0]]=1}
  while(q.length){const[i,j]=q.pop();const x=(i+.5)*c,y=(j+.5)*c;if(y<.45&&x>S.bal[0]+.2&&x<S.bal[1]-.2)return r;
   for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const I=i+a,J=j+b;if(I>=0&&J>=0&&I<nx&&J<ny&&!v[J*nx+I]&&ok(I,J)){v[J*nx+I]=1;q.push([I,J])}}}}
 return 0}
/* ---------- ACOMODO AUTOMÁTICO ---------- */
const enMuro=(id,m,t)=>{const f=M[id];return m.y===0?{id,x:t,y:f.d/2,r:1}:{id,x:m.x?m.x-f.d/2:f.d/2,y:t,r:m.r}};
const hueco=()=>({id:'frigobar',x:.84,y:S.L+.6-.36,r:3});
const ORDEN=['cama2','camaj','cama1','velador','lavadora','sofa','sofach','comedor','refri','tv55','tv43','ropero','escritorio','escang','comoda','rack','mesa','librero','repisa','planta','lampara','alfombra','frigobar'];
const esCama=p=>p.id.startsWith('cama');
function candidatos(id,L){const f=M[id];if(f.hueco)return[hueco()];const c=[];
 if(id=='velador')for(const b of L.filter(esCama)){const w=M[b.id].w/2+f.w/2+.02,n=DIR[b.r],t=[n[1],-n[0]],k=-M[b.id].d/2+f.d/2;for(const s of[-1,1])c.push({id,r:b.r,x:b.x+n[0]*k+t[0]*s*w,y:b.y+n[1]*k+t[1]*s*w,ex:200})}
 if(f.libre){for(let x=.4;x<S.W-.3;x+=.12)for(let y=.4;y<S.L-.4;y+=.12)for(const r of[0,1])c.push({id,x,y,r})}
 else for(const m of S.muros)for(let t=m.a+f.w/2;t<=m.b-f.w/2+.001;t+=.05)c.push(enMuro(id,m,t));
 return c}
function nota(p,L,lista){const f=M[p.id],b=huella(p);let s=p.ex||0;const n=DIR[p.r],cam=L.find(esCama),sof=L.find(o=>o.id.startsWith('sofa'));
 for(const z of S.zonas)if(!f.pared&&!f.plano&&area(b,z.r)>.001)s-=300;
 const fz=frente(p),fa=(fz[2]-fz[0])*(fz[3]-fz[1]);if(f.fr)for(const o of[...L.filter(o=>!M[o.id].pared&&!M[o.id].plano).map(o=>huella(o)),[-9,-9,0,99],[S.W,-9,99,99],S.clo])s-=70*area(fz,o)/fa;
 if(!f.pared&&!f.plano)for(const o of L)if(M[o.id].fr&&!M[o.id].hueco){const g=frente(o);s-=60*area(b,g)/((g[2]-g[0])*(g[3]-g[1]))}
 if(!f.pared&&!f.plano){s-=90*Math.max(0,Math.min(b[2],S.bal[0]+1.3)-Math.max(b[0],S.bal[0]))*(b[1]<.6?1:0);if(p.r==1&&!f.libre)s-=12}
 if(esCama(p)){s+=p.r==2?40:0;if(p.r==1)s-=80;const nv=lista.filter(i=>i=='velador').length;for(const v of candidatos('velador',[p]).slice(0,2))if(nv&&!choca(v,[...L,p])&&!S.zonas.some(z=>cruzan(huella(v),z.r)))s+=25;s-=8*Math.abs(p.y-2)}
 else if(f.pared&&p.id.startsWith('tv')){const o=sof||cam;if(o){const m=DIR[o.r];if(m[0]==-n[0]&&m[1]==-n[1])s+=60-25*Math.abs(m[0]?p.y-o.y:p.x-o.x);else s-=20}}
 else if(p.id=='lavadora')s-=30*Math.hypot(p.x-.4,p.y-S.L);
 else if(p.id=='velador'){if(cam&&!p.ex)s-=90}
 else if(p.id=='refri')s-=14*Math.hypot(p.x-.6,p.y-S.L);
 else if(p.id.startsWith('esc'))s-=9*Math.min(Math.hypot(p.x,p.y-1.4),Math.hypot(p.x-S.W,p.y));
 else if(p.id=='comedor')s-=5*Math.hypot(p.x-.6,p.y-S.L)*.4;
 else if(p.id.startsWith('sofa'))s-=4*p.y;
 else if(p.id=='repisa'){const o=L.find(o=>o.id=='escritorio')||cam;if(o)s-=15*Math.hypot(p.x-o.x,p.y-o.y);if(cam&&o==cam&&p.r==cam.r)s+=20}
 else if(p.id=='alfombra'){const o=sof||cam;if(o)s-=20*Math.hypot(p.x-o.x-DIR[o.r][0]*.8,p.y-o.y-DIR[o.r][1]*.8)}
 else if(p.id=='rack'){const o=L.find(o=>o.id.startsWith('tv'));if(o)s-=30*Math.hypot(p.x-o.x,p.y-o.y)}
 else if(!f.libre){let c=9;for(const o of L)c=Math.min(c,Math.hypot(Math.max(0,b[0]-huella(o)[2],huella(o)[0]-b[2]),Math.max(0,b[1]-huella(o)[3],huella(o)[1]-b[3])));c=Math.min(c,b[1]);s-=6*c}
 return s}
function mejores(id,L,lista,k=1){return candidatos(id,L).filter(p=>!choca(p,L)).map(p=>[nota(p,L,lista),p]).filter(a=>a[0]>-250).sort((a,b)=>b[0]-a[0]).slice(0,k)}
function poner(id,L,lista){ // el mejor lugar que no corta el paso
 let cand=mejores(id,L,lista,400);if(!cand.length)return null;const f=M[id];if(f.pared||f.plano||f.hueco)return cand[0];
 let v=null,n=0;for(let i=0;i<cand.length&&n<26;i+=i<8?1:9){n++;const r=paso([...L,cand[i][1]]);if(r<.25)continue;const s=cand[i][0]+r*120;if(!v||s>v[0])v=[s,cand[i][1]]}return v}
function acomodar(ids){const l=[...ids].sort((a,b)=>ORDEN.indexOf(a)-ORDEN.indexOf(b));let mejor=null;
 const c0=candidatos(l[0]||'x0',[]);const ini=l.length?mejores(l[0],[],l,500):[];const pr=[];for(const c of ini)if(pr.length<7&&!pr.some(o=>o[1].r==c[1].r&&Math.hypot(o[1].x-c[1].x,o[1].y-c[1].y)<.18))pr.push(c);
 for(const[s0,p0]of pr){const L=[p0];let s=s0,f=0;for(const id of l.slice(1)){const r=poner(id,L,l);if(r){L.push(r[1]);s+=r[0]}else f++}
  s+=paso(L)*150-f*1000;if(!mejor||s>mejor.s)mejor={s,L,f}}
 if(!mejor)return{L:[],f:l.length};mejor.L.forEach(p=>delete p.ex);return mejor}
/* ---------- DISEÑOS LISTOS ---------- */
const DIS={
 todo:{n:'Completo',t:'Con sofá y comedor',f(){const W=S.W,tv=(S.v1[1]+S.v2[0])/2,l=S.L-1;return[['camaj',W-1.025,.8,2],['velador',W-.18,1.78,2],['sofach',W-.39,2.62,2],['escang',.2,1.5,0],['comedor',.25,tv+.2,0],['tv43',.035,tv,0],['lavadora',.3,l+.02,0],['frigobar',hueco().x,hueco().y,3],['repisa',W-.11,2.62,2],['repisa',W-.11,.8,2],['alfombra',W-1.4,2.62,0]]}},
 paso:{n:'Con más paso',t:'Sin sofá',f(){return acomodar(['cama2','velador','velador','tv43','escritorio','lavadora','mesa']).L.map(p=>[p.id,p.x,p.y,p.r])}}};
const piezas=k=>DIS[k].f().map(([id,x,y,r])=>({id,x,y,r}));
/* ---------- ESCENA ---------- */
const g3=crearMotor(cv);let est={},muros=[],cache={};
if(!g3){$('pista').textContent='Tu navegador no puede mostrar 3D. Prueba con Chrome o Safari actualizado.'}
const CEDRO='#B26533',ZOC='#54281B',VERDE='#1E4A40',PARED='#ECE8DE',MARCO='#3E2219';
function construir(){S=sala();if(!g3)return;[...Object.values(est),...muros.flatMap(m=>[m.g,m.c,m.v].filter(Boolean))].forEach(g3.borrar);est={};muros=[];
 const{W,L,Y}=S,H=ALTO,T=.12,up=g3.subir;let m=new Malla();
 m.caja(-T,-T,-.14,W+T,Y+T,-.012,'#B9B4A8',0,0);m.caja(0,0,-.02,W,Y,0,'#E6D3BA',1,0);
 m.caja(-T,-1.05,-.14,W+T,-T,-.03,'#C9B9A4',0,0);
 for(const h of[1,.88,.12])m.caja(-T+.02,-1.03,h-.02,W+T-.02,-.99,h+.02,VERDE);for(let i=0;i<=22;i++){const x=-T+.03+i*(W+2*T-.08)/22;m.caja(x,-1.02,-.03,x+.018,-1.002,1,VERDE,0,.002)}for(const x of[-T+.02,W+T-.06])for(const h of[1,.88,.12])m.caja(x,-1.03,h-.02,x+.04,-T,h+.02,VERDE);
 est.piso=up(m);
 // cocina: hueco bajo el cajón, a la derecha
 m=new Malla();const[a,b,c]=[S.coc[0]+.005,L,S.coc[2]];
 m.caja(a,b+.05,0,c,b+.6,.09,ZOC);m.caja(a,b+.02,.09,.6,b+.6,.84,CEDRO,2);m.caja(.6,b+.57,.09,c,b+.6,.84,CEDRO,2);m.caja(c-.025,b+.02,.09,c,b+.6,.84,CEDRO,2);m.caja(.6,b+.02,.68,c,b+.58,.84,CEDRO,2);m.caja(.6,b+.02,.09,c,b+.58,.11,CEDRO,2);
 for(const[u,w]of[[.02,.3],[.31,.59]]){m.caja(u,b,.11,w,b+.02,.83,CEDRO,2);m.cil(u<.1?.27:.34,b,.7,.013,-.02,'y',METAL)}m.caja(.615,b,.69,c-.01,b+.02,.83,CEDRO,2);m.cil(.86,b,.76,.013,-.02,'y',METAL);
 m.caja(a,b-.01,.84,c,b+.6,.88,'#565C5B',0,.005);m.caja(.1,b+.12,.881,.5,b+.46,.884,METAL,0,0);m.caja(.13,b+.15,.884,.47,b+.43,.886,'#7E8587',0,0);m.cil(.3,b+.5,.88,.012,.26,'h',METAL);m.caja(.29,b+.33,1.13,.31,b+.51,1.15,METAL);
 m.caja(.62,b+.12,.88,1.06,b+.46,.9,'#1F2323');for(const x of[.73,.95])m.cil(x,b+.29,.9,.07,.012,'h','#4A5052');
 m.caja(a,b+.585,.9,c,b+.6,1.42,'#A9BDC0');
 m.caja(a,b+.58,1.42,c,b+.6,2.2,CEDRO,2);for(const x of[a,.42,c-.02])m.caja(x,b+.27,1.42,x+.02,b+.6,2.2,CEDRO,2);for(const h of[1.42,1.68,1.93,2.18])m.caja(a,b+.27,h,x1(h),b+.6,h+.02,CEDRO,2);m.caja(.42,b+.27,1.42,c,b+.6,1.44,CEDRO,2);m.caja(.42,b+.27,1.76,c,b+.6,1.78,CEDRO,2);m.caja(.44,b+.25,1.78,c,b+.6,2.2,CEDRO,2);m.caja(a,b+.24,2.18,c,b+.6,H-.01,CEDRO,2);m.caja(.775,b+.248,1.79,.78,b+.252,2.17,ZOC);
 function x1(){return .43}
 est.coc=up(m);
 // clóset y repisas existentes
 m=new Malla();const q=S.clo;m.caja(q[0],q[1]+.02,0,q[2],q[3],H-.05,CEDRO,2);m.caja(q[0]+.004,q[1],.05,q[2]-.004,q[1]+.02,1.55,CEDRO,2);m.caja(q[0]+.004,q[1],1.56,q[2]-.004,q[1]+.02,H-.2,CEDRO,2);for(const h of[1,1.66])m.cil(q[0]+.06,q[1],h,.014,-.022,'y',METAL);
 for(const h of[.95,1.4,1.95])m.caja(2.27,q[3]-.24,h,q[0],q[3],h+.025,CEDRO,2,.01);
 est.clo=up(m);
 // techo (se ve solo desde adentro)
 m=new Malla();m.caja(-T,-T,H,W+T,Y+T,H+.08,'#F1EEE6',3,0);m.cil(W/2,2,H-.07,.13,.07,'h','#FBF6E6',5,.15);m.cil(1.6,L+.4,H-.07,.1,.07,'h','#FBF6E6',5,.12);est.techo=up(m);
 // muros
 const muro=(o,f,fc,fv)=>{const A=new Malla(),B=new Malla(),V=new Malla();f(A);fc(B);if(fv)fv(V);muros.push({...o,g:up(A),c:up(B),v:fv&&up(V)})};
 const CORTE='#8E968F';
 muro({oc:p=>p[0]<0},m=>{const ys=[-T,...S.v1,...S.v2,Y+T];for(let i=0;i<6;i+=2)m.caja(-T,ys[i],0,0,ys[i+1],H,PARED,3,0);for(const v of[S.v1,S.v2]){m.caja(-T,v[0],0,0,v[1],.75,PARED,3,0);m.caja(-T,v[0],2,0,v[1],H,PARED,3,0);
   for(const y of[v[0],(v[0]+v[1])/2-.02,v[1]-.04])m.caja(-.09,y,.75,-.03,y+.04,2,MARCO,2);for(const h of[.75,1.96])m.caja(-.09,v[0],h,-.03,v[1],h+.04,MARCO,2);
   for(const h of[.72,.86])m.caja(.004,v[0]-.03,h,.04,v[1]+.03,h+.035,VERDE);for(const y of[v[0]-.03,(v[0]+v[1])/2-.02,v[1]])m.caja(.004,y,.72,.04,y+.035,.89,VERDE);
   for(let i=0;i<5;i++)m.caja(.012,v[0]-.04,2.04-i*.075,.02,v[1]+.04,2.09-i*.075,'#F7F6F1',4,0);m.caja(.004,v[0]-.05,2.08,.07,v[1]+.05,2.15,'#F7F6F1')}
   for(const h of[1.35,1.93])m.caja(0,h>1.5?0:0,h,.012,h>1.5?.8:.85,h+.02,'#F6F3EA');m.caja(0,0,0,.015,L,.07,ZOC,2,0)},
  m=>m.caja(-T,-T,0,0,Y+T,.07,CORTE,0,0),m=>{for(const v of[S.v1,S.v2])m.caja(-.065,v[0]+.03,.78,-.055,v[1]-.03,1.97,'#BFE0E6',6,0)});
 muro({oc:p=>p[0]>W},m=>{m.caja(W,-T,0,W+T,Y+T,H,PARED,3,0);m.caja(W-.015,0,0,W,q[1],.07,ZOC,2,0)},m=>m.caja(W,-T,0,W+T,Y+T,.07,CORTE,0,0));
 muro({oc:p=>p[1]<0},m=>{const[x0,x1]=S.bal;m.caja(0,-T,0,x0,0,H,PARED,3,0);m.caja(x1,-T,0,W,0,H,PARED,3,0);m.caja(x0,-T,2.08,x1,0,H,PARED,3,0);for(const x of[x0,(x0+x1)/2-.03,x1-.05])m.caja(x,-.09,0,x+.05,-.02,2.08,MARCO,2);for(const h of[0,2.03])m.caja(x0,-.09,h,x1,-.02,h+.05,MARCO,2);
   for(let i=0;i<4;i++)m.caja(x0,.012,2.1-i*.075,x1,.02,2.15-i*.075,'#F7F6F1',4,0);m.caja(x0-.03,.004,2.14,x1+.03,.07,2.21,'#F7F6F1')},
  m=>m.caja(0,-T,0,W,0,.07,CORTE,0,0),m=>m.caja(S.bal[0]+.04,-.06,.05,S.bal[1]-.04,-.05,2.04,'#BFE0E6',6,0));
 muro({oc:p=>p[1]>Y},m=>{m.caja(0,L+.6,0,1.2,Y+T,H,PARED,3,0);m.caja(1.2,Y,2.05,2.05,Y+T,H,PARED,3,0);m.caja(1.2,Y,0,2.05,Y+.06,2.05,'#8F4A25',2);for(let i=1;i<6;i++)m.caja(1.21,Y-.003,i*.34,2.04,Y+.01,i*.34+.008,ZOC,0,0);for(const x of[1.2,2.02])m.caja(x,Y-.01,0,x+.03,Y+.05,2.05,ZOC,2);m.cil(1.3,Y,1,.02,-.05,'y',METAL)},
  m=>{m.caja(0,L+.6,0,1.2,Y+T,.07,CORTE,0,0);m.caja(1.2,Y,0,2.05,Y+T,.07,CORTE,0,0)});
 muro({oc:p=>p[1]>L-1.2||(p[0]>W+1&&p[1]>1.5)},m=>{m.caja(1.12,L-.02,0,1.2,Y,H,PARED,3,0)},m=>m.caja(1.12,L-.02,0,1.2,Y,.07,CORTE,0,0));
 muro({oc:p=>p[1]>S.b2[1]||(p[0]>W&&p[1]>-1)},m=>{for(const z of[S.b1,S.b2])m.caja(z[0],z[1],0,z[2],z[3],H,PARED,3,0);const y0=S.b1[1]+.25;m.caja(2.03,y0,0,2.051,y0+.76,2.03,'#8A4522',2);for(const y of[y0-.03,y0+.76])m.caja(2.02,y,0,2.051,y+.03,2.06,ZOC,2);m.cil(2.03,y0+.08,1,.022,-.05,'x',METAL);
   for(let i=0;i<4;i++)m.caja(2.07+(i%2)*.0,S.b1[1]-.13,1+i*.24,2.22,S.b1[1],1.02+i*.24,CEDRO,2)},
  m=>{for(const z of[S.b1,S.b2])m.caja(z[0],z[1],0,z[2],z[3],.07,CORTE,0,0)});
}
const mallaDe=(id,r)=>cache[id+r]||(cache[id+r]=g3.subir(mallaMueble(id,r)));
const pos=p=>[p.x,(M[p.id].h0||0)+(p===sel&&arr?.03:0),-p.y];
/* ---------- CÁMARA ---------- */
let vista='orb',az=.62,el=.72,zo=1,pan=[0,0],ad={x:1.62,y:5.6,g:-Math.PI/2,i:-.12},arr=null,animA=null;
let cam;
function camara(){const w=cv.width/cv.height;let p,f,fy,ar=[0,1,0],c=[S.W/2+pan[0],vista=='top'?0:.75,-(S.Y-.6)/2-pan[1]];
 if(vista=='in'){fy=w<1?1.35:1.05;p=[ad.x,1.55,-ad.y];f=[Math.cos(ad.g)*Math.cos(ad.i),Math.sin(ad.i),-Math.sin(ad.g)*Math.cos(ad.i)]}
 else{fy=vista=='top'?.3:.55;const e=vista=='top'?1.5706:el,a=vista=='top'?0:az;/* az 0 = desde el balcón */f=[-Math.sin(a)*Math.cos(e),-Math.sin(e),-Math.cos(a)*Math.cos(e)];if(vista=='top')ar=[0,0,-1];
  const B=mirar([0,0,0],f,ar),t=Math.tan(fy/2);let d=0;for(const x of[-.15,S.W+.15])for(const y of[-1.05,S.Y+.15])for(const h of vista=='top'?[0]:[0,2]){const q=[x-S.W/2,h-c[1],-y+(S.Y-.6)/2],k=dot(q,f);d=Math.max(d,Math.abs(dot(q,B.r))/(t*w*.93)-k,Math.abs(dot(q,B.u))/(t*.86)-k)}
  d/=zo;p=c.map((v,i)=>v-f[i]*d)}
 const m=mirar(p,f,ar);return cam={p,f,r:m.r,u:m.u,t:Math.tan(fy/2),w,M:mul(persp(fy,w,vista=='in'?.06:.5,60),m.m)}}
function rayo(e){const b=cv.getBoundingClientRect(),x=((e.clientX-b.left)/b.width*2-1)*cam.t*cam.w,y=(1-(e.clientY-b.top)/b.height*2)*cam.t;return uni(cam.f.map((v,i)=>v+cam.r[i]*x+cam.u[i]*y))}
function enPlano(d,h){const k=(h-cam.p[1])/d[1];return k>0&&k<60?[cam.p[0]+d[0]*k,-(cam.p[2]+d[2]*k)]:null}
function tocado(d){let m=null,mt=1e9;for(const p of P){const b=huella(p),h=alt(p),lo=[b[0],h[0],-b[3]],hi=[b[2],h[1],-b[1]];let a=0,z=1e9;for(let i=0;i<3;i++){let s=(lo[i]-cam.p[i])/d[i],e=(hi[i]-cam.p[i])/d[i];if(s>e)[s,e]=[e,s];a=Math.max(a,s);z=Math.min(z,e)}if(a<=z&&a<mt){mt=a;m=p}}return m}
const aPantalla=(x,y,h)=>{const v=[x,h,-y,1],M=cam.M,o=[0,1,3].map(i=>M[i]*v[0]+M[4+i]*v[1]+M[8+i]*v[2]+M[12+i]);return[(o[0]/o[2]+1)*50,(1-o[1]/o[2])*50]};
let pend=false;const pintar=()=>{if(!pend){pend=true;requestAnimationFrame(cuadro)}};
function cuadro(){pend=false;if(!g3)return;const b=cv.parentNode.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1),w=Math.round(b.width*k),h=Math.round(b.height*k);if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 camara();const lista=[{g:est.piso},{g:est.coc},{g:est.clo}],vid=[],som=[{g:est.piso},{g:est.coc},{g:est.clo},{g:est.techo}],pp=[cam.p[0],-cam.p[2]];
 if(vista=='in')lista.push({g:est.techo});
 for(const m of muros){const oc=vista!='in'&&(vista=='top'||m.oc(pp));lista.push({g:oc?m.c:m.g});if(m.v&&!oc)vid.push({g:m.v});som.push({g:m.g})}
 for(const p of P){const o={g:mallaDe(p.id,p.r),o:pos(p)};if(p===sel)o.hi=mal?[.75,.06,.03,.55]:vista=='in'?null:[.9,.32,.06,.2];lista.push(o);som.push(o)}
 const rects=[...P.filter(p=>!M[p.id].plano&&!M[p.id].pared&&!M[p.id].hueco).map(p=>huella(p)),S.coc,S.clo].map(b=>[(b[0]+b[2])/2,(b[1]+b[3])/2,(b[2]-b[0])/2,(b[3]-b[1])/2]);
 g3.dibujar({cam,lista,vid,sombra:som,rects,centro:[S.W/2,1.1,-S.Y/2]});
 const R=vista=='top'?[['Balcón',S.W/2,-.55],['Baño (sin foto)',S.W/2+1,S.Y-.6],['Entrada',1.62,S.Y-.2],['Cocina',.56,S.L+.3],['Clóset',S.W-.2,S.clo[1]+.28]]:[];
 $('rots').innerHTML=R.map(([t,x,y])=>{const q=aPantalla(x,y,0);return`<span class="rot" style="left:${q[0]}%;top:${q[1]}%">${t}</span>`}).join('')}
/* ---------- INTERFAZ ---------- */
let ta;function avisar(t){const a=$('avisar');a.textContent=t;a.hidden=false;clearTimeout(ta);ta=setTimeout(()=>a.hidden=true,3800)}
const copia=()=>P.map(p=>({...p})),cm=v=>Math.round(v*100);
const codigo=()=>[cm(D.W),cm(D.L)].join('_')+'.'+P.map(p=>[p.id,cm(p.x),cm(p.y),p.r].join('_')).join('.');
function leer(t){try{const[a,...l]=t.split('.'),[w,q]=a.split('_').map(Number);if(!(w>=260&&w<=380&&q>=440&&q<=580))return false;D={W:w/100,L:q/100};P=l.filter(Boolean).slice(0,30).map(s=>{const[i,x,y,r]=s.split('_');return{id:i,x:+x/100,y:+y/100,r:+r}}).filter(p=>Object.hasOwn(M,p.id)&&isFinite(p.x)&&isFinite(p.y)&&DIR[p.r]);return true}catch(e){return false}}
function guardar(){try{localStorage.setItem('depa1',codigo())}catch(e){}}
function marcar(){hist.push(copia());if(hist.length>40)hist.shift()}
function refrescar(){guardar();$('undo').disabled=!hist.length;
 const r=paso(P),t=[];t.push(r>=.25?`Paso libre hasta el balcón: <b>${r>=.45?'90 cm o más':'unos '+cm(r*2)+' cm'}</b>.`:r?'<span class="mal">El paso al balcón queda muy angosto (40 cm).</span>':'<span class="mal">No se puede llegar al balcón.</span>');
 const z=S.zonas.filter(z=>P.some(p=>!M[p.id].plano&&!M[p.id].pared&&!M[p.id].hueco&&area(huella(p),z.r)>.004)).map(z=>z.n);if(z.length)t.push(`<span class="mal">Hay un mueble tapando ${z.join(' y ')}.</span>`);
 $('estado').innerHTML=t.join(' ');
 $('sel').hidden=!sel;if(sel){const f=M[sel.id];$('sn').textContent=f.n;$('sm').textContent=`${cm(f.w)} × ${cm(f.d)} cm, alto ${cm(f.al)}`;$('girar').hidden=!!(f.pared||f.hueco)}
 document.querySelectorAll('.m[data-id]').forEach(b=>{const n=P.filter(p=>p.id==b.dataset.id).length,i=b.querySelector('i');i.hidden=!n;i.textContent=n});pistas();pintar()}
function pistas(){$('pista').textContent=vista=='in'?'Arrastra para mirar. Toca el piso para caminar.':sel?(M[sel.id].hueco?'Va fijo bajo el mesón.':'Arrastra el mueble para moverlo.'):vista=='top'?'Toca un mueble para moverlo.':'Arrastra para girar. Toca un mueble para moverlo.'}
function agregar(id){const f=M[id];if(f.hueco&&P.some(p=>p.id==id))return avisar('El frigobar ya está puesto.');if(P.length>=24)return avisar('Ya hay demasiados muebles para este espacio.');
 const ids=P.map(p=>p.id),r=poner(id,P,[...ids,id]);let n;
 const lejos=r&&r[0]-paso([...P,r[1]])*120<({lavadora:-50,velador:-60}[id]??-1e9),a0=lejos&&acomodar([...ids,id]);
 if(a0&&!a0.f&&P.length){marcar();P=a0.L;n=P.find(p=>p.id==id);avisar('Reacomodé todo para que quedara en su lugar.')}
 else if(r&&(paso([...P,r[1]])>=.25||f.pared||f.plano||f.hueco)){marcar();delete r[1].ex;P.push(n=r[1])}
 else{const a=acomodar([...ids,id]);if(a.f)return avisar(`No cabe: ${f.n} (${cm(f.w)} × ${cm(f.d)} cm). Quita algo y prueba de nuevo.`);marcar();P=a.L;n=P.find(p=>p.id==id);avisar('Reacomodé todo para que cupiera.')}
 sel=n;if(vista=='in')sel=null;refrescar()}
$('auto').onclick=()=>{if(!P.length)return avisar('Primero agrega algún mueble.');const a=acomodar(P.map(p=>p.id));if(a.f)return avisar('No encontré un orden donde quepa todo dejando paso. Quita algún mueble.');marcar();P=a.L;sel=null;refrescar();avisar('Listo, quedó acomodado.')};
$('undo').onclick=()=>{if(hist.length){P=hist.pop();sel=null;refrescar()}};
$('link').onclick=async()=>{const u=location.origin+location.pathname+'#'+codigo();try{await navigator.clipboard.writeText(u);avisar('Link copiado. Quien lo abra verá este mismo orden.')}catch(e){location.hash=codigo();avisar('El link quedó en la barra de direcciones. Cópialo desde ahí.')}};
$('quitar').onclick=()=>{marcar();P=P.filter(p=>p!==sel);sel=null;refrescar()};
$('girar').onclick=()=>{const v={...sel};for(let k=1;k<4;k++){const n={...v,r:(v.r+k)%4},f=M[v.id],h=n.r%2?[f.w/2,f.d/2]:[f.d/2,f.w/2];n.x=Math.max(h[0],Math.min(S.W-h[0],n.x));n.y=Math.max(h[1],n.y);if(!choca(n,P.filter(p=>p!==sel))){marcar();Object.assign(sel,n);return refrescar()}}avisar('Aquí no hay espacio para girarlo.')};
document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{vista=b.dataset.v;zo=1;pan=[0,0];sel=null;if(vista=='in')ad={x:1.62,y:S.Y-.35,g:-Math.PI/2-.12,i:-.16};document.querySelectorAll('.seg button').forEach(o=>o.setAttribute('aria-pressed',o===b));refrescar()});
/* arrastrar: se pega solo al muro más cercano */
function mover(p,x,y){const f=M[p.id];if(f.hueco)return;let m=null;if(!f.libre)for(const w of S.muros){const c=enMuro(p.id,w,Math.max(w.a+f.w/2,Math.min(w.b-f.w/2,w.y===0?x:y))),d=Math.hypot(c.x-x,c.y-y);if(!m||d<m.d)m={d,c}}
 let n;if(m&&(f.pared||m.d<.38))n=m.c;else{const h=p.r%2?[f.w/2,f.d/2]:[f.d/2,f.w/2];n={x:Math.max(h[0],Math.min(S.W-h[0],x)),y:Math.max(h[1],Math.min(S.Y-h[1],y)),r:p.r}}
 p.x=n.x;p.y=n.y;p.r=n.r;mal=choca(p,P);if(!mal)arr.ok={x:p.x,y:p.y,r:p.r}}
const pt=new Map();let mov=0,pin=null;
cv.onpointerdown=e=>{if(!cam)return;cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,{x:e.clientX,y:e.clientY});mov=0;if(pt.size==2){soltar();const[a,b]=[...pt.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y),z:zo,x:(a.x+b.x)/2,y:(a.y+b.y)/2};return}
 if(vista!='in'&&sel&&!M[sel.id].hueco){const d=rayo(e);if(tocado(d)===sel){const h=(M[sel.id].h0||0)+M[sel.id].al/2,q=enPlano(d,h);if(q)arr={h,dx:sel.x-q[0],dy:sel.y-q[1],ok:{x:sel.x,y:sel.y,r:sel.r},ini:copia()}}}};
cv.onpointermove=e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;mov+=Math.abs(dx)+Math.abs(dy);
 if(pt.size==2&&pin&&vista!='in'){const[a,b]=[...pt.values()];zo=Math.max(.7,Math.min(4,pin.z*Math.hypot(a.x-b.x,a.y-b.y)/pin.d));const X=(a.x+b.x)/2,Y=(a.y+b.y)/2;correr(X-pin.x,Y-pin.y);pin.x=X;pin.y=Y;return pintar()}
 if(mov<7)return;
 if(arr){const q=enPlano(rayo(e),arr.h);if(q)mover(sel,q[0]+arr.dx,q[1]+arr.dy)}
 else if(vista=='in'){ad.g+=dx*.005;ad.i=Math.max(-1.1,Math.min(.7,ad.i+dy*.005))}
 else if(vista=='top')correr(dx,dy);
 else{az-=dx*.008;el=Math.max(.15,Math.min(1.5,el+dy*.006))}
 pintar()};
function correr(dx,dy){const k=.012/zo,a=vista=='top'?0:az;const l=(v,m)=>Math.max(-m,Math.min(m,v));pan[0]=l(pan[0]-(dx*Math.cos(a)+dy*Math.sin(a))*k,2);pan[1]=l(pan[1]-(dx*Math.sin(a)-dy*Math.cos(a))*k,3)}
function soltar(){if(arr){if(mal){Object.assign(sel,arr.ok);avisar('Ahí no cabe. Lo dejé en el último lugar donde sí cabía.')}if(mov>=7){hist.push(arr.ini)}arr=null;mal=false;refrescar()}}
cv.onpointerup=cv.onpointercancel=e=>{const uno=pt.size==1;pt.delete(e.pointerId);if(pt.size<2)pin=null;const toque=uno&&mov<7&&e.type=='pointerup';if(arr&&!toque)return soltar();arr=null;
 if(!toque)return;const d=rayo(e);if(vista=='in'){const q=enPlano(d,0);if(q)caminar(q);return}sel=tocado(d)||null;refrescar()};
cv.addEventListener('wheel',e=>{e.preventDefault();if(vista!='in'){zo=Math.max(.7,Math.min(4,zo*Math.exp(-e.deltaY*.0012)));pintar()}},{passive:false});
function caminar([x,y]){const r=.22,ob=[[0,S.L,1.2,S.Y],S.b1,S.b2,S.clo,...P.filter(p=>!M[p.id].plano&&!M[p.id].pared&&!M[p.id].hueco).map(p=>huella(p))];x=Math.max(r,Math.min(S.W-r,x));y=Math.max(r,Math.min(S.Y-r,y));
 if(ob.some(o=>x>o[0]-r&&x<o[2]+r&&y>o[1]-r&&y<o[3]+r))return avisar('Ahí hay algo. Toca una parte libre del piso.');
 const a={...ad},t0=performance.now(),du=matchMedia('(prefers-reduced-motion:reduce)').matches?1:650;cancelAnimationFrame(animA);(function f(){const k=Math.min(1,(performance.now()-t0)/du),s=k*k*(3-2*k);ad.x=a.x+(x-a.x)*s;ad.y=a.y+(y-a.y)*s;pintar();if(k<1)animA=requestAnimationFrame(f)})()}
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;if(e.key=='Escape'&&sel){sel=null;refrescar()}if((e.key=='Delete'||e.key=='Backspace')&&sel)$('quitar').click();if(e.key=='r'&&sel&&!$('girar').hidden)$('girar').click()});
/* catálogo con miniaturas hechas por el mismo motor */
function catalogo(){const G={};for(const i in M)(G[M[i].g]=G[M[i].g]||[]).push(i);
 $('cat').innerHTML=`<section><h2>Diseños listos</h2><div class="g dis">${Object.entries(DIS).map(([k,d])=>`<button class="m" data-k="${k}"><canvas width="240" height="150"></canvas>${d.n}<small>${d.t}</small></button>`).join('')}</div></section>`+Object.entries(G).map(([g,l])=>`<section><h2>${g}</h2><div class="g">${l.map(i=>`<button class="m" data-id="${i}"><canvas width="200" height="160"></canvas><i hidden></i>${M[i].n}<small>${cm(M[i].w)} × ${cm(M[i].d)} cm</small></button>`).join('')}</div></section>`).join('')+
 `<details><summary>Corregir medidas</summary><p>Las estimé de las fotos. Cámbialas cuando midas.</p><label for="mw">Ancho <output id="ow"></output></label><input type="range" id="mw" min="260" max="380" step="5"><label for="ml">Del balcón a la cocina <output id="ol"></output></label><input type="range" id="ml" min="440" max="580" step="5"></details>`;
 document.querySelectorAll('.dis .m').forEach(b=>b.onclick=()=>{const n=piezas(b.dataset.k);if(n.some(p=>choca(p,n)))return avisar('Con esas medidas este diseño no cabe.');marcar();P=n;sel=null;refrescar();$('cat').scrollTo({left:0,top:0})});
 document.querySelectorAll('.m[data-id]').forEach(b=>{const id=b.dataset.id,f=M[id];b.onclick=()=>agregar(id);if(!g3)return;cv.width=200;cv.height=160;const fy=.4,fr=uni([-.55,-.42,-.72]),R=Math.hypot(f.w,f.d,f.al)/2+({escritorio:.12,mesa:.12,velador:.17}[id]||.02),p=fr.map((v,i)=>-v*R/Math.sin(fy/2)*.93+(i==1?f.al/2:0)),m=mirar(p,fr);
  if(id=='velador')p[1]+=.16;g3.dibujar({cam:{p,M:mul(persp(fy,1.25,.05,40),mirar(p,fr).m)},lista:[{g:mallaDe(id,3)}]});b.querySelector('canvas').getContext('2d').drawImage(cv,0,0)});
 const v=()=>{$('mw').value=cm(D.W);$('ml').value=cm(D.L);$('ow').textContent=D.W.toFixed(2).replace('.',',')+' m';$('ol').textContent=D.L.toFixed(2).replace('.',',')+' m'};v();
 for(const i of['mw','ml']){$(i).oninput=()=>{D={W:$('mw').value/100,L:$('ml').value/100};construir();sel=null;v();pintar()};
  $(i).onchange=()=>{const a=acomodar(P.map(p=>p.id));if(P.length&&!a.f)P=a.L;else if(a.f)avisar('Con esas medidas no cabe todo. Quita algún mueble.');hist=[];refrescar()}}}
/* ---------- INICIO ---------- */
S=sala();let ok=location.hash.length>4&&leer(decodeURIComponent(location.hash.slice(1)));
if(!ok)try{const t=localStorage.getItem('depa1');ok=t&&leer(t)}catch(e){}
construir();catalogo();
if(!ok)P=piezas('todo');
/* a quien ya tenía un orden guardado se le muestra el diseño completo una sola vez; Deshacer lo recupera */
else if(!location.hash)try{if(!localStorage.getItem('depa-todo')){marcar();P=piezas('todo')}}catch(e){}
try{localStorage.setItem('depa-todo','1')}catch(e){}
function miniDis(){if(!g3)return;const a=[P,vista,az];document.querySelectorAll('.dis .m').forEach(b=>{P=piezas(b.dataset.k);vista='orb';cuadro();const x=b.querySelector('canvas'),k=Math.min(x.width/cv.width,x.height/cv.height)*1.18;x.getContext('2d').drawImage(cv,(x.width-cv.width*k)/2,(x.height-cv.height*k)/2,cv.width*k,cv.height*k)});[P,vista,az]=a}
miniDis();refrescar();new ResizeObserver(pintar).observe($('sala'));
