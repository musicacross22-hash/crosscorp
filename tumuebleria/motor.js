/* ===== DATOS DEL LOCAL: lo único que hay que cambiar para cada mueblería ===== */
const LOCAL={
 nombre:'Tu Mueblería',
 whatsapp:'',            // Ej: '56912345678'. Vacío = modo muestra (el cliente elige a quién mandarlo)
 direccion:'Dirección de tu taller',
 horario:'Tu horario de atención',
 // Tarifas de ejemplo en pesos por m² de madera. Cada taller pone las suyas.
 tarifas:{pino:42000,mela:36000,lenga:78000,rauli:88000,roble:115000},
 base:60000, porFrente:14000, margen:0.12
};
// Para mostrarla con el nombre de un local: /tumuebleria/?local=Muebles%20Pérez
try{const q=new URLSearchParams(location.search).get('local');if(q&&q.trim())LOCAL.nombre=q.trim().slice(0,40)}catch(e){}

/* ===== CATÁLOGO ===== */
const MADERAS=[
 {id:'pino',n:'Pino',c:'#E2BF8C',d:'Clara y liviana. La más económica de las macizas; se marca con los golpes, así que va mejor en estantes y dormitorios.'},
 {id:'rauli',n:'Raulí',c:'#B5704A',d:'Nativa chilena de tono rojizo. Fácil de trabajar y estable, muy usada en puertas y clósets.'},
 {id:'roble',n:'Roble',c:'#C39A6B',d:'Dura y pesada, con la veta marcada. Para mesas y muebles de uso diario.'},
 {id:'lenga',n:'Lenga',c:'#CC8E63',d:'Del sur de Chile, de veta fina y pareja. Queda muy bien al natural.'},
 {id:'mela',n:'Melamina',c:'#D8D2C7',d:'Tablero con cubierta lista. Fácil de limpiar y de color parejo; no se lija ni se barniza.'}
];
const ACABADOS=[{id:'nat',n:'Natural',c:null},{id:'nogal',n:'Nogal',c:'#6F4529'},{id:'blanco',n:'Blanco',c:'#F1EEE8'},{id:'salvia',n:'Verde salvia',c:'#8FA38F'},{id:'gris',n:'Gris humo',c:'#8E8A84'},{id:'negro',n:'Negro mate',c:'#2F2C29'}];
const TIRADORES=[{id:'negro',n:'Negro',c:'#26231F'},{id:'bronce',n:'Bronce',c:'#B08D4F'},{id:'sin',n:'Sin tirador',c:null}];
const TIPOS={
 closet:{n:'Clóset',def:[180,210,60,4],lim:[[60,300],[160,260],[40,70]],div:['Puertas','puerta','puertas',1,6],frente:'puertas'},
 estante:{n:'Estante',def:[90,190,32,4],lim:[[40,240],[60,250],[20,50]],div:['Repisas','repisa','repisas',0,8]},
 rack:{n:'Rack TV',def:[180,50,40,3],lim:[[90,300],[35,80],[30,55]],div:['Compartimentos','compartimento','compartimentos',1,5],frente:'puertas'},
 comoda:{n:'Cómoda',def:[110,85,45,3],lim:[[50,180],[50,130],[35,60]],div:['Filas de cajones','fila de cajones','filas de cajones',1,6],frente:'cajones'},
 mesa:{n:'Mesa',def:[160,75,90,0],lim:[[60,300],[40,110],[50,120]]},
 escritorio:{n:'Escritorio',def:[130,75,60,3],lim:[[90,200],[68,110],[45,80]],div:['Cajones','cajón','cajones',1,4],frente:'cajones'}
};
const IDEAS=[
 {t:'Clóset de dormitorio',d:{tipo:'closet',an:200,al:230,pr:60,div:4,mad:'lenga',aca:'nat',fre:'blanco',tir:'negro'}},
 {t:'Comedor para ocho',d:{tipo:'mesa',an:220,al:75,pr:95,div:0,mad:'roble',aca:'nat',fre:'nat',tir:'negro'}},
 {t:'Rack bajo para el living',d:{tipo:'rack',an:200,al:48,pr:42,div:3,mad:'roble',aca:'nogal',fre:'nogal',tir:'bronce'}},
 {t:'Biblioteca alta',d:{tipo:'estante',an:120,al:220,pr:32,div:5,mad:'rauli',aca:'nat',fre:'nat',tir:'negro'}},
 {t:'Cómoda de seis cajones',d:{tipo:'comoda',an:120,al:85,pr:45,div:3,mad:'pino',aca:'nat',fre:'salvia',tir:'bronce'}},
 {t:'Escritorio con cajonera',d:{tipo:'escritorio',an:140,al:75,pr:60,div:3,mad:'lenga',aca:'nat',fre:'negro',tir:'sin'}}
];
const busca=(l,id)=>l.find(x=>x.id===id)||l[0];
const pesos=n=>'$'+Math.round(n).toLocaleString('es-CL');
const limpiar=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function normalizar(d){
 const T=TIPOS[d.tipo]?d.tipo:'closet',t=TIPOS[T],ac=(v,[a,b],def)=>{v=Math.round(+v);return v?Math.max(a,Math.min(b,v)):def};
 return {tipo:T,an:ac(d.an,t.lim[0],t.def[0]),al:ac(d.al,t.lim[1],t.def[1]),pr:ac(d.pr,t.lim[2],t.def[2]),
  div:t.div?Math.max(t.div[3],Math.min(t.div[4],Math.round(+d.div)||0)):0,
  mad:busca(MADERAS,d.mad).id,aca:busca(ACABADOS,d.aca).id,fre:busca(ACABADOS,d.fre).id,tir:busca(TIRADORES,d.tir).id};
}
function textoDiv(d){const v=TIPOS[d.tipo].div;return v?d.div+' '+(d.div===1?v[1]:v[2]):''}
function ficha(d){
 const t=TIPOS[d.tipo],f=[['Mueble',t.n+(t.div?', '+textoDiv(d):'')],['Medidas',`${d.an} × ${d.al} × ${d.pr} cm`],['Madera',busca(MADERAS,d.mad).n],['Acabado',busca(ACABADOS,d.aca).n]];
 if(t.frente)f.push(['Color de '+t.frente,busca(ACABADOS,d.fre).n],['Tiradores',busca(TIRADORES,d.tir).n]);
 return f;
}

