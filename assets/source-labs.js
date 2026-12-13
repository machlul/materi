(()=>{'use strict';
 const el=id=>document.getElementById(id);
 function sourceArrow(){
  const A=[1,2,3,4,5],B=[1,3,5,7,9,11,13],ya=x=>55+(x-1)*60,yb=y=>35+B.indexOf(y)*46;
  return '<svg viewBox="0 0 900 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram panah fungsi f(x)=2x+1 dari lima anggota A ke B"><defs><marker id="source-function-arrow" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="#176349"/></marker></defs><g font-family="Arial" font-size="25" fill="currentColor" text-anchor="middle"><text x="180" y="25">A</text><text x="680" y="25">B</text>'+A.map(x=>'<text x="180" y="'+(ya(x)+9)+'">'+x+'</text>').join('')+B.map(y=>'<text x="680" y="'+(yb(y)+9)+'">'+y+'</text>').join('')+'</g><g fill="none" stroke="#176349" stroke-width="2.5" marker-end="url(#source-function-arrow)">'+A.map(x=>'<path d="M220 '+ya(x)+'L635 '+yb(2*x+1)+'"/>').join('')+'</g></svg>';
 }
 document.querySelectorAll('[data-source-arrow]').forEach(node=>node.innerHTML=sourceArrow());
 if(el('source-function-x')){
  const update=()=>{const x=Number(el('source-function-x').value),m=Number(el('source-domain-count').value),n=Number(el('source-codomain-count').value);el('source-function-result').textContent='f('+x+') = 2('+x+') + 1 = '+(2*x+1)+'. Pasangan terurut: ('+x+', '+(2*x+1)+').';el('source-count-result').textContent='Banyak fungsi = '+n+'^'+m+' = '+(n**m)+'.';};
  ['source-function-x','source-domain-count','source-codomain-count'].forEach(id=>el(id).addEventListener('change',update));el('source-domain-count').value='3';el('source-codomain-count').value='2';update();
 }
 if(el('proof-k')){
  const update=()=>{let k=Math.max(-10,Math.min(10,Math.trunc(Number(el('proof-k').value)||0)));el('proof-k').value=k;const n=4*k;el('proof-source-result').textContent='k = '+k+'; n = 4('+k+') = '+n+'. Bentuk genap: n = 2('+2*k+'). Karena '+2*k+' bilangan bulat, n genap.';};el('proof-k').addEventListener('input',update);update();
 }
})();
