function functionReport(A,B,pairs){
 const outside=pairs.find(([a,b])=>!A.includes(a)||!B.includes(b));
 if(outside)return {valid:false,reason:'Pasangan ('+outside.join(', ')+') berada di luar A × B.',injective:null,surjective:null,bijective:null,range:[]};
 const rows=A.map(a=>[a,[...new Set(pairs.filter(p=>p[0]===a).map(p=>p[1]))]]),bad=rows.find(([,ys])=>ys.length!==1);
 if(bad)return {valid:false,reason:bad[1].length===0?'Masukan '+bad[0]+' belum memiliki keluaran.':'Masukan '+bad[0]+' memiliki '+bad[1].length+' keluaran. Syaratnya tepat satu.',injective:null,surjective:null,bijective:null,range:[...new Set(pairs.map(p=>p[1]))]};
 const range=[...new Set(rows.map(r=>r[1][0]))],collision=rows.find((r,i)=>rows.some((s,j)=>j>i&&s[1][0]===r[1][0])),miss=B.find(b=>!range.includes(b)),inj=range.length===A.length,surj=miss===undefined;
 return {valid:true,reason:'Semua anggota A memiliki tepat satu keluaran di B.',range,injective:inj,surjective:surj,bijective:inj&&surj,injectiveReason:inj?'Setiap masukan berbeda memiliki keluaran berbeda.':'Ada masukan berbeda yang sama-sama menghasilkan '+collision[1][0]+'.',surjectiveReason:surj?'Semua anggota kodomain B mendapat pasangan.':'Anggota '+miss+' pada kodomain B belum mendapat pasangan.'};
}
function mappingSvg(A,B,pairs,id){
 const y=(arr,v)=>65+arr.indexOf(v)*270/Math.max(1,arr.length-1),nodes=[...A.map(a=>({label:a,x:140,y:y(A,a)})),...B.map(b=>({label:b,x:660,y:y(B,b)}))];
 return '<svg viewBox="0 0 800 410" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram pemetaan dari himpunan A ke B"><defs><marker id="'+id+'" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#176349"/></marker></defs><g fill="none" stroke="#176349" stroke-width="3" marker-end="url(#'+id+')">'+pairs.map(([a,b])=>'<path d="M176 '+y(A,a)+'L624 '+y(B,b)+'"/>').join('')+'</g><g fill="var(--paper)" stroke="currentColor" stroke-width="2">'+nodes.map(n=>'<circle cx="'+n.x+'" cy="'+n.y+'" r="31"/>').join('')+'</g><g fill="currentColor" font-family="Arial,sans-serif" font-size="30" text-anchor="middle"><text x="140" y="24">A</text><text x="660" y="24">B</text>'+nodes.map(n=>'<text x="'+n.x+'" y="'+(n.y+10)+'">'+n.label+'</text>').join('')+'</g></svg>';
}
function functionPlaneSvg(pairs){
 const px=x=>120+145*x,py=y=>345-43*y;let grid='',labels='';
 for(let x=0;x<=3;x++){grid+='<path d="M'+px(x)+' 65V345"/>';labels+='<text x="'+px(x)+'" y="380">'+x+'</text>';}
 for(let y=0;y<=6;y++){grid+='<path d="M120 '+py(y)+'H600"/>';labels+='<text x="85" y="'+(py(y)+8)+'">'+y+'</text>';}
 return '<svg viewBox="0 0 800 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Titik fungsi f(x) sama dengan 2x pada domain 1, 2, 3"><g fill="none" stroke="#cfdcd4" stroke-width="1">'+grid+'</g><path d="M120 55V345H650" fill="none" stroke="currentColor" stroke-width="3"/><g fill="currentColor" font-size="26" font-family="Arial,sans-serif" text-anchor="middle">'+labels+'<text x="680" y="350">x</text><text x="120" y="30">f(x)</text></g><g fill="#176349">'+pairs.map(([a,b])=>'<circle cx="'+px(a)+'" cy="'+py(b)+'" r="8"/>').join('')+'</g></svg>';
}
function composeValues(x,order){const first=order==='gf'?x+1:2*x;return {first,result:order==='gf'?2*first:first+1};}
const functionPresets={bijective:['c','a','b'],constant:['a','a','a'],missing:['a','b',''],branch:['a,b','b','c']};
function updateFunctionLab(){
 const A=[1,2,3],B=['a','b','c'],pairs=A.flatMap(a=>$('map-'+a).value.split(',').filter(Boolean).map(b=>[a,b])),r=functionReport(A,B,pairs);
 $('function-map').innerHTML=mappingSvg(A,B,pairs,'function-live');
 $('function-pairs').textContent='R = '+(pairs.length?'{'+pairs.map(p=>'('+p.join(', ')+')').join(', ')+'}':'∅');
 $('function-status').className='function-status '+(r.valid?'is-valid':'is-invalid');$('function-status').textContent=(r.valid?'Merupakan fungsi. ':'Belum memenuhi syarat fungsi. ')+r.reason;
 $('function-properties').innerHTML=r.valid?'<p><strong>Range:</strong> {'+r.range.join(', ')+'}</p><p><strong>Injektif: '+(r.injective?'Ya':'Tidak')+'.</strong> '+r.injectiveReason+'</p><p><strong>Surjektif: '+(r.surjective?'Ya':'Tidak')+'.</strong> '+r.surjectiveReason+'</p><p><strong>Bijektif: '+(r.bijective?'Ya':'Tidak')+'.</strong> Harus injektif dan surjektif sekaligus.</p>':'<p>Perbaiki pasangan terlebih dahulu. Pemeriksaan jenis fungsi dilakukan setelah syarat fungsi terpenuhi.</p>';
}
document.querySelectorAll('[data-function-diagram]').forEach((node,i)=>{const d=JSON.parse(node.dataset.functionDiagram);node.innerHTML=d.mode==='plane'?functionPlaneSvg(d.pairs):mappingSvg(d.A,d.B,d.pairs,'function-static-'+i);});
$('function-preset').onchange=()=>{const values=functionPresets[$('function-preset').value];values.forEach((v,i)=>$('map-'+(i+1)).value=v);updateFunctionLab();};
for(let a=1;a<=3;a++)$('map-'+a).onchange=updateFunctionLab;
updateFunctionLab();
function updateCompositionLab(){const x=Number($('composition-input').value),order=$('composition-order').value,r=composeValues(x,order),gf=order==='gf';$('composition-steps').innerHTML='<div><span>Masukan</span><strong>x = '+x+'</strong></div><div><span>Langkah pertama</span><strong>'+(gf?'f('+x+') = '+x+' + 1':'g('+x+') = 2 × '+x)+' = '+r.first+'</strong></div><div><span>Langkah kedua</span><strong>'+(gf?'g('+r.first+') = 2 × '+r.first:'f('+r.first+') = '+r.first+' + 1')+' = '+r.result+'</strong></div>';$('composition-result').textContent=(gf?'(g ∘ f)':'(f ∘ g)')+'('+x+') = '+r.result+'. '+(gf?'Kerjakan f terlebih dahulu, lalu g.':'Kerjakan g terlebih dahulu, lalu f.');}
$('composition-input').oninput=updateCompositionLab;$('composition-order').onchange=updateCompositionLab;updateCompositionLab();
