/* Motor 3D (WebGL2, sin librerías). Plano: x = ancho desde el muro de ventanas, y = largo desde el balcón, h = altura. */
const rgb=c=>[1,3,5].map(i=>Math.pow(parseInt(c.substr(i,2),16)/255,2.2));
const K={liso:0,baldosa:1,madera:2,muro:3,tela:4,luz:5,vidrio:6};
class Malla{
 constructor(){this.v=[]}
 _p(x,y,z,n,c,k){this.v.push(x,y,z,n[0],n[1],n[2],c[0],c[1],c[2],k)}
 /* caja con cantos redondeados de radio r */
 caja(x0,y0,h0,x1,y1,h1,col,k=0,r=.008){
  const c=rgb(col),C=[(x0+x1)/2,(h0+h1)/2,-(y0+y1)/2],H=[Math.abs(x1-x0)/2,Math.abs(h1-h0)/2,Math.abs(y1-y0)/2];
  r=Math.min(r,...H);const I=H.map(h=>h-r),n=r>.03?4:r>.001?1:0;
  const ej=a=>{if(!n)return[-H[a],H[a]];const l=[];for(let i=0;i<=n;i++)l.push(-H[a]+r*(1-Math.cos(i/n*Math.PI/2)));return l.concat(l.map(v=>-v).reverse())};
  for(let a=0;a<3;a++){const b=(a+1)%3,d=(a+2)%3,B=ej(b),D=ej(d);
   for(const s of[-1,1]){const pt=(u,w)=>{const p=[];p[a]=s*H[a];p[b]=u;p[d]=w;if(!n){const m=[0,0,0];m[a]=s;return[p,m]}
     const q=p.map((v,i)=>Math.max(-I[i],Math.min(I[i],v)));let m=p.map((v,i)=>v-q[i]);const L=Math.hypot(...m)||1;m=m.map(v=>v/L);return[q.map((v,i)=>v+m[i]*r),m]};
    for(let i=0;i<B.length-1;i++)for(let j=0;j<D.length-1;j++){const q=[pt(B[i],D[j]),pt(B[i+1],D[j]),pt(B[i+1],D[j+1]),pt(B[i],D[j+1])];
     for(const t of[0,1,2,0,2,3]){const[p,m]=q[t];this._p(C[0]+p[0],C[1]+p[1],C[2]+p[2],m,c,k)}}}}
  return this}
 /* cilindro o cono; eje: 'h','x','y' */
 cil(x,y,h,r,l,eje,col,k=0,r2=r,N=22){const c=rgb(col);
  const w=(a,b,t)=>eje=='h'?[x+a,h+t,-(y+b)]:eje=='x'?[x+t,h+a,-(y+b)]:[x+a,h+b,-(y+t)];
  const nn=(a,b,t)=>eje=='h'?[a,t,-b]:eje=='x'?[t,a,-b]:[a,b,-t];
  for(let i=0;i<N;i++){const A=i/N*6.28319,B=(i+1)/N*6.28319,p=[Math.cos(A),Math.sin(A)],q=[Math.cos(B),Math.sin(B)];
   const P=[w(p[0]*r,p[1]*r,0),w(q[0]*r,q[1]*r,0),w(q[0]*r2,q[1]*r2,l),w(p[0]*r2,p[1]*r2,l)],M=[nn(...p,0),nn(...q,0),nn(...q,0),nn(...p,0)];
   for(const t of[0,1,2,0,2,3])this._p(...P[t],M[t],c,k);
   for(const[t,R,s]of[[0,r,-1],[l,r2,1]])for(const e of[[0,0],p,q])this._p(...w(e[0]*R,e[1]*R,t),nn(0,0,s),c,k)}
  return this}
}
const mul=(a,b)=>{const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o};
const cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],uni=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)};
function mirar(p,f,arr=[0,1,0]){const r=uni(cruz(f,arr)),u=cruz(r,f);return{r,u,m:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,p),-dot(u,p),dot(f,p),1])}}
const persp=(fy,a,n,f)=>{const t=1/Math.tan(fy/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
const orto=(r,n,f)=>new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);
function crearMotor(cv){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});if(!gl)return null;
 const VS=`#version 300 es
 layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in float k;
 uniform mat4 M,S;uniform vec3 O;out vec3 P,L,N,C;out vec4 Q;flat out float T;
 void main(){L=p;P=p+O;N=n;C=c;T=k;Q=S*vec4(P+n*.012,1.);gl_Position=M*vec4(P,1.);}`;
 const FS=`#version 300 es
 precision highp float;precision highp sampler2DShadow;
 in vec3 P,L,N,C;in vec4 Q;flat in float T;out vec4 o;
 uniform sampler2DShadow Z;uniform vec3 sol,ojo;uniform vec4 R[24];uniform int nR;uniform vec4 hi;uniform float som;
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
 void main(){vec3 c=C,n=normalize(N);int k=int(T+.5);float bri=0.;
  if(k==1){vec2 g=vec2(P.x-.05,-P.z)/.45,f=fract(g);vec2 e=min(f,1.-f)*.45,w=fwidth(g)*.45;float j=1.-min(smoothstep(.002,.004+w.x,e.x),smoothstep(.002,.004+w.y,e.y));
   c*=.93+.1*h2(floor(g))+.1*(ru(g*4.)-.5);c=mix(c,vec3(.18,.14,.11),j*.75);bri=.25*(1.-j);}
  else if(k==2){float a=abs(n.y)>.5?ru(vec2(L.x*2.5,L.z*55.)):ru(vec2((L.x+L.z)*55.,L.y*2.5));c*=.82+.32*a;bri=.08;}
  else if(k==3)c*=.96+.07*ru((P.xy+P.zy+P.xz)*70.);
  else if(k==4)c*=.9+.18*ru(vec2(L.x+L.y,L.z-L.y)*260.);
  if(k==5){o=vec4(pow(c,vec3(.4545)),1.);return;}
  float s=1.;
  if(som>.5){vec3 q=Q.xyz*.5+.5;s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(Z,vec3(q.xy+vec2(i,j)*1.3/2048.,q.z-.0012));s/=9.;}
  float oc=1.;
  if(som>.5&&P.y<.03&&k==1)for(int i=0;i<nR;i++){vec2 d=abs(vec2(P.x,-P.z)-R[i].xy)-R[i].zw;float e=length(max(d,0.))+min(max(d.x,d.y),0.);oc*=1.-.42*exp(-max(e,0.)*11.);}
  if(k==3)oc*=1.-.2*exp(-P.y*4.);
  float dif=max(dot(n,sol),0.);
  vec3 luz=mix(vec3(.40,.37,.33),vec3(.72,.73,.74),n.y*.5+.5)*oc+vec3(.16)*max(dot(n,normalize(vec3(.75,.35,.45))),0.)+vec3(1.25,1.08,.85)*dif*s;
  c*=luz;vec3 v=normalize(ojo-P),hv=normalize(v+sol);c+=vec3(1.,.95,.85)*bri*pow(max(dot(n,hv),0.),40.)*s;
  if(k==6){o=vec4(vec3(.80,.9,.93)*.22,.22);return;}
  c=c*(1.+c*.12)/(1.+c*.42)*1.16;c=mix(c,hi.rgb,hi.a);
  o=vec4(pow(clamp(c,0.,1.),vec3(.4545)),1.);}`;
 const VZ=`#version 300 es
 layout(location=0)in vec3 p;uniform mat4 M;uniform vec3 O;void main(){gl_Position=M*vec4(p+O,1.);}`,FZ=`#version 300 es
 precision mediump float;void main(){}`;
 const prog=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const x=gl.getActiveUniform(p,i).name;u[x.replace('[0]','')]=gl.getUniformLocation(p,x)}return{p,u}};
 const A=prog(VS,FS),B=prog(VZ,FZ);
 const zt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,zt);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.enable(gl.DEPTH_TEST);
 const sol=uni([-.62,.62,.5]);
 function subir(m){const a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,3,24],[3,1,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o)});return{a,b,n:m.v.length/10}}
 const borrar=g=>{gl.deleteVertexArray(g.a);gl.deleteBuffer(g.b)};
 /* lista: [{g,o:[x,h,z],hi}] ; vid: vidrios ; sombra: lista que proyecta sombra */
 function dibujar({cam,lista,vid=[],sombra,rects=[],centro=[1.5,1.1,-3],fondo=[0,0,0,0]}){
  const O0=[0,0,0];let S=new Float32Array(16);
  if(sombra){const p=centro.map((v,i)=>v+sol[i]*8);S=mul(orto(4.3,1,16),mirar(p,sol.map(v=>-v)).m);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(B.p);gl.uniformMatrix4fv(B.u.M,false,S);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
   for(const d of sombra){gl.uniform3fv(B.u.O,d.o||O0);gl.bindVertexArray(d.g.a);gl.drawArrays(gl.TRIANGLES,0,d.g.n)}
   gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(...fondo);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(A.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,zt);gl.uniform1i(A.u.Z,0);
  gl.uniformMatrix4fv(A.u.M,false,cam.M);gl.uniformMatrix4fv(A.u.S,false,S);gl.uniform3fv(A.u.sol,sol);gl.uniform3fv(A.u.ojo,cam.p);gl.uniform1f(A.u.som,sombra?1:0);
  const r=new Float32Array(96);rects.slice(0,24).forEach((q,i)=>r.set(q,i*4));gl.uniform4fv(A.u.R,r);gl.uniform1i(A.u.nR,Math.min(24,rects.length));
  const pasa=l=>{for(const d of l){gl.uniform3fv(A.u.O,d.o||O0);gl.uniform4fv(A.u.hi,d.hi||[0,0,0,0]);gl.bindVertexArray(d.g.a);gl.drawArrays(gl.TRIANGLES,0,d.g.n)}};
  pasa(lista);if(vid.length){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);pasa(vid);gl.depthMask(true);gl.disable(gl.BLEND)}
 }
 return{gl,subir,borrar,dibujar}}
