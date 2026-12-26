/* Catálogo. w = ancho, d = fondo, al = alto, h0 = altura desde el piso (para lo que va colgado), en metros.
   Cada dibujo usa coordenadas propias: u a lo ancho, v desde la pared hacia afuera, h hacia arriba. */
const MADERA='#C08A55',NOGAL='#7B4B2C',BLANCO='#EFEDE8',NEGRO='#2A2B2B',METAL='#A9AEB0';
const patas=(m,w,d,al,c,t=.035,e=.03)=>{for(const u of[e,w-e-t])for(const v of[e,d-e-t])m.caja(u,v,0,u+t,v+t,al,c,2)};
const cama=(m,w,d)=>{m.caja(-.02,0,0,w+.02,.05,1,NOGAL,2,.012);m.caja(0,.04,.08,w,d,.3,NOGAL,2,.012);m.caja(.05,.1,0,w-.05,d-.08,.08,NEGRO);
 m.caja(.02,.06,.29,w-.02,d-.01,.5,'#F4F1EA',4,.05);m.caja(-.015,.62,.31,w+.015,d+.005,.545,'#5F7F78',4,.045);m.caja(-.02,.56,.36,w+.02,.86,.56,'#E9E4D8',4,.03);
 const n=w>1.3?2:1,a=(w-.12-(n-1)*.08)/n;for(let i=0;i<n;i++)m.caja(.06+i*(a+.08),.08,.49,.06+i*(a+.08)+a,.5,.63,'#FBFAF6',4,.065)};
const silla=(m,u,v,s,c)=>{ /* s=1 mira hacia la pared */ patas2(m,u-.2,v-.2,.4,.4,.43,c);m.caja(u-.21,v-.21,.43,u+.21,v+.21,.47,c,2,.015);const b=s>0?v+.17:v-.21;m.caja(u-.2,b,.6,u+.2,b+.04,.86,c,2,.015);for(const q of[-.19,.155])m.caja(u+q,b,.45,u+q+.035,b+.035,.8,c,2)};
const patas2=(m,u,v,w,d,al,c)=>{for(const a of[u+.01,u+w-.045])for(const b of[v+.01,v+d-.045])m.caja(a,b,0,a+.035,b+.035,al,c,2)};
const sofa=(m,w,d,c,n)=>{patas(m,w,d,.1,NOGAL,.04,.05);m.caja(0,0,.1,w,d-.02,.3,c,4,.04);m.caja(0,0,.2,w,.2,.8,c,4,.07);for(const u of[0,w-.16])m.caja(u,.02,.2,u+.16,d,.58,c,4,.06);
 const a=(w-.34)/n;for(let i=0;i<n;i++){m.caja(.17+i*a,.18,.29,.17+(i+1)*a-.005,d+.01,.45,c,4,.05);m.caja(.18+i*a,.16,.42,.16+(i+1)*a,.33,.82,c,4,.07)}};
