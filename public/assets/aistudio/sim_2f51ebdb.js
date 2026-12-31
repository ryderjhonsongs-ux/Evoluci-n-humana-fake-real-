// ===== MUNDO Y CEREBROS (sin gráficos) =====
// Aquí está la FÍSICA del mundo. La conducta NO está escrita: la aprende cada red.

export const ACCIONES=['comer','recoger','golpear','frotar','unir','quedarse','explorar','alejarse'];
const VERBO={comer:'come',recoger:'recoge',golpear:'golpea',frotar:'frota',unir:'intenta unir',quedarse:'se queda junto a',explorar:'explora',alejarse:'se aleja de'};
export const textoAccion=a=>VERBO[a];

// Propiedades. "nutre" y "veneno" son OCULTAS: la criatura no las percibe.
const base={color:[.5,.5,.5],dureza:0,peso:.1,filo:0,calor:0,fibra:0,arde:0,olor:0,nutre:0,veneno:0};
const T=(nombre,o)=>({nombre,...base,...o});
export const TIPOS={
  baya_roja:T('baya roja',{color:[.9,.1,.15],olor:.6,nutre:.3}),
  baya_morada:T('baya morada',{color:[.5,.1,.7],olor:.5,nutre:.05,veneno:.3}),
  nuez:T('nuez',{color:[.55,.35,.15],dureza:.7,peso:.15}),
  semilla:T('semilla de nuez',{color:[.85,.7,.45],olor:.4,nutre:.45}),
  piedra:T('piedra',{color:[.5,.5,.52],dureza:.85,peso:.7}),
  lasca:T('lasca afilada',{color:[.35,.35,.4],dureza:.85,peso:.2,filo:.8}),
  rama:T('rama seca',{color:[.45,.3,.15],dureza:.4,peso:.35,arde:.8}),
  liana:T('liana',{color:[.3,.6,.2],fibra:.9,arde:.3}),
  hongo:T('hongo brillante',{color:[.2,.95,.85],olor:.8,veneno:.4,calor:.15}),
  cristal:T('cristal tibio',{color:[1,.45,.8],dureza:.9,peso:.4,filo:.35,calor:.5}),
  fruto_azul:T('fruto azul',{color:[.15,.35,.95],olor:.7,nutre:.55}),
  carne:T('carne cruda',{color:[.75,.25,.3],olor:.9,nutre:.4,veneno:.12}),
  asada:T('carne asada',{color:[.4,.18,.08],olor:1,nutre:.85,calor:.2}),
  fuego:T('fuego',{color:[1,.55,0],calor:1,olor:.7}),
  arbusto:T('árbol',{color:[.15,.4,.15],dureza:.6,peso:1,arde:.4}),
  conejo:T('conejo',{color:[.9,.88,.8],olor:.5,peso:.3}),
  lobo:T('lobo',{color:[.25,.25,.3],olor:.8,peso:.8,filo:.6}),
  nada:T('nada',{color:[0,0,0],peso:0}),
};
const FIJOS=new Set(['fuego','arbusto','conejo','lobo','nada']);
export const BIOMAS=[{nombre:'Nieve (hostil)',x0:-45,x1:-15},{nombre:'Pradera (pasivo)',x0:-15,x1:15},{nombre:'Cristales (raro)',x0:15,x1:45}];
export const biomaDe=x=>x<-15?0:x<15?1:2;
const REPARTO=[ // tipo, cuántos, bioma
  ['baya_roja',24,1],['baya_morada',24,1],['nuez',16,1],['piedra',12,1],['rama',14,1],['liana',10,1],['arbusto',10,1],['conejo',6,1],
  ['piedra',10,0],['rama',8,0],['nuez',8,0],['baya_roja',5,0],['conejo',5,0],['lobo',3,0],
  ['hongo',14,2],['cristal',10,2],['fruto_azul',16,2],['liana',6,2],['piedra',5,2],
];
const azar=Math.random, entre=(a,b)=>a+azar()*(b-a), tope=(v,a,b)=>v<a?a:v>b?b:v;