/* ===== PIEZAS: cada mueble es una lista de tablas (centro y tamaño en cm) ===== */
function piezas(d){
 const P=[],W=d.an,H=d.al,D=d.pr,t=1.8;
 const add=(x,y,z,w,h,p,m='madera',mov)=>{P.push({c:[x,y,z],s:[w,h,p],m,mov})};
 const tirador=(x,y,z,vert,mov,largo)=>{if(d.tir==='sin')return;
  const l=largo;vert?add(x,y,z+2.4,1,l,1,'metal',mov):add(x,y,z+2.4,l,1,1,'metal',mov);
  for(const s of[-1,1])vert?add(x,y+s*l*.38,z+1,.8,.8,2.4,'metal',mov):add(x+s*l*.38,y,z+1,.8,.8,2.4,'metal',mov)};
 // caja: laterales, piso, techo y fondo entre y0 y H
 const caja=(y0,df,x0=-W/2,w=W)=>{const h=H-y0,cy=y0+h/2,zc=-(D-df)/2,cx=x0+w/2;
  add(x0+t/2,cy,zc,t,h,df);add(x0+w-t/2,cy,zc,t,h,df);
  add(cx,y0+t/2,zc,w-2*t,t,df);add(cx,H-t/2,zc,w-2*t,t,df);
  add(cx,cy,-D/2+.5,w-2*t,h-2*t,1,'fondo')};
 const cajon=(x,y,w,h,z,i)=>{const mov={corre:Math.min(D*.55,30)*(1-i*.22)},g=.25;
  add(x,y,z,w-2*g,h-2*g,t,'frente',mov);tirador(x,y+(h>16?h*.18:0),z+t/2,false,mov,Math.min(w*.4,24));
  const bw=w-6,bh=h*.62,bd=D-9,zb=z-t/2-bd/2,by=y-h/2+bh/2+1.5;
  add(x-bw/2+.6,by,zb,1.2,bh,bd,'fondo',mov);add(x+bw/2-.6,by,zb,1.2,bh,bd,'fondo',mov);add(x,by,zb-bd/2+.6,bw-2.4,bh,1.2,'fondo',mov);add(x,by-bh/2+.5,zb,bw-2.4,1,bd-1.2,'fondo',mov)};
 const puerta=(xa,w,y0,h,izq,z)=>{const g=.2,mov={bx:izq?xa:xa+w,bz:z-t/2,dir:izq?-1:1};
  add(xa+w/2,y0+h/2,z,w-2*g,h-2*g,t,'frente',mov);
  const alto=h>90;tirador(izq?xa+w-4.5:xa+4.5,y0+(alto?h*.5:h*.62),z+t/2,true,mov,alto?Math.min(28,h*.14):Math.min(12,h*.35))};
 const df=D-t,zf=D/2-t/2,zi=-t/2;
 if(d.tipo==='closet'){
  add(0,3.5,-2,W-4,7,D-6,'fondo');caja(7,df);
  const n=d.div,dw=W/n,pares=Math.ceil(n/2);
  for(let i=0;i<n;i++)puerta(-W/2+i*dw,dw,7,H-7,i%2===0&&!(i===n-1&&n>1),zf);
  for(let k=0;k<pares;k++){
   const a=-W/2+(k?k*2*dw:t),b=k===pares-1?W/2-t:-W/2+(k+1)*2*dw,cx=(a+b)/2,w=b-a;
   if(k)add(a,7+(H-7)/2,zi-1,t,H-7-2*t,df-3);
   add(cx,H-38,zi-1,w-t,t,df-4);
   if(k===pares-1&&pares>1)for(let r=1;r<5;r++)add(cx,7+(H-45)*r/5,zi-1,w-t,t,df-4);
   else{add(cx,H-45,-2,w-t,2.6,2.6,'metal');add(cx,7+38,zi-1,w-t,t,df-4)}
  }
 }else if(d.tipo==='estante'){
  caja(5,D);add(0,2.5,-1,W-2*t,5,D-4,'fondo');
  for(let i=1;i<=d.div;i++)add(0,5+(H-5)*i/(d.div+1),.4,W-2*t,t,D-1.6);
  if(W>130)add(0,5+(H-5)/2,.2,t,H-5-2*t,D-1.8);
 }else if(d.tipo==='rack'){
  const p=Math.min(14,H*.28),n=d.div,dw=W/n;caja(p,df);
  for(const x of[-1,1])for(const z of[-1,1])add(x*(W/2-12),p/2,z*(D/2-7),4,p,4,'metal');
  for(let i=0;i<n;i++){const xa=-W/2+i*dw;if(i)add(xa,p+(H-p)/2,zi,t,H-p-2*t,df-1);
   if(n>=3&&n%2&&i===(n-1)/2)add(xa+dw/2,p+(H-p)*.5,zi,dw-t,t,df-3);
   else puerta(xa,dw,p,H-p,i<n/2,zf)}
 }else if(d.tipo==='comoda'){
  const p=10,cols=W>100?2:1,cw=W/cols,rh=(H-p-3)/d.div;
  add(0,H-1.5,0,W+1,3,D+1);caja(p,df);
  for(const x of[-1,1])for(const z of[-1,1])add(x*(W/2-5),p/2,z*(D/2-5),4.5,p,4.5);
  if(cols>1)add(0,p+(H-p)/2,zi,t,H-p-2*t,df-1);
  for(let r=0;r<d.div;r++)for(let c=0;c<cols;c++)cajon(-W/2+cw*(c+.5),p+rh*(r+.5),cw,rh,zf,r+c*.5);
 }else if(d.tipo==='mesa'){
  const L=7,T=4;add(0,H-T/2,0,W,T,D);
  for(const x of[-1,1])for(const z of[-1,1])add(x*(W/2-L/2-4),(H-T)/2,z*(D/2-L/2-4),L,H-T,L);
  for(const z of[-1,1])add(0,H-T-4.5,z*(D/2-7.5),W-2*L-8,9,2.2);
  for(const x of[-1,1])add(x*(W/2-7.5),H-T-4.5,0,2.2,9,D-2*L-8);
 }else{
  const T=3,cw=Math.min(42,W*.36),x0=W/2-cw-2,y0=8,h=H-T-y0,rh=h/d.div;
  add(0,H-T/2,0,W,T,D);
  add(x0+t/2,y0+h/2,zi-1,t,h,df-3);add(x0+cw-t/2,y0+h/2,zi-1,t,h,df-3);add(x0+cw/2,y0+t/2,zi-1,cw-2*t,t,df-3);add(x0+cw/2,y0+h/2,-D/2+2.5,cw-2*t,h,1,'fondo');
  for(const x of[x0+3,x0+cw-3])for(const z of[-1,1])add(x,y0/2,z*(D/2-6),4,y0,4);
  for(const z of[-1,1])add(-W/2+6,(H-T)/2,z*(D/2-6),5.5,H-T,5.5);
  add(-W/2+6,H-T-4,0,2.2,8,D-17);add((-W/2+x0)/2+4,H-T-4,-D/2+6,x0+W/2-9,8,2.2);
  for(let i=0;i<d.div;i++)cajon(x0+cw/2,y0+rh*(i+.5),cw,rh,zf-1.5,i);
 }
 return P;
}
function valor(d){
 let m2=0,fr=0;
 for(const p of piezas(d)){if(p.m==='metal')continue;const s=[...p.s].sort((a,b)=>b-a);m2+=s[0]*s[1]/1e4*(p.m==='fondo'?.35:1);if(p.m==='frente')fr++}
 const v=LOCAL.base+m2*LOCAL.tarifas[d.mad]+fr*LOCAL.porFrente,r=x=>Math.round(x/1e4)*1e4;
 return [r(v*(1-LOCAL.margen)),r(v*(1+LOCAL.margen))];
}
const textoValor=d=>valor(d).map(pesos).join(' – ');

