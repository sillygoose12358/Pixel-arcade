/**
 * COLORING GAME
 * 
 * An interactive digital coloring book where players can color different themed pages
 * including flowers, stars, houses, rainbows, and butterflies. Features include:
 * - Multiple coloring pages to choose from
 * - Palette of 22+ vibrant colors
 * - Fill tool to quickly color regions
 * - Brush tool for freehand drawing with adjustable size
 * - Eraser tool to remove colors
 * - Clear canvas functionality
 * - Visual feedback for tool selection and page navigation
 */

const PALETTE_COLORS = ['#ff0000','#ff8800','#ffdd00','#00cc44','#0088ff','#9900cc','#ff00aa','#00ffcc','#ff99bb','#88ccff','#ffcc88','#99ff88','#663300','#003366','#660066','#ffffff','#aaaaaa','#555555','#000000','#ffeecc','#ccffee','#ffd0e0'];

const PAGES = [
  { name:'🏞️ Landscape', draw: drawLandscape },
  { name:'🌟 Star', draw: drawStar },
  { name:'🏠 House', draw: drawHouse },
  { name:'🌈 Rainbow', draw: drawRainbow },
  { name:'🦋 Butterfly', draw: drawButterfly },
];

let currentColor = '#ff0000';
let currentTool = 'fill';
let brushSize = 12;
let currentPage = 0;

const canvas = document.getElementById('colorCanvas');
const ctx = canvas.getContext('2d');
let colorLayer = null;

function initColorLayer() {
  colorLayer = ctx.createImageData(canvas.width, canvas.height);
  // fill white
  for (let i=0;i<colorLayer.data.length;i+=4) { colorLayer.data[i]=255;colorLayer.data[i+1]=255;colorLayer.data[i+2]=255;colorLayer.data[i+3]=255; }
}

function loadPage(idx) {
  currentPage = idx;
  document.querySelectorAll('.page-btn').forEach((b,i)=>b.classList.toggle('active',i===idx));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  initColorLayer();
  ctx.putImageData(colorLayer,0,0);
  PAGES[idx].draw();
}

function composite() {
  // draw color layer then outlines
  ctx.putImageData(colorLayer,0,0);
  PAGES[currentPage].draw();
}

// Drawing functions
function setStyle() {
  ctx.strokeStyle='#111';ctx.lineWidth=3;ctx.lineJoin='round';ctx.lineCap='round';
}

function drawLandscape() {
  setStyle();

  // Sun in top right corner
  ctx.beginPath();ctx.arc(420,60,35,0,Math.PI*2);ctx.stroke();
  // Sun rays
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    ctx.beginPath();
    ctx.moveTo(420+Math.cos(a)*45,60+Math.sin(a)*45);
    ctx.lineTo(420+Math.cos(a)*65,60+Math.sin(a)*65);
    ctx.stroke();
  }

  // Clouds
  ctx.beginPath();ctx.arc(100,80,25,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(130,80,30,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(160,80,25,0,Math.PI*2);ctx.stroke();

  ctx.beginPath();ctx.arc(320,100,20,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(345,100,25,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(370,100,20,0,Math.PI*2);ctx.stroke();

  // Mountains (background)
  ctx.beginPath();
  ctx.moveTo(0,280);
  ctx.lineTo(120,160);
  ctx.lineTo(240,280);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(150,280);
  ctx.lineTo(300,140);
  ctx.lineTo(450,280);
  ctx.stroke();

  // Trees
  // Tree 1 (left)
  ctx.beginPath();ctx.rect(80,300,20,80);ctx.stroke(); // trunk
  ctx.beginPath();ctx.arc(90,280,50,0,Math.PI*2);ctx.stroke(); // foliage

  // Tree 2 (center)
  ctx.beginPath();ctx.rect(230,320,25,90);ctx.stroke(); // trunk
  ctx.beginPath();
  ctx.moveTo(180,320);ctx.lineTo(242,260);ctx.lineTo(305,320);ctx.closePath();ctx.stroke(); // triangular tree

  // Tree 3 (right)
  ctx.beginPath();ctx.rect(370,310,20,75);ctx.stroke(); // trunk
  ctx.beginPath();ctx.arc(380,290,45,0,Math.PI*2);ctx.stroke(); // foliage

  // Ground/grass line
  ctx.beginPath();
  ctx.moveTo(0,380);
  ctx.quadraticCurveTo(120,370,240,380);
  ctx.quadraticCurveTo(360,390,480,380);
  ctx.lineTo(480,480);
  ctx.lineTo(0,480);
  ctx.closePath();
  ctx.stroke();

  // Small bushes
  ctx.beginPath();ctx.arc(50,390,25,0,Math.PI,true);ctx.stroke();
  ctx.beginPath();ctx.arc(420,385,30,0,Math.PI,true);ctx.stroke();
}

function drawStar() {
  setStyle();
  const cx=240,cy=220,R=160,r=70,n=5;
  ctx.beginPath();
  for(let i=0;i<n*2;i++){
    const a=i*Math.PI/n - Math.PI/2;
    const rad=i%2===0?R:r;
    i===0?ctx.moveTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad):ctx.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);
  }
  ctx.closePath();ctx.stroke();
  // inner star
  ctx.beginPath();
  for(let i=0;i<n*2;i++){
    const a=i*Math.PI/n - Math.PI/2;
    const rad=i%2===0?R*0.5:r*0.5;
    i===0?ctx.moveTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad):ctx.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);
  }
  ctx.closePath();ctx.stroke();
  // sparkles
  [[80,80],[400,80],[80,360],[400,360]].forEach(([x,y])=>{
    ctx.beginPath();ctx.moveTo(x-15,y);ctx.lineTo(x+15,y);ctx.moveTo(x,y-15);ctx.lineTo(x,y+15);ctx.stroke();
  });
}