// ---------- red neuronal pequeña (28 entradas -> 20 -> 8 acciones) ----------
const NI=28,NH=20,NO=ACCIONES.length;
function redNueva(){const r=n=>Array.from({length:n},()=>entre(-.25,.25));return {a:r(NI*NH),b:r(NH),c:r(NH*NO),d:new Array(NO).fill(0)}}
export function pensar(w,x){
  const h=new Array(NH),q=new Array(NO);
  for(let j=0;j<NH;j++){let s=w.b[j];for(let i=0;i<NI;i++)if(x[i])s+=w.a[j*NI+i]*x[i];h[j]=Math.tanh(s)}
  for(let k=0;k<NO;k++){let s=w.d[k];for(let j=0;j<NH;j++)s+=w.c[k*NH+j]*h[j];q[k]=s}
  return {h,q};
}
function aprender(w,x,k,meta,tasa){
  const {h,q}=pensar(w,x), e=tope(meta-q[k],-1,1)*tasa;
  w.d[k]+=e;
  for(let j=0;j<NH;j++){
    const g=e*w.c[k*NH+j]*(1-h[j]*h[j]); w.c[k*NH+j]+=e*h[j]; w.b[j]+=g;
    for(let i=0;i<NI;i++)if(x[i])w.a[j*NI+i]+=g*x[i];
  }
}
const heredar=w=>{const m=v=>v.map(n=>n+(azar()<.1?entre(-.15,.15):0));return {a:m(w.a),b:m(w.b),c:m(w.c),d:m(w.d)}};
const rasgos=t=>[...t.color,t.dureza,t.peso,t.filo,t.calor,t.fibra,t.arde,t.olor,(t.animal?1:0),t===TIPOS.nada?1:0];
TIPOS.conejo.animal=TIPOS.lobo.animal=1;