/* ===== DISEÑO <-> LINK ===== */
const CAMPOS=['tipo','an','al','pr','div','mad','aca','fre','tir'];
const aCodigo=d=>CAMPOS.map(k=>d[k]).join('-');
function deCodigo(s){const v=String(s).split('-');if(v.length!==CAMPOS.length||!TIPOS[v[0]])return null;const o={};CAMPOS.forEach((k,i)=>o[k]=v[i]);return normalizar(o)}

/* ===== VISOR 3D (WebGL, sin librerías) ===== */
const VS=`attribute vec3 p,n;uniform mat4 M,V;uniform vec3 S;varying vec3 l,N,w;varying vec3 u;
void main(){l=p*S;u=n;vec4 q=M*vec4(l,1.);w=q.xyz;N=(M*vec4(n,0.)).xyz;gl_Position=V*q;}`;
const FS=`precision highp float;varying vec3 l,N,w,u;uniform vec3 S,C,E;uniform float G,Z,K,B;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.15;}
void main(){
 if(K>1.5){ // persona de referencia
  vec2 q=vec2(abs(l.x),l.y+85.);float a=length(q-vec2(0.,158.))-11.;
  vec2 b=abs(q-vec2(0.,116.))-vec2(10.,20.);float t=length(max(b,0.))-9.;
  vec2 g=abs(q-vec2(9.,48.))-vec2(1.5,42.);float r=length(max(g,0.))-6.;
  float s=min(a,min(t,r));float o=1.-smoothstep(-.6,.6,s);if(o<.02)discard;gl_FragColor=vec4(vec3(.16,.27,.23)*o*.42,o*.42);return;}
 if(K>.5){ // sombra en el piso
  vec2 d=abs(l.xz)-C.xy;float s=length(max(d,0.))+min(max(d.x,d.y),0.);
  float o=.34*(1.-smoothstep(-14.,26.,s));gl_FragColor=vec4(vec3(.1,.08,.05)*o,o);return;}
 vec3 c=C;vec3 q=S.x>=S.y&&S.x>=S.z?l.xyz:(S.y>=S.z?l.yxz:l.zxy);
 float v=q.y+q.z*.8+Z*37.,x=q.x+Z*91.;
 float f=fb(vec2(x*.022,v*.32)),r=sin(v*.55+fb(vec2(x*.011,v*.06))*11.),fi=ns(vec2(x*.16,v*5.));
 c*=1.+G*((f-.5)*.42+r*.055+(fi-.5)*.13);
 vec3 a=S*.5-abs(l)+abs(u)*99.;float e=min(a.x,min(a.y,a.z));c*=mix(.74,1.,smoothstep(0.,.55,e));
 vec3 m=normalize(N),L=normalize(vec3(.45,.8,.62)),I=normalize(E-w);
 float k=max(dot(m,L),0.),sk=.5+.5*m.y;float sp=pow(max(dot(m,normalize(L+I)),0.),28.)*.10;
 c=c*(vec3(.50,.51,.54)+sk*.12+k*vec3(.56,.53,.47))*B+sp;
 gl_FragColor=vec4(c,1.);}`;
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o};

