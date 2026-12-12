import panes from '../../assets/images/mark.json';

// Only static artwork from the bundle is interpolated into the receiver.
const mark = '<svg aria-hidden="true" width="1.25em" height="1.25em" viewBox="0 0 200 200">' +
  panes.map(p => '<polygon fill="' + p.fill + '" points="' + p.points + '"/>').join('') + '</svg>';
// Offline, same-origin receiver. Game text is only assigned through textContent.
export const receiver=String.raw`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Paskulitan Live</title>
<style>
*{box-sizing:border-box}body{margin:0;text-align:center;color:#fff4d5;background:radial-gradient(ellipse at top,#20476a,#121f3e 70%);font:bold 3vmin system-ui,sans-serif;min-height:100vh}
body:before{content:"";position:fixed;inset:0 0 auto;height:2.5vmin;background:radial-gradient(circle,#ffd45a 13%,transparent 16%) 0 0/7vmin 100%,radial-gradient(circle,#ff7662 12%,transparent 16%) 3.5vmin 0/7vmin 100%}
main,#pair{display:flex;align-items:center;justify-content:center;flex-direction:column;min-height:100vh;padding:5vmin 6vw;gap:1.75vmin}
[hidden]{display:none!important}#full{position:fixed;right:1vw;top:3vmin;background:none;color:#fff9;font:4vmin system-ui;padding:1vmin;z-index:3}
header{display:flex;align-items:center;justify-content:space-between;width:100%;color:#ffcc58;letter-spacing:.04em;font-size:3vmin}
svg{vertical-align:middle}header b{font-size:5.6vmin;color:white;font-variant-numeric:tabular-nums}
h1,h2,p{margin:0;line-height:1.14;text-wrap:balance;overflow-wrap:anywhere}
h1{color:#ffd262;font-size:7vmin}h2{font-size:5.2vmin}p{font-size:3.2vmin;color:#ffe7ab}
.scores,.lines{display:flex;flex-wrap:wrap;gap:1.4vmin;justify-content:center;width:100%}
.score{min-width:25%;max-width:45%;padding:1vmin 3vmin;border-bottom:.6vmin solid #fa7666;border-radius:1vmin;overflow-wrap:anywhere}
.score:nth-child(even){border-color:#4bddad}
.score strong{display:block;font-size:7vmin;line-height:1.1;color:#ffd262}
.active{background:#ffffff14;outline:.3vmin solid #ffcd57}
.line{width:48%;padding:1.35vmin;background:#203e62;border-radius:1.1vmin;font-size:3.6vmin;overflow-wrap:anywhere}
.trivia .line{text-align:left}.trivia .active,.correct{background:#08734f}
.bayong .line{width:28%;border-radius:50% 50% 2em 2em;padding:5vmin 1vmin 2vmin;background:repeating-linear-gradient(45deg,#754321,#754321 .45em,#87512b .45em,#87512b .9em);border-bottom:.4em solid #f3b241}
.bayong .active{background:#fbcb5a;color:#101f37}
.freeze{background:#922b2e}.playing.stopdance,.playing.trip{background:radial-gradient(ellipse at bottom,#19745a,transparent)}
.stopdance h2,.trip h2{font-size:16vmin}
.henyo header b,.charades header b,.count header b{font-size:13vmin}
.wheel{position:relative}.wheel:after{content:"▼";color:#ffd147;position:absolute;top:-2vmin;left:50%;transform:translateX(-50%);font-size:6vmin;text-shadow:0 .3vmin #152340}
canvas{display:block;width:52vmin;height:52vmin}
button,input{font:inherit;border:0;padding:1em;border-radius:.5em;text-align:center}button{background:#ffc644;color:#162542;cursor:pointer}
#pair{font-size:max(20px,3vmin)}#pair input{width:12em}#status{color:#ffd262;min-height:1em}
.large .score{min-width:16%;font-size:2.4vmin}.large strong{font-size:4vmin}.large .line{font-size:2.9vmin;padding:.9vmin}
@media(prefers-reduced-motion:no-preference){.active,.correct,h1{animation:pop .33s ease-out}@keyframes pop{from{transform:scale(.94);opacity:.6}}}
@media(orientation:portrait){header,p,.score{font-size:4vmin}.line{width:96%;font-size:4.7vmin;padding:2vmin}.score{min-width:38%}main{gap:3vmin}.bayong .line{width:43%}canvas{width:75vmin;height:75vmin}}
</style>
<button id="full" aria-label="Full screen">⛶</button>
<section id="pair"><h1>${mark} Paskulitan</h1><div id="status">Live Display</div><input id="pin" inputmode="numeric" maxlength="6" placeholder="PIN" autocomplete="off"><button id="join">▶ Live</button></section>
<main hidden></main>
<script>
(function(){
var main=document.querySelector('main'),by=function(id){return document.getElementById(id)},pair=by('pair'),pin=by('pin'),status=by('status');
var key=location.hash.slice(1),id=Math.random().toString(36).slice(2)+Date.now(),seq=-1,last=0,offset=0,clock,deadline,frame,started=0;
history.replaceState(null,'','/');
function add(tag,value,parent,cls){
 var el=document.createElement(tag);el.className=cls||'';el.textContent=value==null?'':value;(parent||main).appendChild(el);return el
}
function wheel(w){
 var c=add('canvas','',add('div','',main,'wheel')),n=w.names.length;
 c.width=c.height=880;var g=c.getContext('2d'),step=2*Math.PI/n;
 g.translate(440,440);
 w.names.forEach(function(name,i){
 g.fillStyle=['#bd332d','#fff1ce','#106b50','#ffc442'][i%4];
 g.beginPath();g.moveTo(0,0);g.arc(0,0,410,-Math.PI/2,-Math.PI/2+step);g.fill();
 if(n<=48){g.save();g.rotate(-Math.PI/2+step/2);g.fillStyle=i%2?'#14213b':'#fff';g.textAlign='right';g.font='bold '+Math.min(46,1050/n)+'px sans-serif';g.fillText(name,380,260);g.restore()}g.rotate(step)
 });
 g.beginPath();g.arc(0,0,414,0,Math.PI*2);g.strokeStyle='#ffc84a';g.lineWidth=16;g.stroke();
 g.beginPath();g.arc(0,0,54,0,Math.PI*2);g.fillStyle='#ffc84a';g.fill();
 function bez(t,a,b){return 3*t*(1-t)*((1-t)*a+t*b)+t*t*t}
 function spin(){
 var f=w.duration?Math.min(1,Math.max(0,(Date.now()+offset-w.start)/w.duration)):1;
 var l=0,r=1;for(var i=0;i<13;i++){var t=(l+r)/2;if(bez(t,.24,.16)<f)l=t;else r=t}
 c.style.transform='rotate('+(f===1?w.to:w.from+(w.to-w.from)*bez(t,.02,1))+'deg)';
 if(f<1)frame=requestAnimationFrame(spin)
 }spin()
}
function timer(){
 if(!clock || !deadline)return;
 var s=Math.max(0,Math.ceil((deadline-Date.now()-offset)/1000));
 clock.textContent=s;clock.style.color=s<=10?'#ff9577':'white'
}
function render(v){
 cancelAnimationFrame(frame);main.textContent='';pair.hidden=true;main.hidden=false;
 main.className=(v.kind||'')+' '+v.phase+(((v.lines||[]).length>6||(v.scores||[]).length>3)?' large':'');
 var top=add('header','');var brand=add('span','PASKULITAN',top);brand.insertBefore(document.querySelector('#pair svg').cloneNode(true),brand.firstChild);add('span',(v.title||'LIVE')+(v.round?'   /   '+v.round:''),top);
 clock=add('b','',top);deadline=v.deadline;timer();
 if(!v.kind)add('h1','Maligayang Pasko!');
 if(v.winner)add('h1','★ '+v.winner);
 if(v.scores && v.scores.length){var scores=add('div','',main,'scores');v.scores.forEach(function(x){var el=add('div',(x.active?'▶ ':'')+x.name,scores,'score'+(x.active?' active':''));add('strong',x.score,el)})}
 if(v.question)add('h2',v.question);
 if(v.wheel)wheel(v.wheel);
 if(v.lines){var list=add('div','',main,'lines');v.lines.forEach(function(line,i){
 add('div',(v.kind==='trivia'?String.fromCharCode(i+65)+'   ':v.kind==='gameshow'?(i+1)+'   ':'')+line,list,'line'+(i===v.selected?' active':'')+(i===v.correct?' correct':''))
 })}
 if(v.caption)add('p',v.caption)
}
function hide(message){main.hidden=true;main.textContent='';cancelAnimationFrame(frame);clock=null;pair.hidden=false;status.textContent=message;seq=-1}
function get(path,headers,cb){
 var req=new XMLHttpRequest();req.open('GET',path);req.timeout=2200;
 Object.keys(headers).forEach(function(h){req.setRequestHeader(h,headers[h])});
 req.onloadend=function(){var data;try{data=JSON.parse(req.responseText)}catch(e){}cb(req.status,data)};req.send()
}
function poll(){
 if(!key)return;
 var t=Date.now();
 get('/state',{'Authorization':'Bearer '+key,'X-Receiver':id,'X-Revision':String(seq)},function(code,p){
 if(code===403){key='';hide('Session ended · PIN');return}
 if(code===200 && p && p.seq>=seq){
   last=Date.now();offset=p.now-(last+t)/2;
   if(p.view && p.seq>seq){seq=p.seq;render(p.view)}
 }else if(!last || Date.now()-last>2600)hide(code===429?'Busy':'Disconnected · retrying…');
 setTimeout(poll,code===200?300:1200)
 })
}
by('join').onclick=function(){if(key||started)return;started=1;get('/pair',{'X-Pin':pin.value},function(code,p){started=0;if(code===200&&p){key=p.key;pin.value='';poll()}else status.textContent='Check PIN / connection'})};
pin.onkeydown=function(e){if(e.key==='Enter')by('join').click()};
by('full').onclick=function(){if(document.fullscreenElement)document.exitFullscreen();else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen()};
setInterval(function(){if(last&&!main.hidden&&Date.now()-last>3100)hide('Disconnected · retrying…');timer()},100);
poll()
})();
</script></html>`;