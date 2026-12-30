const es=require('esbuild'),fs=require('fs'),path=require('path')
const read=p=>fs.readFileSync('src/'+p,'utf8')
const options={bundle:true,loader:{'.hdr':'binary'},alias:{three:path.resolve('src/lib/three.module.min.js')},write:false,logLevel:'warning'}
let css=read('app.css')+read('bl/atlas.css')+read('mps/review.css'); for(let weight of [500,600,700])css+='@font-face{font-family:Barlow;font-style:normal;font-weight:'+weight+';font-display:swap;src:url(data:font/woff2;base64,'+fs.readFileSync('src/fonts/barlow-latin-'+weight+'-normal.woff2').toString('base64')+') format("woff2")}'
const reviews=JSON.parse(require('node:child_process').execFileSync('python3',['qa/registers.py','--bundle'],{encoding:'utf8',maxBuffer:4*1024*1024}))
let code=es.buildSync({...options,define:{GARAGE_REVIEWS:JSON.stringify(reviews.groups),GARAGE_FIGURES:JSON.stringify(reviews.drawings)},entryPoints:['src/js/app.js'],format:'esm',charset:'utf8',minify:false,target:'es2022'}).outputFiles[0].text
let html=read('index.html').replace(/<title>[\s\S]*?<\/head>/,()=>'<title>MPS UA Garage · Mazda MPS in 3D</title><meta name="description" content="Explore Mazda MPS models in 3D. Inspect the BL engine, wiring, underbody and service diagrams."><style>'+css+'</style></head>').replace('<html lang="en">','<html lang="en" data-theme="dark">').replace(/<script type="importmap">[\s\S]*?<\/body>/,()=>'<script type="module">'+code.replace(/<\/script/gi,'<\\/script')+'</script></body>')
const credits=['LICENSE','lib/three-license.txt','lib/three-mesh-bvh-license.txt','fonts/LICENSE'].map(read).join('\n')
html=html.replace('</html>',()=>'<!-- Adapted from https://github.com/iprotsiuk/garage · iprotsiuk and contributors. Mazda 3 BL interactive reconstruction. Comparison shell derived from Mazda 3 MPS by fedotbegimot, https://www.thingiverse.com/thing:4806492 under https://creativecommons.org/licenses/by/4.0/ (scale, normals, material assignments, optics, wheels). Illumination · Autoshop 01 by Oliksiy Yakovlyev / Poly Haven (CC0), https://polyhaven.com/a/autoshop_01 · HDRLoader (three.js authors, MIT). Technical diagrams © Mazda Motor Corporation, Owners Manual 2013 p. 8-20 and ESI am3zzw00008691 / am3zzw00012023.\n'+credits.replace(/--/g,'–')+'-->\n</html>')
const {version}=require('./package.json'),notes=require('./src/bl/releases.json')
if(notes[0].version!==version||!/^\d+\.\d+\.\d+$/.test(version))throw Error('Update release notes and package version together')
const target=process.env.GARAGE_HTML||'index.html'
html=html.replace('</head>','<meta name="garage-version" content="'+version+'"></head>')
html=html.replace(/<script type="module">([\s\S]*?)<\/script>/,(_,js)=>'<script type="module">'+es.transformSync(js,{minify:true,format:'esm',charset:'utf8',target:'es2022',logLevel:'silent'}).code.replace(/<\/script/gi,'<\\/script')+'</script>')
fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html)
fs.writeFileSync(path.join(path.dirname(target),'version.json'),JSON.stringify({version,date:notes[0].date,manualSignOff:notes[0].manualSignOff||'open',tag:'v'+version,sha256:require('node:crypto').createHash('sha256').update(html).digest('hex')},null,2)+'\n')
let check=es.buildSync({...options,entryPoints:['src/js/car.js'],platform:'node',format:'cjs'}).outputFiles[0].text
let output={}; Function('module',check)(output);const {models,parts,circuits,jobs}=output.exports;let faces=0,calls=0
for(let g of Object.values(models))g.traverse(o=>{if(o.geometry){faces+=o.geometry.index.count/3;calls++;if(!Number.isFinite(o.geometry.boundingSphere.radius))throw Error(o.parent.name)}})
console.log('HTML',html.length,'parts',Object.keys(parts).length,'circuits',Object.keys(circuits).length,'jobs',Object.keys(jobs).length,'triangles',faces,'draws',calls)
