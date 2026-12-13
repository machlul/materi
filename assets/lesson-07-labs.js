const evaluationCases={or:{label:'G = (p ∨ q) ∧ ¬r',calc:(p,q,r)=>(p||q)&&!r},block:{label:'G = p ∧ q',calc:(p,q,r)=>p&&q},bracket:{label:'G = p ∧ (q ∨ ¬r)',calc:(p,q,r)=>p&&(q||!r)},equivalent:{label:'G = p ∧ (q ∧ ¬r)',calc:(p,q,r)=>p&&(q&&!r)}};
function evaluateRuleCase(kind){const test=evaluationCases[kind],rows=[];for(let n=0;n<8;n++){const p=Boolean(n&4),q=Boolean(n&2),r=Boolean(n&1),expected=p&&q&&!r,actual=test.calc(p,q,r);rows.push({p,q,r,expected,actual,equal:expected===actual});}return rows;}
const evaluationState={p:true,q:false,r:false};
function updateEvaluation(){const kind=$('evaluation-case').value,rows=evaluateRuleCase(kind),num=v=>v?'1':'0',differences=rows.filter(x=>!x.equal),selected=rows.find(x=>['p','q','r'].every(k=>x[k]===evaluationState[k]));
 for(const name of ['p','q','r']){const b=$('evaluation-'+name);b.textContent=name+' = '+num(evaluationState[name]);b.setAttribute('aria-pressed',String(evaluationState[name]));}
 $('evaluation-formula').textContent='F = (p ∧ q) ∧ ¬r; '+evaluationCases[kind].label;
 $('evaluation-current').textContent='Masukan dipilih: p = '+num(selected.p)+', q = '+num(selected.q)+', r = '+num(selected.r)+'. F = '+num(selected.expected)+' dan G = '+num(selected.actual)+'. '+(selected.equal?'Hasil pada baris ini sama.':'Hasil pada baris ini berbeda.');
 $('evaluation-verdict').textContent=differences.length?'Belum sesuai kebutuhan. Ada '+differences.length+' baris berbeda: '+differences.map(x=>num(x.p)+num(x.q)+num(x.r)).join(', ')+'.':'Sesuai kebutuhan. Hasil sama pada seluruh 8 kombinasi.';
 $('evaluation-table').innerHTML='<div class="table-wrap"><table><caption>1 = benar, 0 = salah. Baris merah menunjukkan perbedaan.</caption><thead><tr><th>p</th><th>q</th><th>r</th><th>F</th><th>G</th><th>Sama?</th></tr></thead><tbody>'+rows.map(x=>'<tr class="'+(!x.equal?'evaluation-different ':'')+(['p','q','r'].every(k=>x[k]===evaluationState[k])?'evaluation-selected':'')+'">'+[x.p,x.q,x.r,x.expected,x.actual].map(v=>'<td>'+num(v)+'</td>').join('')+'<td>'+(x.equal?'Ya':'Tidak')+'</td></tr>').join('')+'</tbody></table></div>';
 $('evaluation-counts').textContent=(8-differences.length)+' baris sama; '+differences.length+' baris berbeda; total 8 kombinasi.';
}
for(const name of ['p','q','r'])$('evaluation-'+name).onclick=()=>{evaluationState[name]=!evaluationState[name];updateEvaluation();};
$('evaluation-case').onchange=updateEvaluation;updateEvaluation();