function drawHouse() {
  setStyle();
  // walls
  ctx.strokeRect(100,220,280,200);
  // roof
  ctx.beginPath();ctx.moveTo(80,220);ctx.lineTo(240,80);ctx.lineTo(400,220);ctx.closePath();ctx.stroke();
  // door
  ctx.beginPath();ctx.roundRect(195,330,90,90,4);ctx.stroke();
  // windows
  ctx.strokeRect(120,250,70,60);
  ctx.strokeRect(290,250,70,60);
  // window cross
  ctx.beginPath();ctx.moveTo(155,250);ctx.lineTo(155,310);ctx.moveTo(120,280);ctx.lineTo(190,280);ctx.stroke();
  ctx.beginPath();ctx.moveTo(325,250);ctx.lineTo(325,310);ctx.moveTo(290,280);ctx.lineTo(360,280);ctx.stroke();
  // chimney
  ctx.strokeRect(300,100,40,80);
  // path
  ctx.beginPath();ctx.moveTo(195,420);ctx.lineTo(160,480);ctx.moveTo(285,420);ctx.lineTo(320,480);ctx.stroke();
}

function drawRainbow() {
  setStyle();
  // arcs
  const cx=240,cy=360;
  [180,150,120,90,60,30,10].forEach((r,i)=>{
    ctx.beginPath();
    ctx.arc(cx,cy,r*1.8,Math.PI,0,false);
    ctx.stroke();
  });
  // clouds
  [[90,350],[390,350]].forEach(([x,y])=>{
    ctx.beginPath();ctx.arc(x,y,35,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.arc(x-30,y+10,25,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.arc(x+30,y+10,25,0,Math.PI*2);ctx.stroke();
  });
  // sun
  ctx.beginPath();ctx.arc(240,100,50,0,Math.PI*2);ctx.stroke();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    ctx.beginPath();ctx.moveTo(240+Math.cos(a)*60,100+Math.sin(a)*60);ctx.lineTo(240+Math.cos(a)*80,100+Math.sin(a)*80);ctx.stroke();
  }
}

function drawButterfly() {
  setStyle();
  const cx=240,cy=220;
  // upper wings
  ctx.beginPath();ctx.ellipse(cx-90,cy-30,100,80,Math.PI*0.2,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx+90,cy-30,100,80,-Math.PI*0.2,0,Math.PI*2);ctx.stroke();
  // lower wings
  ctx.beginPath();ctx.ellipse(cx-60,cy+80,70,55,-Math.PI*0.1,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.ellipse(cx+60,cy+80,70,55,Math.PI*0.1,0,Math.PI*2);ctx.stroke();
  // body
  ctx.beginPath();ctx.ellipse(cx,cy+30,14,90,0,0,Math.PI*2);ctx.stroke();
  // antennae
  ctx.beginPath();ctx.moveTo(cx-5,cy-60);ctx.quadraticCurveTo(cx-40,cy-130,cx-50,cy-150);ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx+5,cy-60);ctx.quadraticCurveTo(cx+40,cy-130,cx+50,cy-150);ctx.stroke();
  ctx.beginPath();ctx.arc(cx-50,cy-150,8,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(cx+50,cy-150,8,0,Math.PI*2);ctx.stroke();
  // inner wing pattern
  ctx.beginPath();ctx.arc(cx-80,cy-50,25,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.arc(cx+80,cy-50,25,0,Math.PI*2);ctx.stroke();
}

// Flood fill on color layer
function floodFill(x, y, fillColor) {
  // Get the actual canvas data to check for outlines
  const canvasData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = colorLayer.data;
  const w = canvas.width, h = canvas.height;
  const idx = (y*w+x)*4;

  // Check if clicking on an outline - if so, don't fill
  if (canvasData.data[idx]<60 && canvasData.data[idx+1]<60 && canvasData.data[idx+2]<60) {
    return; // Clicked on black outline, don't fill
  }

  const tr = data[idx], tg = data[idx+1], tb = data[idx+2];
  const [fr,fg,fb] = hexToRgb(fillColor);
  if (tr===fr&&tg===fg&&tb===fb) return;
  const stack = [[x,y]];
  const visited = new Uint8Array(w*h);
  while (stack.length) {
    const [cx,cy] = stack.pop();
    if (cx<0||cx>=w||cy<0||cy>=h) continue;
    const i=(cy*w+cx)*4;
    if (visited[cy*w+cx]) continue;

    // Check if this pixel is an outline on the actual canvas (not colorLayer)
    const canvasIdx = i;
    if (canvasData.data[canvasIdx]<60 && canvasData.data[canvasIdx+1]<60 && canvasData.data[canvasIdx+2]<60) {
      continue; // Hit an outline, don't cross it
    }

    // Check if this pixel color is similar to target color
    if (Math.abs(data[i]-tr)>30||Math.abs(data[i+1]-tg)>30||Math.abs(data[i+2]-tb)>30) continue;
    visited[cy*w+cx]=1;
    data[i]=fr;data[i+1]=fg;data[i+2]=fb;data[i+3]=255;
    stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);
  }
  composite();
}

function hexToRgb(hex){
  const r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  return [r,g,b];
}

let isPainting = false;

canvas.addEventListener('mousedown', e => {
  isPainting = true;
  const {x,y} = getXY(e);
  if (currentTool==='fill') floodFill(x,y,currentColor);
  else doBrush(x,y);
});
canvas.addEventListener('mousemove', e => {
  if (!isPainting||currentTool==='fill') return;
  const {x,y} = getXY(e);
  doBrush(x,y);
});
canvas.addEventListener('mouseup', ()=>isPainting=false);
canvas.addEventListener('mouseleave',()=>isPainting=false);

canvas.addEventListener('touchstart',e=>{e.preventDefault();canvas.dispatchEvent(new MouseEvent('mousedown',{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}));},{passive:false});
canvas.addEventListener('touchmove',e=>{e.preventDefault();canvas.dispatchEvent(new MouseEvent('mousemove',{clientX:e.touches[0].clientX,clientY:e.touches[0].clientY}));},{passive:false});
canvas.addEventListener('touchend',e=>{e.preventDefault();canvas.dispatchEvent(new MouseEvent('mouseup'));},{passive:false});

function getXY(e) {
  const rect=canvas.getBoundingClientRect();
  return {x:Math.round((e.clientX-rect.left)*canvas.width/rect.width),y:Math.round((e.clientY-rect.top)*canvas.height/rect.height)};
}

function doBrush(x,y) {
  const col = currentTool==='erase'?'#ffffff':currentColor;
  const [r,g,b]=hexToRgb(col);
  const data=colorLayer.data;
  const w=canvas.width,h=canvas.height;
  const half=Math.floor(brushSize/2);
  for(let dy=-half;dy<=half;dy++) for(let dx=-half;dx<=half;dx++){
    if(dx*dx+dy*dy>half*half) continue;
    const nx=x+dx,ny=y+dy;
    if(nx<0||nx>=w||ny<0||ny>=h) continue;
    const i=(ny*w+nx)*4;
    data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=255;
  }
  composite();
}

function setColor(c){currentColor=c;document.querySelectorAll('.swatch').forEach(s=>s.classList.remove('active'));}
function setTool(t){currentTool=t;document.querySelectorAll('.tool-btn').forEach(b=>b.classList.remove('active'));document.getElementById('tool-'+t)?.classList.add('active');}
function resetPage(){if(confirm('Reset this page?'))loadPage(currentPage);}
function savePage(){const a=document.createElement('a');a.download='coloring-page.png';a.href=canvas.toDataURL();a.click();}

// Build palette
const paletteEl=document.getElementById('palette');
PALETTE_COLORS.forEach((col,i)=>{
  const s=document.createElement('div');s.className='swatch';s.style.background=col;
  s.onclick=()=>{setColor(col);document.querySelectorAll('.swatch').forEach(x=>x.classList.remove('active'));s.classList.add('active');};
  paletteEl.appendChild(s);
});

// Build page buttons
const pagesEl=document.getElementById('pageButtons');
PAGES.forEach((p,i)=>{
  const b=document.createElement('button');b.className='page-btn'+(i===0?' active':'');
  b.textContent=p.name;b.onclick=()=>loadPage(i);
  pagesEl.appendChild(b);
});

document.getElementById('bSize').addEventListener('input',function(){brushSize=parseInt(this.value);document.getElementById('bDisplay').textContent=brushSize;});

loadPage(0);
