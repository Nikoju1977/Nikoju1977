'use strict';
(function(){
 const api=window.NikoAcademy,key='studio-niko-academy-v1',byId=id=>document.getElementById(id);
 const select=byId('course'),form=byId('quiz'),questions=byId('questions'),result=byId('result');
 let progress={},persistent=true;
 try{progress=api.normalizeProgress(JSON.parse(localStorage.getItem(key)||'{}'));}catch{persistent=false;}
 function save(){try{localStorage.setItem(key,JSON.stringify(progress));}catch{persistent=false;}}
 function renderProgress(){const complete=api.courses.filter(c=>progress[c.id]===c.questions.length).length;byId('progress').textContent=complete+'/'+api.courses.length+' ateliers réussis'+(persistent?'':' · Session uniquement');}
 function el(tag,text){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;}
 for(const c of api.courses){const option=el('option',c.title);option.value=c.id;select.append(option);}
 function render(){const c=api.course(select.value);byId('lesson-title').textContent=c.title;byId('lesson').textContent=c.lesson;byId('example').textContent=c.example;questions.replaceChildren();result.replaceChildren();
 c.questions.forEach((q,i)=>{const group=el('fieldset');group.append(el('legend',(i+1)+'. '+q.q));q.options.forEach((o,j)=>{const label=el('label'),input=el('input');input.type='radio';input.name='q'+i;input.value=String(j);input.required=true;label.append(input,document.createTextNode(o));group.append(label);});questions.append(group);});renderProgress();}
 select.addEventListener('change',render);
 form.addEventListener('submit',e=>{e.preventDefault();const c=api.course(select.value),data=new FormData(form),answers=c.questions.map((_,i)=>data.has('q'+i)?Number(data.get('q'+i)):-1);let report;try{report=api.evaluate(c.id,answers);}catch{result.textContent='Répondez à toutes les questions.';return;}progress=api.updateProgress(progress,c.id,report);save();renderProgress();result.replaceChildren(el('strong',report.score+'/'+report.total+(report.passed?' — Atelier réussi':' — Réessayez après lecture des corrections')));report.feedback.forEach((f,i)=>result.append(el('p',(i+1)+'. '+(f.correct?'Correct. ':'À revoir. ')+f.why)));});
 byId('reset').addEventListener('click',()=>{progress={};save();form.reset();result.textContent='Progression réinitialisée.';renderProgress();});
 render();
})();
