import * as THREE from "three";
const lightsChunk = THREE.ShaderChunk.lights_fragment_begin, spotStart = lightsChunk.indexOf("#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {"), spotEnd = lightsChunk.indexOf("#pragma unroll_loop_end", spotStart) + "#pragma unroll_loop_end".length;
if (spotStart < 0) throw new Error("three.js spot light loop not found");
const spotUnrolled = lightsChunk.slice(spotStart, spotEnd);
const pointStart = lightsChunk.indexOf("#pragma unroll_loop_start\n\tfor ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {"),pointEnd = lightsChunk.indexOf("#pragma unroll_loop_end", pointStart) + "#pragma unroll_loop_end".length;
if (pointStart < 0 || pointEnd > spotStart) throw new Error("three.js point light loop not found");
THREE.ShaderChunk.lights_fragment_begin = `${lightsChunk.slice(0, pointStart)}
#if NUM_POINT_LIGHT_SHADOWS > 0
${lightsChunk.slice(pointStart, pointEnd)}
#else
int plainPointEnd = NUM_POINT_LIGHTS + min( 0, int( gl_FragCoord.x ) );
for ( int j = 0; j < plainPointEnd; j ++ ) {
pointLight = pointLights[ j ];
getPointLightInfo( pointLight, geometryPosition, directLight );
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#endif
${lightsChunk.slice(pointEnd, spotStart)}
#if NUM_SPOT_LIGHT_MAPS > 0
${spotUnrolled}
#else
${spotUnrolled.replace("i < NUM_SPOT_LIGHTS;", "i < NUM_SPOT_LIGHT_SHADOWS;")}
int plainSpotEnd = NUM_SPOT_LIGHTS + min( 0, int( gl_FragCoord.x ) );
for ( int j = NUM_SPOT_LIGHT_SHADOWS; j < plainSpotEnd; j ++ ) {
spotLight = spotLights[ j ];
getSpotLightInfo( spotLight, geometryPosition, directLight );
RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
}
#endif
${lightsChunk.slice(spotEnd)}`;
const materials = new Map<string, THREE.MeshStandardMaterial>();
export function surfaceMaterial(color: number, roughness = 0.76, metalness = 0): THREE.MeshStandardMaterial {
  const key = `${color}:${roughness}:${metalness}`;
  let material = materials.get(key);
  if (!material) { material = new THREE.MeshStandardMaterial({ color, roughness, metalness }); materials.set(key, material); }
  return material;
}