const tele=(m,w,h)=>{m.caja(w/2-.14,0,h*.3,w/2+.14,.03,h*.7,NEGRO);m.caja(0,.03,0,w,.065,h,'#17191A',0,.01);m.caja(.012,.064,.02,w-.012,.067,h-.012,'#24404A',5,0);m.caja(.012,.0665,.02,w-.012,.0675,h*.42,'#2F6672',5,0);m.cil(w*.7,.067,h*.52,h*.12,.001,'v','#E9A15E',5)};
const cajonera=(m,w,d,al,n,c,t)=>{m.caja(0,0,.04,w,d-.02,al,c,2);m.caja(.02,.02,0,w-.02,d-.05,.05,NEGRO);const a=(al-.08)/n;for(let i=0;i<n;i++){m.caja(.012,d-.02,.055+i*a,w-.012,d,.045+(i+1)*a,t,2);m.caja(w/2-.06,d,.05+(i+.72)*a,w/2+.06,d+.012,.062+(i+.72)*a,NEGRO)}};
const M={
 cama2:{n:'Cama 2 plazas',g:'Dormir',w:1.5,d:2.05,al:1,fr:0,b:(m,w,d)=>cama(m,w,d)},
 camaj:{n:'Cama 2 plazas con cajones',g:'Dormir',w:1.5,d:2.05,al:1,fr:0,b:(m,w,d)=>{cama(m,w,d);for(const u of[-.012,w-.004])for(const v of[.12,1.07]){m.caja(u,v,.04,u+.016,v+.92,.27,MADERA,2);m.caja(u<0?-.024:w+.012,v+.36,.17,u<0?-.012:w+.024,v+.56,.185,NEGRO)}}},
 cama1:{n:'Cama 1½ plaza',g:'Dormir',w:1.05,d:2.05,al:1,fr:0,b:(m,w,d)=>cama(m,w,d)},
 velador:{n:'Velador',g:'Dormir',w:.4,d:.36,al:.5,fr:.2,b:(m,w,d,al)=>{patas(m,w,d,.14,NOGAL);m.caja(0,0,.13,w,d-.015,al,MADERA,2);m.caja(.012,d-.015,.15,w-.012,d,.31,BLANCO,2);m.caja(.012,d-.015,.32,w-.012,d,.48,BLANCO,2);for(const h of[.23,.4])m.cil(w/2,d,h,.012,.018,'v',NEGRO);
  m.cil(w/2,d/2,al,.06,.015,'h',NEGRO);m.cil(w/2,d/2,al,.01,.2,'h',NEGRO);m.cil(w/2,d/2,al+.17,.1,.17,'h','#F3E3C2',4,.065)}},
 escritorio:{n:'Escritorio con silla',g:'Trabajar y guardar',w:1.1,d:.5,al:.75,fr:.6,b:(m,w,d,al)=>{patas(m,w,d,al-.03,NEGRO);m.caja(0,0,al-.03,w,d,al,MADERA,2);m.caja(w-.4,.04,.45,w-.05,d-.03,al-.03,BLANCO,2);
  m.caja(w*.4-.12,.12,al,w*.4+.12,.26,al+.012,NEGRO);m.caja(w*.4-.02,.16,al,w*.4+.02,.19,al+.15,NEGRO);m.caja(w*.4-.28,.15,al+.1,w*.4+.28,.175,al+.42,'#17191A',0,.008);m.caja(w*.4-.27,.1745,al+.11,w*.4+.27,.1765,al+.41,'#3E6F7C',5,0);m.caja(w*.4-.2,.3,al,w*.4+.2,.42,al+.018,'#D8D8D4');silla(m,.38,d+.14,1,NOGAL)}},
 escang:{n:'Escritorio angosto, piso bajo la mesa',g:'Trabajar y guardar',w:.9,d:.4,al:.75,fr:.35,b:(m,w,d,al)=>{patas(m,w,d,al-.03,NEGRO);m.caja(0,0,al-.03,w,d,al,MADERA,2);m.caja(.24,.09,al,.62,.33,al+.014,'#C9CCCC',0,.005);m.caja(.24,.08,al+.01,.62,.092,al+.25,'#17191A',0,.004);m.caja(.25,.0915,al+.02,.61,.0935,al+.24,'#3E6F7C',5,0);m.cil(.78,.14,al,.04,.1,'h','#C9764A');patas2(m,.28,.04,.33,.32,.42,NOGAL);m.caja(.27,.04,.42,.62,.37,.46,'#5F7F78',4,.018)}},
 comoda:{n:'Cómoda',g:'Trabajar y guardar',w:.8,d:.42,al:.8,fr:.5,b:(m,w,d,al)=>cajonera(m,w,d,al,4,MADERA,MADERA)},
 ropero:{n:'Clóset extra',g:'Trabajar y guardar',w:.9,d:.52,al:2.05,fr:.5,b:(m,w,d,al)=>{m.caja(0,0,0,w,d-.02,al,BLANCO,2);for(const i of[0,1]){m.caja(i*w/2+.005,d-.02,.06,(i+1)*w/2-.005,d,al-.005,BLANCO,2);m.caja(w/2+(i?.03:-.045),d,.95,w/2+(i?.045:-.03),d+.02,1.2,NEGRO)}}},
 librero:{n:'Librero',g:'Trabajar y guardar',w:.7,d:.28,al:1.8,fr:.4,b:(m,w,d,al)=>{for(const u of[0,w-.025])m.caja(u,0,0,u+.025,d,al,MADERA,2);m.caja(0,0,0,w,.012,al,MADERA,2);for(let i=0;i<6;i++)m.caja(.02,0,.05+i*.345,w-.02,d,.072+i*.345,MADERA,2);
  const c=['#A9502C','#2F5D53','#E2C48E','#39495A','#8C2F28','#D9D4C8'];let s=3;const az=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5;i++){let u=.035;const fin=.3+az()*.3;while(u<fin){const g=.022+az()*.022;m.caja(u,.05,.072+i*.345,u+g-.002,.22,.072+i*.345+.18+az()*.08,c[az()*6|0],0,.003);u+=g}}}},
 repisa:{n:'Repisa colgada',g:'Trabajar y guardar',w:.8,d:.22,al:.3,h0:1.5,pared:1,b:(m,w,d)=>{m.caja(0,0,0,w,d,.03,MADERA,2);m.cil(.15,.11,.03,.045,.09,'h','#C9764A',0,.055);m.caja(.09,.06,.11,.21,.17,.27,'#4E7B4B',4,.055);['#2F5D53','#A9502C','#E2C48E','#39495A'].forEach((c,i)=>m.caja(.42+i*.036,.05,.03,.452+i*.036,.2,.24+i%2*.03,c,0,.003))}},
 tv43:{n:'TV 43" en la pared',g:'Estar y comer',w:.96,d:.07,al:.56,h0:1.1,pared:1,b:(m,w,d,al)=>tele(m,w,al)},
 tv55:{n:'TV 55" en la pared',g:'Estar y comer',w:1.23,d:.07,al:.71,h0:1.02,pared:1,b:(m,w,d,al)=>tele(m,w,al)},
 rack:{n:'Rack bajo',g:'Estar y comer',w:1.1,d:.35,al:.45,fr:.3,b:(m,w,d,al)=>{patas(m,w,d,.13,NEGRO);m.caja(0,0,.12,w,d-.015,al,MADERA,2);for(let i=0;i<3;i++)m.caja(i*w/3+.006,d-.015,.13,(i+1)*w/3-.006,d,al-.012,i==1?NOGAL:MADERA,2)}},
 sofa:{n:'Sofá 2 cuerpos',g:'Estar y comer',w:1.4,d:.8,al:.82,fr:.45,b:(m,w,d)=>sofa(m,w,d,'#B06A45',2)},
 comedor:{n:'Comedor de pared, 2 sillas',g:'Estar y comer',w:1.4,d:.5,al:.75,b:(m,w,d,al)=>{m.caja(w/2-.36,0,al-.035,w/2+.36,d,al,MADERA,2,.015);for(const u of[-.3,.26])for(const v of[.03,d-.07])m.caja(w/2+u,v,0,w/2+u+.04,v+.04,al-.03,NOGAL,2);
  for(const s of[-1,1]){const u=w/2+s*.48,v=d/2;patas2(m,u-.2,v-.2,.4,.4,.43,NOGAL);m.caja(u-.21,v-.21,.43,u+.21,v+.21,.47,'#5F7F78',4,.018);const b=u+s*.19;m.caja(b-.02,v-.2,.6,b+.02,v+.2,.86,NOGAL,2,.015);for(const q of[-.19,.155])m.caja(b-.018,v+q,.45,b+.018,v+q+.035,.8,NOGAL,2);
   m.cil(w/2+s*.2,d/2,al,.105,.012,'h','#F4F1EA',0,.12)}m.cil(w/2,d/2,al,.03,.13,'h','#C9764A',0,.04);m.caja(w/2-.05,d/2-.05,al+.12,w/2+.05,d/2+.05,al+.24,'#4E7B4B',4,.05)}},
 sofach:{n:'Sofá compacto',g:'Estar y comer',w:1.2,d:.78,al:.82,fr:.45,b:(m,w,d)=>sofa(m,w,d,'#B06A45',2)},
 mesa:{n:'Mesa redonda, 2 sillas',g:'Estar y comer',w:.75,d:1.3,al:.75,libre:1,b:(m,w,d,al)=>{m.cil(w/2,d/2,al-.03,w/2,.03,'h',MADERA,2);m.cil(w/2,d/2,.03,.035,al-.06,'h',NEGRO);m.cil(w/2,d/2,0,.22,.03,'h',NEGRO,0,.18);silla(m,w/2,d-.21,1,NOGAL);silla(m,w/2,.21,-1,NOGAL)}},
 alfombra:{n:'Alfombra',g:'Estar y comer',w:1.6,d:1.1,al:.012,libre:1,plano:1,b:(m,w,d)=>{m.caja(0,0,0,w,d,.012,'#D8CDB8',4,.005);m.caja(.08,.08,.011,w-.08,d-.08,.0135,'#A65B3A',4,0);m.caja(.11,.11,.012,w-.11,d-.11,.0145,'#D8CDB8',4,0)}},
 planta:{n:'Planta',g:'Estar y comer',w:.36,d:.36,al:1.1,b:(m,w,d)=>{m.cil(w/2,d/2,0,.12,.28,'h','#C9764A',0,.16);m.cil(w/2,d/2,.26,.012,.4,'h','#5C4630');[[0,0,.62,.17],[-.08,.06,.5,.13],[.09,-.05,.48,.13],[.05,.08,.8,.13],[-.05,-.07,.85,.12],[0,.01,.98,.1]].forEach(([a,b,h,r],i)=>m.caja(w/2+a-r,d/2+b-r,h-r*.8,w/2+a+r,d/2+b+r,h+r*.8,i%2?'#4E7B4B':'#3D683F',4,r*.8))}},
 lampara:{n:'Lámpara de pie',g:'Estar y comer',w:.36,d:.36,al:1.6,b:(m,w,d)=>{m.cil(w/2,d/2,0,.14,.025,'h',NEGRO);m.cil(w/2,d/2,0,.012,1.4,'h',NEGRO);m.cil(w/2,d/2,1.32,.18,.28,'h','#F3E3C2',4,.12)}},
 lavadora:{n:'Lavadora',g:'Cocina y lavado',w:.6,d:.6,al:.85,fr:.45,b:(m,w,d,al)=>{m.caja(0,0,.02,w,d-.015,al,'#F2F3F3',0,.02);m.caja(.01,d-.02,al-.13,w-.01,d-.008,al-.015,'#DDE0E1',0,.006);m.cil(w/2,d-.015,.4,.215,.03,'v',METAL);m.cil(w/2,d+.012,.4,.165,.008,'v','#25323A');m.cil(w/2+.03,d+.0205,.43,.05,.001,'v','#55707C',5);m.cil(w-.17,d-.008,al-.07,.032,.02,'v',METAL);m.caja(w-.11,d-.01,al-.09,w-.04,d-.005,al-.05,'#24404A',5,0);m.caja(.03,d-.01,al-.1,.16,d-.004,al-.04,'#C9CED0')}},
 refri:{n:'Refrigerador',g:'Cocina y lavado',w:.55,d:.6,al:1.6,fr:.5,b:(m,w,d,al)=>{m.caja(0,0,.03,w,d-.05,al,'#B9BEC0',0,.015);m.caja(0,d-.045,.05,w,d,1.05,'#CDD1D2',0,.015);m.caja(0,d-.045,1.06,w,d,al,'#CDD1D2',0,.015);m.caja(.04,d,.6,.06,d+.03,1,METAL);m.caja(.04,d,1.12,.06,d+.03,1.35,METAL)}},
 frigobar:{n:'Frigobar bajo el mesón',g:'Cocina y lavado',w:.44,d:.46,al:.7,hueco:1,b:(m,w,d,al)=>{m.caja(0,0,.03,w,d-.04,al,'#33383A',0,.01);m.caja(0,d-.035,.04,w,d,al,'#C5CACC',0,.012);m.caja(.03,d,.45,.045,d+.025,.64,METAL)}}
};
/* dibujo local -> plano. Giro r: 0 mira a +x, 1 a +y, 2 a -x, 3 a -y. Centrado en el origen. */
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
function mallaMueble(id,r){const f=M[id],m=new Malla(),n=DIR[r],t=[n[1],-n[0]],q=(u,v)=>{const a=u-f.w/2,b=v-f.d/2;return[a*t[0]+b*n[0],a*t[1]+b*n[1]]};
 const p={caja(u0,v0,h0,u1,v1,h1,c,k,rr){const a=q(u0,v0),b=q(u1,v1);m.caja(Math.min(a[0],b[0]),Math.min(a[1],b[1]),h0,Math.max(a[0],b[0]),Math.max(a[1],b[1]),h1,c,k,rr)},
  cil(u,v,h,rr,l,e,c,k,r2){const a=q(u,v);if(e=='h')return m.cil(a[0],a[1],h,rr,l,'h',c,k,r2);const s=n[0]+n[1];m.cil(a[0],a[1],h,rr,l*s,n[0]?'x':'y',c,k,r2)}};
 f.b(p,f.w,f.d,f.al);return m}
