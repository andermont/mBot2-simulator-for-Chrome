// Render the robot's rounded rectangles at 8x resolution, with a uniform inset for the folded display.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const root=path.join(__dirname,'..','extension'),svg=fs.readFileSync(path.join(root,'robot.svg'),'utf8')
const shapes=Array.from(svg.matchAll(/<rect x="(\d+)" y="(\d+)" width="(\d+)" height="(\d+)" rx="(\d+)" fill="#(\w+)"\/>/g),m=>{
 const [x,y,w,h,r]=m.slice(1,6).map(Number)
 return {x,y:y+20,w,h,r,rgb:Buffer.from(m[6],'hex')}
})
assert.equal(shapes.length,26)
const rim=shapes.at(-2),screen=shapes.at(-1),inset=screen.x-rim.x
screen.y=rim.y+inset
screen.h=rim.h-inset*2
assert.deepEqual([screen.x,screen.y,screen.w,screen.h],[55,59,160,145])
const white=[255,255,255]
// The toolbar shares the original body. Only the space beside it is for tires.
const body=shapes.at(-4),tire=shapes[0]
assert.deepEqual([body.x,body.y,body.w,body.h],[27,28,216,214])
function toolbar(x,y,n){
 const edge=Math.min(x,270-x)
 if(edge>=body.x)return color(x,y)
 const dy=y-tire.y
 if(!inside(edge,dy,body.x+tire.r,tire.h,tire.r))return
 const tracks=n<=16?3:n<=32?5:7
 const step=tire.h/tracks
 const tread=Math.abs(dy%step-step/2)
 if(edge>=2&&edge<=body.x-2&&tread<step*.235)return n<=16?[197,219,237]:[172,198,217]
 return n<=16?[116,146,172]:[89,117,144]
}
function inside(dx,dy,w,h,r){
 return Math.max(0,r-dx,dx-w+r)**2+Math.max(0,r-dy,dy-h+r)**2<=r**2
}
function color(x,y){
 if(y<=41&&y>=31+Math.abs(x-135))return white
 for(let i=shapes.length-1;i>=0;i--){
  const s=shapes[i],dx=x-s.x,dy=y-s.y
  if(inside(dx,dy,s.w,s.h,s.r))return s.rgb
 }
}
function uint(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(name,data){
 const b=Buffer.concat([Buffer.from(name),data])
 return Buffer.concat([uint(data.length),b,uint(zlib.crc32(b))])
}
function render(n,folded=false){
 const raw=Buffer.alloc(n*(1+n*4)),step=270/(n*8)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const rgb=[0,0,0],offset=y*(1+4*n)+1+4*x
  let hits=0
  for(let i=0;i<64;i++){
   const c=(folded?color:toolbar)((x*8+i%8+.5)*step,(y*8+(i>>3)+.5)*step,n)
   if(c){hits++;for(let j=0;j<3;j++)rgb[j]+=c[j]}
  }
  if(hits)rgb.forEach((v,j)=>raw[offset+j]=Math.round(v/hits))
  raw[offset+3]=Math.round(hits*255/64)
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([uint(n),uint(n),Buffer.from([8,6,0,0,0])])),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])
}
// Keep the original in-tab URL for already loaded copies of the extension.
const manifest=require('../extension/manifest.json')
const folded=manifest.web_accessible_resources[0].resources.find(name=>name.endsWith('.png'))
assert.equal(folded,'icon128.png')
assert.deepEqual(manifest.icons,manifest.action.default_icon)
assert(!Object.values(manifest.icons).includes(folded),'Toolbar must not replace the folded robot')
for(const [size,name] of [...Object.entries(manifest.icons),[128,folded]]){
 const file=path.join(root,name),png=render(+size,name===folded)
 if(name!==folded){
  const step=270/size
  for(let y=step/2;y<270;y+=step){
   for(let x=step/2;x<270;x+=step){
    if(x>=body.x&&x<=body.x+body.w)assert.deepEqual(toolbar(x,y,+size),color(x,y),name+' changed the body')
   }
  }
  for(let x=step/2;x<body.x;x+=step){
   assert(toolbar(x,135,+size)&&toolbar(270-x,135,+size),name+' has a gap beside a tire')
  }
 }
 if(process.argv.includes('--write')&&name!==folded)fs.writeFileSync(file,png)
 else {
  const actual=fs.readFileSync(file)
  const pixels=b=>zlib.inflateSync(b.subarray(41,41+b.readUInt32BE(33)))
  assert.deepEqual(pixels(actual),pixels(png),name)
 }
}
