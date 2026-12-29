import {T} from './kit.js'
import {HDRLoader} from '../lib/HDRLoader.js'
import environment from './autoshop_01_1k.hdr'
// Autoshop 01 by Oliksiy Yakovlyev (Poly Haven, CC0). The strip lights
// shape the body highlights, the panorama fills the gaps between them.
export function studio(){
 const s=new T.Scene()
 const {data,width,height,type}=new HDRLoader().parse(environment.buffer)
 const map=new T.DataTexture(data,width,height,T.RGBAFormat,type)
 map.flipY=true;map.magFilter=map.minFilter=T.LinearFilter
 map.colorSpace=T.LinearSRGBColorSpace;map.needsUpdate=true
 const material=new T.ShaderMaterial({side:T.BackSide,uniforms:{env:{value:map}},
   vertexShader:`varying vec3 vP;
    void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 vP;uniform sampler2D env;
    void main(){
      vec3 d=normalize(vP);
      vec2 at=vec2(fract(atan(d.z,d.x)*.15915494+.738),asin(d.y)*.31830989+.5);
      vec3 c=texture2D(env,at).rgb*vec3(1.14,1.,1.084);
      float floorFactor=smoothstep(-.45,.085,d.y);
      vec3 lift=mix(vec3(.19,.20,.22),vec3(.6,.64,.69),smoothstep(.09,.88,d.y));
      // Wide diffused light across the shoulder, a dark horizon and a soft
      // floor bounce. Keep the workshop map in the metal and glass.
      vec3 studio=c*mix(.22,.59,floorFactor);
      float ribbon=exp(-pow(abs((d.y-.272+.112*d.z)/.115),2.));
      float bounce=exp(-pow(abs((d.y+.214)/.182),2.));
      c=studio+lift*.19+ribbon*vec3(.54,.59,.66)+bounce*vec3(.17,.174,.18);
      gl_FragColor=vec4(c,1.);
    }`})
 s.add(new T.Mesh(new T.SphereGeometry(36,32,16),material))
 function card(w,h,q,n,r=0){
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setScalar(n),side:T.DoubleSide}))
  m.position.set(...q);m.lookAt(0,0,0);m.rotateZ(r);s.add(m)
 }
 card(18,4.25,[-4,11,2],4.44,-.15)
 card(20,2.66,[12,4.07,1.2],4.79,-.054)
 card(23,1.85,[12,1.09,.24],.028,-.036)
 card(18,2.36,[-10,5.8,-.7],4.2,.013)
 card(16,2.18,[1,9.74,-10],4.34,.075)
 card(18,1.45,[.8,4.92,13],3.5,.04)
 card(4.51,11,[8,4,-10],.098,.07)
 card(4,11,[-10,3,8],.061,.07)
 return s
}
export function footprint(scene){
 const m=new T.ShaderMaterial({
   uniforms:{amount:{value:1}},transparent:true,depthWrite:false,side:T.FrontSide,
   vertexShader:`varying vec2 vP;
   void main(){vP=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 vP;uniform float amount;
    float sf(vec2 q){return exp(-dot(q,q));}
    void main(){
     vec2 p=abs(vP-vec2(0.,.39));
     vec2 tyre=p-vec2(7.65,13.2);
     float v=.24*sf(p/vec2(11.,24.))+.58*sf(max(p-vec2(5.8,16.2),vec2(0.))/vec2(3.36,5.1));
     v+=.13*sf(max(p-vec2(7.1,16.88),vec2(0.))/vec2(1.88,3.58));
     v+=.43*sf(tyre/vec2(2.1,2.01))+.56*sf(tyre/vec2(1.25,.72));
     gl_FragColor=vec4(.001,.0016,.002,amount*min(v,.988)*smoothstep(0.,4.,min(25.-p.x,43.-p.y)));
   }`})
 const pad=new T.Mesh(new T.PlaneGeometry(50,88),m)
 pad.rotation.x=-Math.PI/2;pad.position.set(0,-.025,-12.81);pad.renderOrder=-15;scene.add(pad)
 return (yes,y)=>{pad.visible=!!yes&&y>0;m.uniforms.amount.value=Math.min(1,Math.max(0,y*.23))}
}