// ---------- mundo ----------
export class Mundo{
  constructor(guardado){
    this.t=0;this.id=1;this.eventos=[];this.cosas=[];this.seres=[];
    this.descubiertos={};this.vidas=[];this.muertes=0;this.genMax=1;this.nombres=0;this.mejor=null;this.hechos={};this.creados={};
    if(guardado) Object.assign(this,guardado);
    for(const [k,v] of Object.entries(this.creados)) TIPOS[k]=v;
    for(const [tipo,n,b] of REPARTO) for(let i=0;i<n;i++) this.poner(tipo,b);
    for(let i=0;i<12;i++) this.nacer(this.mejor&&i<8?this.mejor:null);
  }
  guardar(){const {t,descubiertos,vidas,muertes,genMax,nombres,mejor,hechos,creados}=this;return {t,descubiertos,vidas,muertes,genMax,nombres,mejor,hechos,creados}}
  anotar(tipo,texto,ser){this.eventos.push({t:this.t,tipo,texto,id:ser?.id});if(this.eventos.length>400)this.eventos.shift()}
  poner(tipo,b,x,z){
    const B=BIOMAS[b??1];
    const c={id:this.id++,tipo,x:x??entre(B.x0+1,B.x1-1),z:z??entre(-24,24),casa:b,vida:1,dir:entre(0,6.3),dura:tipo==='fuego'?60:0};
    this.cosas.push(c);return c;
  }
  quitar(c){
    const i=this.cosas.indexOf(c); if(i<0)return; this.cosas.splice(i,1);
    if(c.casa!==undefined&&c.casa!==null) (this.porVolver??=[]).push({cuando:this.t+entre(12,30),tipo:c.tipo,b:c.casa});
  }
  nacer(padre,x,z){
    const n=++this.nombres;
    const s={id:this.id++,nombre:'H'+n,gen:padre?padre.gen+1:1,x:x??entre(-10,10),z:z??entre(-10,10),dir:0,
      red:padre?heredar(padre.red):redNueva(),curio:tope((padre?.curio??entre(.08,.25))+entre(-.02,.02),.04,.3),
      hambre:.3,frio:0,salud:1,edad:0,mano:null,plan:null,prev:null,memoria:[],veces:{},opinion:{},hijos:0,haciendo:'mirando',logro:0,espera:2};
    this.genMax=Math.max(this.genMax,s.gen);this.seres.push(s);
    this.anotar('nace',`Nace ${s.nombre} (generación ${s.gen})`,s);return s;
  }
  percibir(s){
    const cerca={};
    for(const c of this.cosas){const d=Math.hypot(c.x-s.x,c.z-s.z);if(d<13&&(!cerca[c.tipo]||d<cerca[c.tipo].d))cerca[c.tipo]={c,d}}
    return [null,...Object.values(cerca).map(o=>o.c)];
  }
  entrada(s,c){
    const peligro=this.cosas.some(o=>o.tipo==='lobo'&&Math.hypot(o.x-s.x,o.z-s.z)<6)?1:0;
    return [...rasgos(TIPOS[c?c.tipo:'nada']),...rasgos(TIPOS[s.mano??'nada']),s.hambre,s.frio,1-s.salud,peligro];
  }
  posible(s,c,a){
    const t=c?.tipo;
    switch(a){
      case 'comer': return c?!FIJOS.has(t):!!s.mano;
      case 'recoger': return !!c&&!FIJOS.has(t);
      case 'golpear': return !!c&&t!=='fuego';
      case 'frotar': case 'unir': return !!c&&!!s.mano&&!TIPOS[t].animal;
      case 'quedarse': case 'alejarse': return !!c;
      default: return !c;
    }
  }
  decidir(s){
    const op=[];let mejorQ=-1e9;
    for(const c of this.percibir(s)){
      const x=this.entrada(s,c),{q}=pensar(s.red,x);
      ACCIONES.forEach((a,k)=>{
        if(!this.posible(s,c,a))return;
        const clave=a+'|'+(c?.tipo??'')+'|'+(s.mano??'');
        const curiosidad=.35/Math.sqrt(1+(s.veces[clave]??0)); // ganas de probar lo nuevo
        mejorQ=Math.max(mejorQ,q[k]);op.push({c,a,k,x,clave,v:q[k]+curiosidad});
      });
    }
    // aprender de la decisión anterior (Q-learning)
    if(s.prev){this.recordar(s,s.prev.x,s.prev.k,tope(s.logro+.85*mejorQ,-2,2));s.logro=0}
    let e;
    if(azar()<s.curio) e=op[Math.floor(azar()*op.length)];
    else e=op.reduce((m,o)=>o.v>m.v?o:m);
    s.veces[e.clave]=(s.veces[e.clave]??0)+1;
    s.prev={x:e.x,k:e.k};s.plan={...e,paso:0};
    s.haciendo=textoAccion(e.a)+(e.c?' '+TIPOS[e.c.tipo].nombre:e.a==='comer'?' '+TIPOS[s.mano].nombre:'');
    if(e.a==='explorar'){s.plan.x2=tope(s.x+entre(-12,12),-44,44);s.plan.z2=tope(s.z+entre(-12,12),-24,24)}
  }
  recordar(s,x,k,meta){
    aprender(s.red,x,k,meta,.04);
    s.memoria.push([x,k,meta]);if(s.memoria.length>80)s.memoria.shift();
    for(let i=0;i<4;i++){const m=s.memoria[Math.floor(azar()*s.memoria.length)];aprender(s.red,...m,.02)}
  }
  descubrir(s,clave,texto){
    if(this.descubiertos[clave])return;
    this.descubiertos[clave]={texto,por:s.nombre,gen:s.gen};
    this.anotar('descubre',`¡DESCUBRIMIENTO! ${s.nombre} ${texto}`,s);
  }
  // ---------- FÍSICA: reglas sobre propiedades, no recetas de conducta ----------
  ejecutar(s,p){
    const {a,c}=p;
    if(c&&!this.cosas.includes(c))return;
    const M=s.mano?TIPOS[s.mano]:null;
    if(a==='comer'){
      const tipo=c?c.tipo:s.mano,t=TIPOS[tipo]; if(c)this.quitar(c);else s.mano=null;
      const antes=s.hambre;
      s.hambre=Math.max(0,s.hambre-t.nutre);s.salud-=t.veneno+(t.dureza>.3?.08:0);
      const gana=(antes-s.hambre)*1.6-t.veneno*2.5-(t.dureza>.3?.3:0)-(t.nutre?0:.05);
      s.logro+=gana;s.causa=t.veneno?'veneno ('+t.nombre+')':s.causa;
      this.anotar('come',`${s.nombre} come ${t.nombre}${t.veneno?' y se siente mal':t.nutre?'':' y no le sirve'}`,s);
      const sabe=gana>.05?1:gana<-.05?-1:0;
      if(sabe&&s.opinion[tipo]!==sabe){
        s.opinion[tipo]=sabe;
        this.anotar('aprende',`${s.nombre} aprende: ${t.nombre} ${sabe>0?'alimenta':'hace daño'}`,s);
      }
      if(t.nutre>.4&&!this.descubiertos['come_'+tipo])this.descubrir(s,'come_'+tipo,`descubrió que ${t.nombre} alimenta mucho`);
    }else if(a==='recoger'){
      if(s.mano)this.poner(s.mano,null,s.x+entre(-1,1),s.z+entre(-1,1));
      s.mano=c.tipo;this.quitar(c);
    }else if(a==='golpear'){
      const t=TIPOS[c.tipo],fuerza=.15+(M?M.peso*M.dureza:0),filo=M?.filo??0;
      if(t.animal){
        c.vida-=.12+filo*.7+(M?M.peso*.4:0);
        if(c.tipo==='lobo'&&azar()<.5){s.salud-=.15;s.logro-=.3;s.causa='un lobo'}
        if(c.vida<=0){this.quitar(c);this.poner('carne',null,c.x,c.z);s.logro+=.15;this.anotar('hace',`${s.nombre} caza un ${t.nombre}${M?' usando '+M.nombre:' a mano'}`,s);this.descubrir(s,'caza',`cazó por primera vez (${t.nombre})`)}
      }else if(c.tipo==='nuez'&&fuerza>.4){
        this.quitar(c);this.poner('semilla',null,c.x,c.z);s.logro+=.15;
        this.anotar('hace',`${s.nombre} parte una nuez con ${M.nombre}`,s);this.descubrir(s,'partir',`partió una nuez usando ${M.nombre}`);
      }else if(c.tipo==='piedra'&&fuerza>.5&&azar()<.6){
        this.quitar(c);this.poner('lasca',null,c.x,c.z);this.anotar('hace',`${s.nombre} rompe una piedra: queda un filo`,s);this.descubrir(s,'lasca','creó la primera lasca afilada');
      }else if(c.tipo==='arbusto'&&azar()<.25+filo*.6){
        this.poner(azar()<.6?'rama':'baya_roja',null,c.x+entre(-2,2),c.z+entre(-2,2));this.anotar('hace',`${s.nombre} sacude un árbol y cae algo`,s);
      }else if(t.dureza>.3&&!M){s.salud-=.02;s.logro-=.03}
    }else if(a==='frotar'){
      const t=TIPOS[c.tipo];
      const seco=t.arde>.6&&(M.arde>.6||M.dureza>.6);
      if(seco&&azar()<.3){
        this.quitar(c);s.mano=null;this.poner('fuego',null,s.x+1,s.z);s.logro+=.2+s.frio*.6;
        this.anotar('hace',`${s.nombre} enciende un fuego`,s);this.descubrir(s,'fuego',`hizo FUEGO frotando ${M.nombre} con ${t.nombre}`);
      }
    }else if(a==='unir'){
      const t=TIPOS[c.tipo];
      if(c.tipo==='fuego'){
        if(M.nutre>0&&s.mano==='carne'){s.mano='asada';s.logro+=.25;this.anotar('hace',`${s.nombre} asa carne`,s);this.descubrir(s,'asar','asó carne en el fuego')}
        else if(M.arde>.6){s.mano=null;c.dura+=40;this.anotar('hace',`${s.nombre} alimenta el fuego`,s)}
      }else if((M.fibra>.6)!==(t.fibra>.6)&&!FIJOS.has(c.tipo)){
        const [ka,kb]=[s.mano,c.tipo].sort(),A=TIPOS[ka],B=TIPOS[kb];
        if(A.peso+B.peso<1.6&&!ka.includes('+')&&!kb.includes('+')){
          const k=ka+'+'+kb, nombre=`atado de ${A.nombre} y ${B.nombre}`, max=n=>Math.max(A[n],B[n]);
          if(!TIPOS[k]){TIPOS[k]=this.creados[k]=T(nombre,{color:A.color.map((v,i)=>(v+B.color[i])/2),dureza:max('dureza'),peso:Math.min(1,A.peso+B.peso),filo:max('filo'),calor:max('calor'),fibra:max('fibra'),arde:max('arde'),olor:max('olor')})}
          this.quitar(c);s.mano=k;s.logro+=.05;
          this.anotar('hace',`${s.nombre} fabrica un ${nombre}`,s);this.descubrir(s,k,`inventó: ${nombre}`);
        }
      }
    }
  }
  morir(s,causa){
    this.seres.splice(this.seres.indexOf(s),1);this.muertes++;
    if(s.prev)this.recordar(s,s.prev.x,s.prev.k,-1.5);
    this.vidas.push(Math.round(s.edad));if(this.vidas.length>200)this.vidas.shift();
    const nota=s.edad+s.hijos*60;
    if(!this.mejor||nota>=this.mejor.nota*.9) this.mejor={red:s.red,gen:s.gen,curio:s.curio,nota};
    this.anotar('muere',`${s.nombre} muere por ${causa} a los ${Math.round(s.edad)} s`,s);
  }
  paso(dt){
    this.t+=dt;
    const noche=(this.t%120)>80;
    for(let i=(this.porVolver?.length??0)-1;i>=0;i--){const r=this.porVolver[i];if(this.t>r.cuando){this.porVolver.splice(i,1);this.poner(r.tipo,r.b)}}
    for(const c of [...this.cosas]){
      if(c.tipo==='fuego'&&(c.dura-=dt)<=0)this.quitar(c);
      if(TIPOS[c.tipo].animal){
        let v=c.tipo==='lobo'?1.7:1; c.dir+=entre(-1,1)*dt*2;
        if(c.tipo==='lobo'){
          const presa=this.seres.find(s=>Math.hypot(s.x-c.x,s.z-c.z)<7);
          const fuego=this.cosas.find(f=>f.tipo==='fuego'&&Math.hypot(f.x-c.x,f.z-c.z)<6);
          if(fuego)c.dir=Math.atan2(c.x-fuego.x,c.z-fuego.z);
          else if(presa){c.dir=Math.atan2(presa.x-c.x,presa.z-c.z);if(Math.hypot(presa.x-c.x,presa.z-c.z)<1.2){presa.salud-=.12*dt;presa.logro-=.25*dt;presa.causa='un lobo'}}
        }
        const B=BIOMAS[c.casa??1];
        c.x+=Math.sin(c.dir)*v*dt;c.z+=Math.cos(c.dir)*v*dt;
        if(c.x<B.x0+1||c.x>B.x1-1||Math.abs(c.z)>24){c.dir+=Math.PI;c.x=tope(c.x,B.x0+1,B.x1-1);c.z=tope(c.z,-24,24)}
      }
    }
    for(const s of [...this.seres]){
      s.edad+=dt;s.hambre=Math.min(1,s.hambre+.008*dt);
      const calor=this.cosas.some(c=>c.tipo==='fuego'&&Math.hypot(c.x-s.x,c.z-s.z)<4)||(s.mano&&TIPOS[s.mano].calor>.4);
      const antes=s.frio;
      s.frio=tope(s.frio+dt*(calor?-.08:biomaDe(s.x)===0?(noche?.03:.018):noche?.004:-.03),0,1);
      s.logro-=(s.frio-antes)*.8+.004*dt*(s.hambre>.6?3:1);
      if(s.hambre>=1){s.salud-=.025*dt;s.causa='hambre'}
      if(s.frio>=1){s.salud-=.03*dt;s.causa='frío'}
      if(s.hambre<.5&&s.frio<.5)s.salud=Math.min(1,s.salud+.008*dt);
      if(s.salud<=0){this.morir(s,s.causa??'heridas');continue}
      if(s.edad>360){this.morir(s,'vejez');continue}
      if((s.espera-=dt)<=0&&s.edad>40&&s.hambre<.4&&s.salud>.7&&this.seres.length<22){
        s.espera=45;s.hambre+=.3;s.hijos++;this.nacer(s,s.x+.8,s.z+.8);
      }
      if(!s.plan)this.decidir(s);
      const p=s.plan;p.paso+=dt;
      let destino=null;
      if(p.a==='explorar')destino={x:p.x2,z:p.z2};
      else if(p.c)destino=p.c;
      if(p.a==='alejarse'){
        const d=Math.atan2(s.x-p.c.x,s.z-p.c.z);s.dir=d;s.x=tope(s.x+Math.sin(d)*3.5*dt,-44,44);s.z=tope(s.z+Math.cos(d)*3.5*dt,-24,24);
        if(p.paso>1.5)s.plan=null;continue;
      }
      if(destino){
        const dx=destino.x-s.x,dz=destino.z-s.z,d=Math.hypot(dx,dz);
        if(d>1.1){s.dir=Math.atan2(dx,dz);s.x+=dx/d*3.2*dt;s.z+=dz/d*3.2*dt;if(p.paso>9)s.plan=null;continue}
      }
      p.listo=(p.listo??0)+dt;
      if(p.listo>(p.a==='quedarse'?3:.6)){this.ejecutar(s,p);s.plan=null}
    }
    while(this.seres.length<5)this.nacer(this.mejor);
  }
}