function crearVisor(canvas){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true});
 if(!gl)return null;
 let pr,U,buf;
 function preparar(){
  pr=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())console.error(gl.getShaderInfoLog(o));gl.attachShader(pr,o)}
  gl.linkProgram(pr);gl.useProgram(pr);
  const v=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const b=(a+1)%3,c=(a+2)%3,q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];for(const[i,j]of q){const p=[0,0,0],n=[0,0,0];p[a]=s*.5;p[b]=i*.5;p[c]=j*.5;n[a]=s;v.push(...p,...n)}}
  buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  ['p','n'].forEach((k,i)=>{const l=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,3,gl.FLOAT,false,24,i*12)});
  U={};['M','V','S','C','E','G','Z','K','B'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 }
 preparar();
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 let ultimo=null;
 canvas.addEventListener('webglcontextrestored',()=>{preparar();if(ultimo)dibujar(...ultimo)});
 const matriz=(p,a)=>{ // abre puertas y cajones según a (0 a 1)
  let[x,y,z]=p.c,c=1,s=0;const m=p.mov;
  if(m&&m.corre)z+=m.corre*a;
  else if(m){const g=m.dir*a*1.75;c=Math.cos(g);s=Math.sin(g);const dx=x-m.bx,dz=z-m.bz;x=m.bx+c*dx+s*dz;z=m.bz-s*dx+c*dz}
  return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1])};
 function camara(d,o){
  const asp=canvas.width/canvas.height,f=1/Math.tan(.25),pe=o.persona?1:0;
  const x1=-d.an/2,x2=d.an/2+(pe?70:0),alto=Math.max(d.al,pe?172:0),ce=[(x1+x2)/2,alto/2,0];
  const cy=Math.cos(o.giro),sy=Math.sin(o.giro),cp=Math.cos(o.alza),sp=Math.sin(o.alza);
  const F=[sy*cp,sp,cy*cp],R=[cy,0,-sy],Up=[-sy*sp,cp,-cy*sp];
  const V=q=>{const e=[ce[0]+F[0]*q,ce[1]+F[1]*q,ce[2]+F[2]*q],dt=(a)=>-(a[0]*e[0]+a[1]*e[1]+a[2]*e[2]);
   const vw=new Float32Array([R[0],Up[0],F[0],0,R[1],Up[1],F[1],0,R[2],Up[2],F[2],0,dt(R),dt(Up),dt(F),1]);
   const n=Math.max(5,q-600),fa=q+900;
   return{m:mul(new Float32Array([f/asp,0,0,0,0,f,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0]),vw),e}};
  let a=50,b=4000;const zf=d.pr/2+(o.abierto||0)*Math.min(28,d.pr*.5);
  for(let i=0;i<24;i++){const q=(a+b)/2,v=V(q).m;let ok=true;
   for(const x of[x1,x2])for(const y of[0,alto])for(const z of[-d.pr/2,zf]){const w=v[3]*x+v[7]*y+v[11]*z+v[15],X=(v[0]*x+v[4]*y+v[8]*z+v[12])/w,Y=(v[1]*x+v[5]*y+v[9]*z+v[13])/w;if(w<=0||Math.abs(X)>(o.mx||.8)||Math.abs(Y)>(o.my||.8))ok=false}
   ok?b=q:a=q}
  return V(b/(o.zoom||1));
 }
 function dibujar(d,o){
  ultimo=[d,o];if(gl.isContextLost())return null;
  const P=o.piezas||piezas(d),cam=camara(d,o),mad=busca(MADERAS,d.mad);
  const mat=id=>{const a=busca(ACABADOS,id),mela=d.mad==='mela';return a.c?[rgb(a.c),id==='nogal'?(mela?.45:1):(mela?.02:.16)]:[rgb(mad.c),mela?.03:1]};
  const tir=busca(TIRADORES,d.tir),M={madera:mat(d.aca),frente:mat(d.fre),metal:[rgb(tir.c||'#26231F'),0]};M.fondo=[M.madera[0],M.madera[1]*.7];
  gl.viewport(0,0,canvas.width,canvas.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniformMatrix4fv(U.V,false,cam.m);gl.uniform3fv(U.E,cam.e);
  const caja=(m,s,c,g,z,k,b)=>{gl.uniformMatrix4fv(U.M,false,m);gl.uniform3fv(U.S,s);gl.uniform3fv(U.C,c);gl.uniform1f(U.G,g);gl.uniform1f(U.Z,z);gl.uniform1f(U.K,k);gl.uniform1f(U.B,b);gl.drawArrays(gl.TRIANGLES,0,36)};
  const I=(x,y,z)=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
  gl.depthMask(false);caja(I(0,-.2,0),[d.an+80,.1,d.pr+80],[d.an/2,d.pr/2,0],0,0,1,1);gl.depthMask(true);
  P.forEach((p,i)=>caja(matriz(p,o.abierto||0),p.s,M[p.m][0],M[p.m][1],(i*.37)%5,0,p.m==='fondo'?.8:1));
  if(o.persona)caja(I(d.an/2+42,85,0),[60,170,.1],[0,0,0],0,0,2,1);
  return(x,y,z)=>{const v=cam.m,w=v[3]*x+v[7]*y+v[11]*z+v[15];return[((v[0]*x+v[4]*y+v[8]*z+v[12])/w*.5+.5)*100,(.5-(v[1]*x+v[5]*y+v[9]*z+v[13])/w*.5)*100]};
 }
 return{dibujar};
}
// Imágenes fijas: un solo visor escondido que se copia a cada cuadro
let _foto;
function foto(destino,d,o){
 if(_foto===undefined){const c=document.createElement('canvas');const v=crearVisor(c);_foto=v?{c,v}:null}
 if(!_foto)return false;
 _foto.c.width=destino.width;_foto.c.height=destino.height;
 const pr=_foto.v.dibujar(d,Object.assign({giro:.5,alza:.2,mx:.8,my:.78},o));
 if(pr&&!(o&&o.piezas))destino.style.setProperty('--h',pr(0,0,-d.pr/2-22)[1].toFixed(1)+'%');
 const x=destino.getContext('2d');x.clearRect(0,0,destino.width,destino.height);x.drawImage(_foto.c,0,0);return true;
}

/* ===== SOLICITUDES DE LA MUESTRA: se guardan solo en este navegador ===== */
const GUARDA='tumuebleria_solicitudes';
const leerSolicitudes=()=>{try{const v=JSON.parse(localStorage.getItem(GUARDA));return Array.isArray(v)?v:[]}catch(e){return[]}};
const guardarSolicitudes=l=>{try{localStorage.setItem(GUARDA,JSON.stringify(l.slice(0,30)));return true}catch(e){return false}};
