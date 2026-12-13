import { geoEquirectangular, geoPath, geoArea, geoCentroid } from 'd3-geo'; import { feature } from 'topojson-client'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const r=createRequire(process.cwd()+'/x.js'); const t=r('world-atlas/countries-50m.json'); const wc=r('world-countries/countries.json');
const p=geoPath(geoEquirectangular().scale(1800/Math.PI).translate([1800,900]).precision(0.5)).digits(0);
const L=new Intl.DisplayNames('fr',{type:'language'}),M=new Intl.DisplayNames('fr',{type:'currency'}),R=new Intl.DisplayNames('fr',{type:'region'});
const CAP=JSON.parse(fs.readFileSync('src/data/geo/monde.json')).pays; const REG={Africa:'Afrique',Americas:'Amériques',Asia:'Asie',Europe:'Europe',Oceania:'Océanie',Antarctic:'Antarctique'};
const out=[];
for(const f of feature(t,t.objects.countries).features){ const w=wc.find(x=>x.ccn3===f.id); let d=p(f); if(!d)continue; d=d.replace(/(-?\d+,-?\d+)(L\1)+/g,'$1');
 const nom=w?(CAP[w.cca2]?.[0]||R.of(w.cca2)):f.properties.name; const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates; const g=polys.map(c=>({type:'Polygon',coordinates:c})).sort((a,b)=>geoArea(b)-geoArea(a))[0]; const c=geoCentroid(g).map(v=>+v.toFixed(1));
 const js=(o,fn)=>Object.keys(o||{}).map(k=>{try{const v=fn.of(k);return v===k?null:v}catch{return null}}).filter(Boolean).slice(0,4).join(', ');
 out.push({n:nom,c:w?.cca2||'',cap:w?(CAP[w.cca2]?.[1]||w.capital?.[0]||''):'',r:REG[w?.region]||'',a:w?.area>0?Math.round(w.area):0,l:w?js(w.languages,L):'',m:w?js(w.currencies,M):'',v:w?.borders?.length||0,u:w?.unMember?1:0,ll:c,d});}
fs.writeFileSync('src/data/geo/globe.json',JSON.stringify(out)); console.log(out.length,fs.statSync('src/data/geo/globe.json').size,JSON.stringify(out.slice(0,3).map(x=>({...x,d:x.d.slice(0,30)}))), out.filter(x=>!x.c).map(x=>x.n).join(), out.find(x=>x.c=='FR').l);
