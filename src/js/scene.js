import * as THREE from 'three';
import {models} from './car.js';

export {THREE};
import {studio as envScene} from '../bl/studio.js'
export {envScene}
// less work for each pixel, for the same picture: no light that is off, no shadow on a side that faces away from the light,
// and where a pixel is wider than the soft edge of a shadow, 4 looks at the shadow map instead of 16
const chunk=THREE.ShaderChunk,patch=(name,from,to)=>{if(!chunk[name].includes(from))console.warn('three.js has changed: '+name);chunk[name]=chunk[name].replaceAll(from,to)};
patch('lights_fragment_begin','RE_Direct( directLight,','if ( directLight.color != vec3( 0.0 ) ) RE_Direct( directLight,');
patch('lights_fragment_begin','directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap','directLight.color *= ( receiveShadow && max( dot( geometryNormal, directLight.direction ), dot( geometryClearcoatNormal, directLight.direction ) ) > 0.0 ) ? getShadow( directionalShadowMap');
patch('shadowmap_pars_fragment','bool inFrustum = shadowCoord.x','vec2 wide = fwidth( shadowCoord.xy ) * .25;\n\t\tbool inFrustum = shadowCoord.x');
patch('shadowmap_pars_fragment','vec2 f = fract( uv * shadowMapSize + 0.5 );',`if ( max( wide.x, wide.y ) > .4 * texelSize.x ) return mix( 1.0, .25 * ( texture2DCompare( shadowMap, uv - wide, shadowCoord.z ) + texture2DCompare( shadowMap, uv + wide, shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( wide.x, - wide.y ), shadowCoord.z ) + texture2DCompare( shadowMap, uv + vec2( - wide.x, wide.y ), shadowCoord.z ) ), shadowIntensity );
\t\t\tvec2 f = fract( uv * shadowMapSize + 0.5 );`);
export function setup(renderer){
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.017;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();scene.environmentIntensity=1.09;
  // made again when the graphics chip has forgotten everything, as phones do with a page in the background
  const sky=()=>{
    const pmrem=new THREE.PMREMGenerator(renderer),studio=envScene()
    scene.environment=pmrem.fromScene(studio,.0025).texture
    studio.traverse(m=>{if(m.isMesh){m.material.uniforms?.env?.value.dispose();m.geometry.dispose();m.material.dispose()}})
    pmrem.dispose()
  };sky();renderer.domElement.addEventListener('webglcontextrestored',sky);
  scene.background=new THREE.Color(0x17181a);
  const k=new THREE.DirectionalLight(0xfff8f0,1.96);k.position.set(-3.5,12,4.5);k.target.position.set(0,-2,0);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:70});k.shadow.radius=5;k.shadow.bias=-.00021;k.shadow.normalBias=.014;scene.add(k,k.target);
  // turn the daylight around the place that is shown
  scene.userData.aim=({at,turn,reach=9})=>{Object.assign(k.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,far:reach*2+26});k.shadow.camera.updateProjectionMatrix();const a=turn*Math.PI/180;k.target.position.set(...at);k.position.set(-7.2,14.2,5.1).normalize().multiplyScalar(reach+12).applyAxisAngle(new THREE.Vector3(0,1,0),a).add(k.target.position);scene.environmentRotation.set(0,a,0);k.target.updateMatrixWorld()};
  return scene;
}
export async function get(k){return k}
export async function build(k){return models[k]}
export function aoSpec(m){if(m.userData.ao)return;m.userData.ao=1;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
#ifdef USE_COLOR
 float occ=vColor.r;reflectedLight.indirectSpecular*=smoothstep(0.,.75,occ);
#endif`)}}
