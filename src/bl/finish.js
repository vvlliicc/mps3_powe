import * as T from 'three'

// The surface normal and colour noise are anchored to the part, including when
// it is separated from the car. One mipmapped, tileable grain for the materials.
function noiseTile(){
  const n=256, data=new Uint8Array(n*n*4)
  let s=9743121
  for(let i=0;i<data.length;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;data[i]=s>>>24}
  const texture=new T.DataTexture(data,n,n)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=texture.needsUpdate=true
  return texture
}
const grit=noiseTile()
const seen=new WeakSet()
export const materialDetail=m=>{
  if(seen.has(m)||!m.isMeshStandardMaterial||m.transparent||m.userData.wide||m.name==='wire_jacket')return
  seen.add(m)
  const before=m.onBeforeCompile,finish=m.clearcoat>0?'coat':m.metalness>.44?'cast':'rubber'
  m.customProgramCacheKey=()=> 'bl-finish-'+finish
  m.onBeforeCompile=(sh,...args)=>{
    before.call(m,sh,...args)
    sh.uniforms.fleck={value:grit}
    sh.vertexShader='varying vec3 localSurface;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalSurface=position;')
    sh.fragmentShader='uniform sampler2D fleck; varying vec3 localSurface;\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 blq = localSurface;
      vec3 tn=abs(inverseTransformDirection(normal,viewMatrix));
      tn=tn*tn; tn*=tn; tn/=max(dot(tn,vec3(1.)),.0001);
      vec4 sand=texture2D(fleck,blq.xy*.743)*tn.z+texture2D(fleck,blq.xz*.743)*tn.y+texture2D(fleck,blq.zy*.743)*tn.x-.5;
      vec4 flecks=texture2D(fleck,blq.xy*.302)*tn.z+texture2D(fleck,blq.xz*.302)*tn.y+texture2D(fleck,blq.zy*.302)*tn.x-.5;
      vec2 uvPatina=vec2(dot(blq,vec3(.77,.59,.23)),dot(blq,vec3(-.24,.62,.69)));
      vec4 flow=texture2D(fleck,uvPatina*.044)-.5;
      float wideNoise=texture2D(fleck,uvPatina*.009).r-.5;
      ${finish==='coat'?`
        roughnessFactor=clamp(roughnessFactor+.036*sand.g+.008*flow.g,.09,.38);
        diffuseColor.rgb*=1.+.15*sand.r+.026*flecks.b;
        normal=normalize(normal+.024*sand.rgb+.004*flecks.xyz);
      `:`
        float level=smoothstep(.16,.52,roughnessFactor);
        roughnessFactor=clamp(roughnessFactor+(.136*sand.z+.086*flecks.w+.044*flow.g+.042*wideNoise)*level,.09,.98);
        diffuseColor.rgb *= 1.+level*(.22*sand.g+.154*flecks.g+.044*flow.z+.019*wideNoise);
        normal=normalize(normal+level*(sand.xzy*${finish==='cast'?'.149':'.119'}+flecks.yzw*.035+flow.xyz*.005));
      `}
    `)
  }
}

// Contact shading from the current frame. No baked shadow remains after hiding
// a cover. Resolve colour in linear light and preserve the transparent stage.
export function contactRenderer(renderer,scene,camera){
  const basic=()=>renderer.render(scene,camera)
  if(!renderer.extensions.has('EXT_color_buffer_float'))return basic
  const colour=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    depthBuffer:true,stencilBuffer:false,samples:0,minFilter:T.LinearFilter,magFilter:T.LinearFilter
  })
  const shade=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false})
  const dimensions=new T.Vector2()
  const params={
    tex:{value:colour.texture},zMap:{value:colour.depthTexture},occlusion:{value:shade.texture},
    px:{value:new T.Vector2()},clip:{value:new T.Vector2()},slope:{value:new T.Vector2()},size:{value:1},amount:{value:1}
  }
  const passScene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const vertexShader='varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}'
  const shared=`
    varying vec2 coord;
    uniform sampler2D zMap;
    uniform vec2 px,clip,slope;
    uniform float size,amount;
    float zAt(vec2 v){
      float d=texture2D(zMap,v).r;
      return clip.x*clip.y/(clip.x+(1.-d)*(clip.y-clip.x));
    }
    vec3 positionAt(vec2 v,float z){return vec3((v*2.-1.)*slope,-1.)*z;}
    float rand(vec2 st){return fract(52.982*fract(dot(st,vec2(.06711056,.00583715))));}
  `
  const ao=new T.ShaderMaterial({
    uniforms:params,depthTest:false,depthWrite:false,toneMapped:false,vertexShader,
    fragmentShader:shared+`
    vec3 axisDelta(vec2 v,vec2 delta,vec3 p){
      vec3 a=positionAt(v+delta,zAt(v+delta))-p;
      vec3 b=p-positionAt(v-delta,zAt(v-delta));
      return abs(a.z)<abs(b.z)?a:b;
    }
    void main(){
      vec2 uv=(floor(coord/px)+.5)*px;
      float z=zAt(uv);
      if(z>clip.y*.97){gl_FragColor=vec4(1.);return;}
      vec3 p=positionAt(uv,z);
      vec3 dx=axisDelta(uv,vec2(px.x,0.),p),dy=axisDelta(uv,vec2(0.,px.y),p);
      vec3 N=normalize(cross(dx,dy));
      float phi=rand(gl_FragCoord.xy)*6.2831853;
      vec2 d=vec2(cos(phi),sin(phi));
      float jitter=rand(gl_FragCoord.yx+vec2(31.02,1.75));
      float scale=2.*z*slope.y*px.y;
      float extent=clamp(size/scale,10.,150.);
      float bias=.64*scale;
      float total=0.;
      for(int j=0;j<32;j++){
        float u=(float(j)+jitter)/32.;
        float r=1.5+extent*u*u;
        vec2 probe=uv+floor(d*r+.5)*px;
        vec3 diff=positionAt(probe,zAt(probe))-p;
        float dist=length(diff);
        float cosA=max(0.,(dot(N,diff)-bias)/max(.0001,dist)-.065);
        total+=cosA*(1.-smoothstep(.0,size*1.57,dist));
        d=mat2(-.737369,.67549,-.67549,-.737369)*d;
      }
      float f=exp2(-amount*total*.23);
      gl_FragColor=vec4(f,fract(z*4.),fract(z/64.),1.);
    }`
  })
  const resolve=new T.ShaderMaterial({
    uniforms:params,depthTest:false,depthWrite:false,vertexShader,
    fragmentShader:shared+`
      uniform sampler2D tex,occlusion;
      void main(){
        vec4 src=texture2D(tex,coord);
        if(src.a<.001){gl_FragColor=vec4(0.);return;}
        float z=zAt(coord);
        vec3 col=src.rgb/src.a;
        if(z<clip.y*.97){
          float occ=0., weight=0.;
          vec2 dims=vec2(textureSize(occlusion,0)),c=coord*dims-.5;
          vec2 centre=floor(c+.5);
          float sigma=.00065*z+.003;
          for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
            vec2 q=centre+vec2(float(x),float(y));
            vec2 uv=(q+.5)/dims;
            vec2 offset=q-c;
            vec3 val=texture2D(occlusion,uv).rgb;
            float w=exp2(-.93*dot(offset,offset)-abs(z-zAt(uv))/sigma);
            occ+=w*val.r;weight+=w;
          }
          float shadow=clamp((occ+.001)/(weight+.001),.17,1.);
          col *= mix(vec3(.014,.018,.03),vec3(1.),vec3(shadow));
          col *= 1.-.082*dot(coord-.5,coord-.5);
        }
        gl_FragColor=vec4(col,src.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb=clamp(gl_FragColor.rgb+(rand(gl_FragCoord.xy)-.5)*.006,0.,1.)*src.a;
      }`
  })
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),ao);plane.frustumCulled=false;passScene.add(plane)
  let w0=0,h0=0,bad=false
  renderer.domElement.addEventListener('webglcontextrestored',()=>{bad=false;w0=0})
  return (dist,skip)=>{
    if(skip||bad)return basic()
    renderer.getDrawingBufferSize(dimensions)
    const factor=Math.min(1,Math.sqrt(3400000/Math.max(1,dimensions.x*dimensions.y)))
    const w=Math.max(1,Math.round(dimensions.x*factor)),h=Math.max(1,Math.round(dimensions.y*factor))
    if(w!==w0||h!==h0){
      const samples=w*h<1600000&&renderer.getPixelRatio()<1.65?Math.min(4,renderer.capabilities.maxSamples):0
      colour.samples=samples
      colour.setSize(w,h);shade.setSize(Math.ceil(w*.65),Math.ceil(h*.65))
      w0=w;h0=h;params.px.value.set(1/w,1/h)
    }
    params.clip.value.set(camera.near,camera.far)
    params.slope.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5])
    params.size.value=T.MathUtils.clamp(dist*.051,.23,2.84)
    params.amount.value=dist>65?.86:1.08
    try{
      renderer.setRenderTarget(colour);renderer.render(scene,camera)
      plane.material=ao
      renderer.setRenderTarget(shade);renderer.render(passScene,eye)
      plane.material=resolve
      renderer.setRenderTarget(null);renderer.render(passScene,eye)
    }catch(error){
      bad=true;renderer.setRenderTarget(null);console.warn('Direct render fallback:',error);basic()
    }
  }
}
