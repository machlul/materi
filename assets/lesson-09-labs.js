const setUniverse=[1,2,3,4,5,6,7,8];
function calculateSet(A,B,U,operation){return U.filter(x=>{const a=A.includes(x),b=B.includes(x);return operation==='intersection'?a&&b:operation==='union'?a||b:operation==='complement'?!a:operation==='difference'?a&&!b:operation==='reverse'?b&&!a:a!==b;});}
function setText(values){return values.length?'{'+values.join(', ')+'}':'∅';}
function vennSvg(A,B,U,operation,id){
 const ink='currentColor',fill='#b8d9bc',clipA=id+'-a',clipB=id+'-b',maskA=id+'-ma',maskB=id+'-mb';
 const circleA='<circle cx="385" cy="200" r="145"',circleB='<circle cx="585" cy="200" r="145"';let shade='';
 if(operation==='intersection')shade=circleA+' fill="'+fill+'" clip-path="url(#'+clipB+')"/>';
 if(operation==='union')shade=circleA+' fill="'+fill+'"/>'+circleB+' fill="'+fill+'"/>';
 if(operation==='complement')shade='<rect x="20" y="25" width="960" height="350" fill="'+fill+'" mask="url(#'+maskA+')"/>';
 if(operation==='difference'||operation==='symmetric')shade+=circleA+' fill="'+fill+'" mask="url(#'+maskB+')"/>';
 if(operation==='reverse'||operation==='symmetric')shade+=circleB+' fill="'+fill+'" mask="url(#'+maskA+')"/>';
 const groups=[{x:325,values:U.filter(x=>A.includes(x)&&!B.includes(x))},{x:485,values:U.filter(x=>A.includes(x)&&B.includes(x))},{x:645,values:U.filter(x=>!A.includes(x)&&B.includes(x))},{x:830,y:305,values:U.filter(x=>!A.includes(x)&&!B.includes(x))}];
 const labels=groups.map(g=>{const rows=g.values.length?[g.values.slice(0,4).join(', '),g.values.slice(4).join(', ')].filter(Boolean):['∅'];return rows.map((t,i)=>'<text x="'+g.x+'" y="'+((g.y||195)+i*32)+'" text-anchor="middle">'+t+'</text>').join('');}).join('');
 return '<svg viewBox="0 0 1000 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagram Venn himpunan A dan B dalam semesta U"><defs><clipPath id="'+clipA+'">'+circleA+'/></clipPath><clipPath id="'+clipB+'">'+circleB+'/></clipPath><mask id="'+maskA+'"><rect width="1000" height="400" fill="white"/>'+circleA+' fill="black"/></mask><mask id="'+maskB+'"><rect width="1000" height="400" fill="white"/>'+circleB+' fill="black"/></mask></defs><rect x="20" y="25" width="960" height="350" rx="8" fill="var(--paper)" stroke="'+ink+'" stroke-width="2"/>'+shade+'<g fill="none" stroke="'+ink+'" stroke-width="3">'+circleA+'/>'+circleB+'/></g><g fill="'+ink+'" font-family="Arial,sans-serif" font-size="28"><text x="40" y="60">U</text><text x="310" y="90">A</text><text x="635" y="90">B</text>'+labels+'</g></svg>';
}
const setState={A:[2,4,6,8],B:[1,2,3,4]};
function updateSetLab(){const operation=$('set-operation').value,result=calculateSet(setState.A,setState.B,setUniverse,operation),labels={intersection:'A ∩ B',union:'A ∪ B',complement:'Aᶜ',difference:'A − B',reverse:'B − A',symmetric:'A △ B'};
 $('set-venn').innerHTML=vennSvg(setState.A,setState.B,setUniverse,operation,'set-live');
 $('set-result').textContent=labels[operation]+' = '+setText(result)+'. Banyak anggota = '+result.length+'.';
 $('set-definitions').textContent='U = '+setText(setUniverse)+'. A = '+setText(setState.A)+'. B = '+setText(setState.B)+'.';
}
document.querySelectorAll('[data-set-toggle]').forEach(input=>input.onchange=()=>{const key=input.dataset.setToggle,value=Number(input.value);setState[key]=input.checked?[...setState[key],value].sort((a,b)=>a-b):setState[key].filter(x=>x!==value);updateSetLab();});
$('set-operation').onchange=updateSetLab;
document.querySelectorAll('[data-static-venn]').forEach((node,i)=>node.innerHTML=vennSvg([2,4,6,8],[1,2,3,4],setUniverse,node.dataset.staticVenn,'set-static-'+i));updateSetLab();
