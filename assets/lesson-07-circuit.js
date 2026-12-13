(()=>{
'use strict';
const get=id=>document.getElementById(id);if(!get('circuit-drawing'))return;
const bits={p:true,q:true,r:false};
function circuitValues(p,q,r){const u=p&&q,v=!r;return{u,v,f:u&&v};}
function drawCircuit(){const {p,q,r}=bits,{u,v,f}=circuitValues(p,q,r),bit=x=>Number(x),wire=(d,on)=>'<path d="'+d+'" fill="none" stroke="'+(on?'#176349':'#71847b')+'" stroke-width="5"/>';
get('circuit-drawing').innerHTML='<svg viewBox="0 0 1100 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Rangkaian gerbang AND, NOT, AND. u '+bit(u)+', v '+bit(v)+', F '+bit(f)+'">'+wire('M120 60H240',p)+wire('M120 120H240',q)+wire('M120 250H240',r)+wire('M370 90H540V130H760',u)+wire('M354 250H640V190H760',v)+wire('M890 160H1030',f)+'<g fill="var(--pale)" stroke="currentColor" stroke-width="3"><path d="M240 30H310A60 60 0 0 1 310 150H240Z"/><path d="M240 210L240 290L330 250Z"/><circle cx="342" cy="250" r="12"/><path d="M760 100H830A60 60 0 0 1 830 220H760Z"/></g><g fill="currentColor" font-family="Arial,sans-serif" font-size="27"><text x="10" y="68">p = '+bit(p)+'</text><text x="10" y="128">q = '+bit(q)+'</text><text x="10" y="258">r = '+bit(r)+'</text><text x="260" y="100">AND</text><text x="780" y="170">AND</text><text x="430" y="70">u = '+bit(u)+'</text><text x="450" y="285">v = '+bit(v)+'</text><text x="1000" y="120">F = '+bit(f)+'</text></g><circle cx="1045" cy="160" r="15" fill="'+(f?'#176349':'#d6dfda')+'" stroke="currentColor" stroke-width="2"/></svg>';
get('circuit-calculation').textContent='u = '+bit(p)+' ∧ '+bit(q)+' = '+bit(u)+'. v = ¬'+bit(r)+' = '+bit(v)+'. F = '+bit(u)+' ∧ '+bit(v)+' = '+bit(f)+'.';
for(const name of ['p','q','r']){get('circuit-'+name).textContent=name+' = '+bit(bits[name]);get('circuit-'+name).setAttribute('aria-pressed',String(bits[name]));}
}
for(const name of ['p','q','r'])get('circuit-'+name).onclick=()=>{bits[name]=!bits[name];drawCircuit();};drawCircuit();
})();
