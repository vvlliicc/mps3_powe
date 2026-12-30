'use strict'
const path=require('node:path')
const {models,parts,T}=require('../check.cjs')
const crossing=require('./bl-triangles.cjs')(T)
const bundle={}
Function('module',require('esbuild').buildSync({
 stdin:{contents:"export {MeshBVH} from './src/lib/three-mesh-bvh.module.js'",resolveDir:process.cwd()},
 alias:{three:path.resolve('src/lib/three.module.min.js')},bundle:true,platform:'node',format:'cjs',write:false
}).outputFiles[0].text)(bundle)
const {MeshBVH}=bundle.exports
const tree=g=>g.boundsTree??=new MeshBVH(g,{indirect:true})
const mesh=k=>models.body.getObjectByName(k==='MPS'?'ggMPS':'gg_'+k).children
const part=k=>parts['gg_'+k]
module.exports={mesh,part,T,tree,crossing,models,parts}
