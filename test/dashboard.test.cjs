const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync('public/index.html','utf8');
class Box{
 constructor(){this.value='';this.children=[];this.style={};this.dataset={};this.classList={toggle(){}}}
 setAttribute(){} append(...a){this.children.push(...a);this.lastElementChild=a.at(-1)}
 replaceChildren(...a){this.children=a}
 insertRow(){const b=new Box;this.append(b);return b}insertCell(){return this.insertRow()}
 querySelector(){return this.result??=new Box}
 querySelectorAll(){return this.items??=Array.from(this.innerHTML.matchAll(/data-point=/g),()=>new Box)}
}
const nodes=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(x=>[x[1],new Box]));
const context={document:{getElementById:id=>nodes[id],createElement:()=>new Box,querySelector:q=>nodes[q.slice(1)],querySelectorAll:()=>[]},window:{addEventListener(){},scrollTo(){},dispatchEvent(){}},location:{hash:''},requestAnimationFrame:f=>f(),Event:class{},Option:Box, URL,AbortSignal,fetch:async()=>{throw Error()}};
nodes.basis.value='yoy';nodes.series.value='0';
for(const file of ['app','dashboard']){
 assert(html.includes('src="'+file+'.js"'));
 new vm.Script(fs.readFileSync('public/'+file+'.js','utf8')).runInNewContext(context)
}
assert.equal(nodes.econGrid.children.length,12);assert.equal(nodes.footRows.children.length,26);
assert.equal(nodes.laborGrid.children.length,4);
for(let i=0;i<250;i++)for(const [v,n] of [['',10],['down',2],['up',5],['single',3]]){
 nodes.direction.value=v;nodes.direction.onchange();assert.equal(nodes.mallGrid.children.length,n);
 for(const box of [...nodes.mallGrid.children,...nodes.econGrid.children,...nodes.incomeGrid.children,...nodes.portfolioChart.children,...nodes.laborGrid.children]){
 assert(!/NaN|undefined/.test(box.innerHTML));assert(box.items.length);for(const b of box.items){b.onclick();assert(box.result.innerHTML.includes('https://'))}
 }}
for(const [state,n] of [['',11],['PA',10],['WV',1]]){nodes.warnState.value=state;nodes.warnState.onchange();assert.equal(nodes.warnBody.children.length,n)}
nodes.basis.value='mom';nodes.mallReset.onclick();assert.equal(nodes.basis.value,'yoy');
(async()=>{await nodes.texas.onclick();assert(nodes.txStatus.textContent.includes('unavailable'));context.fetch=async()=>({ok:true,json:async()=>[{job_site_name:'Test',total_layoff_number:'9',layoff_date:'2099-02-15T00:00:00'}]});await nodes.texas.onclick();assert(nodes.txStatus.textContent.includes('1 usable'));console.log('Passed')})()
