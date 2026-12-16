/*
 * The stones of the new engine (16/12/2026), the way jewellers' renderers draw them, written by us from what they publish:
 * one pass, the light followed inside each stone.
 *  - At the facet it enters: part of the light is reflected (Fresnel), the rest bends in (Snell).
 *  - Inside: the facet it meets next is found on the stone's own map (a cube image measured once from the centre of each
 *    cut: the facet's normal in RGB, its distance to the centre in A), first guessed on a sphere (geometryFactor) a little
 *    flattened (squashFactor), then corrected on the facet's plane. The light leaves where it can, else is reflected back
 *    (total internal reflection), up to rayBounces times.
 *  - Where it leaves, red, green and blue bend apart (dispersion: the fire); a tinted stone darkens with the length of the
 *    path (absorption); then gammaFactor and boostFactors, as the jewellers' settings name them.
 *  - A large stone alone, or stones joined into one mesh, are traced against their own triangles instead (BVH).
 * The lighting of the stones is their own (the Gem Environment), seen from the camera when the scene's environment is
 * fixed to the view (Fixed Env Direction), as for the metal.
 */
import { BVHShaderGLSL } from "three-mesh-bvh";

export const GEM_VERTEX = /* glsl */ `
  varying vec3 vStonePos;
  varying vec3 vCamStone;
  varying vec3 vToEnv0;
  varying vec3 vToEnv1;
  varying vec3 vToEnv2;
  void main() {
    mat4 m = modelMatrix;
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
    #endif
    vec4 world = m * vec4(position, 1.0);
    vStonePos = position;
    vCamStone = (inverse(m) * vec4(cameraPosition, 1.0)).xyz;
    mat3 toEnv = mat3(normalize(m[0].xyz), normalize(m[1].xyz), normalize(m[2].xyz));
    #ifdef FIX_ENV_DIRECTION
      toEnv = mat3(viewMatrix) * toEnv;
    #endif
    vToEnv0 = toEnv[0];
    vToEnv1 = toEnv[1];
    vToEnv2 = toEnv[2];
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const COMMON = /* glsl */ `
  precision highp float;
  precision highp isampler2D;
  precision highp usampler2D;
  #include <common>

  varying vec3 vStonePos;
  varying vec3 vCamStone;
  varying vec3 vToEnv0;
  varying vec3 vToEnv1;
  varying vec3 vToEnv2;

  uniform sampler2D gemEnv;
  uniform mat3 envRot;
  uniform mat3 tableUp;
  uniform float orientedLighting;
  uniform float envMapIntensity;
  uniform float refractiveIndex;
  uniform float dispersion;
  uniform float absorptionFactor;
  uniform float gammaFactor;
  uniform vec3 boostFactors;
  uniform vec3 gemColor;
  uniform float reflectivity;
  uniform float transmission;
  uniform float rayBounces;
  uniform float squashFactor;
  uniform float geometryFactor;
  uniform float stoneSize;
  uniform float epsilon;
  uniform float exposureK;

  // A direction of the stone's space, where the lighting is read: through the stone's turn to the world (or to the view
  // with a fixed environment), or with the stone's table up (Oriented Lighting), then the environment's own turn.
  vec3 toLighting(vec3 stoneDir) {
    vec3 placed = mat3(vToEnv0, vToEnv1, vToEnv2) * stoneDir;
    vec3 own = tableUp * stoneDir;
    return envRot * normalize(mix(placed, own, orientedLighting));
  }

  // The stones' lighting is read facing the eye: what lies behind the camera lights the stone from the front (measured
  // against their pictures, 16/12/2026: of the 96 turns and mirrors of the axes, this one alone gives their blue and
  // grey on the emerald cut of ZR0982).
  vec3 env(vec3 stoneDir) {
    return textureLod(gemEnv, equirectUv(-toLighting(stoneDir)), 0.0).rgb * envMapIntensity;
  }

  // How much a polished surface reflects at this angle (the split-sum approximation of a mirror, roughness 0): the rest
  // goes through.
  float reflectance(float cosTheta, float f0) {
    float a004 = min(1.0, exp2(-9.28 * clamp(cosTheta, 0.0, 1.0))) + 0.0425;
    vec2 fab = vec2(-1.04, 1.04) * a004 + vec2(1.04, -0.04);
    return clamp(f0 * fab.x + fab.y, 0.0, 1.0);
  }

  float f0;

  // The light that leaves through a facet (normal nIn facing the ray), red, green and blue bent apart.
  vec3 leaving(vec3 t, vec3 nIn, vec3 out_) {
    vec3 g = env(out_);
    if (dispersion <= 0.0) return g;
    vec3 r = refract(t, nIn, refractiveIndex * (1.0 - dispersion));
    vec3 b = refract(t, nIn, refractiveIndex * (1.0 + dispersion));
    return vec3(length(r) > 0.0 ? env(r).r : g.r, g.g, length(b) > 0.0 ? env(b).b : g.b);
  }

  float pathLength;
`;

/**
 * The cut's map: the facet met in each direction from the centre (normal in RGB, distance in A). The ray is first set on
 * a sphere around the stone (geometryFactor 0.5: the sphere itself; squashFactor flattens it), as their renderer does;
 * GEM_EXACT then moves it onto the facet's plane (the distance kept in A), sharper on long cuts (emerald, baguette).
 */
const FAST = /* glsl */ `
  uniform samplerCube gemCube;
  uniform vec3 gemCenter;
  uniform float gemRadius;

  vec3 hitOf(vec3 o, vec3 t, out vec3 n, out float s) {
    vec3 oc = o - gemCenter;
    vec3 tt = t;
    tt.y /= max(squashFactor, 0.05);
    float A = dot(tt, tt);
    float B = 2.0 * dot(oc, tt);
    float C = dot(oc, oc) - gemRadius * gemRadius;
    float disc = sqrt(max(B * B - 4.0 * A * C, 0.0));
    float t1 = (-B + disc) * geometryFactor / A;
    float t2 = (-B - disc) * geometryFactor / A;
    s = max(t1, t2);
    tt.y *= max(squashFactor, 0.05);
    vec3 p = o + tt * s;
    vec4 f = texture(gemCube, normalize(p - gemCenter));
    n = normalize(f.xyz);
    #ifdef GEM_EXACT
      for (int k = 0; k < 3; k++) {
        vec3 P = gemCenter + normalize(p - gemCenter) * f.w * gemRadius;
        float dn = dot(t, n);
        if (dn > 1e-4) s = max(dot(P - o, n) / dn, 0.0);
        p = o + t * s;
        f = texture(gemCube, normalize(p - gemCenter));
        n = normalize(f.xyz);
      }
    #endif
    return p;
  }
`;

/** The stone's own triangles (a BVH), for a large stone alone or stones joined into one mesh. */
const TRACE = /* glsl */ `
  #define TRI_INTERSECT_EPSILON 1e-6
  ${BVHShaderGLSL.common_functions}
  ${BVHShaderGLSL.bvh_struct_definitions}
  ${BVHShaderGLSL.bvh_ray_functions}
  uniform BVH bvh;

  vec3 hitOf(vec3 o, vec3 t, out vec3 n, out float s) {
    uvec4 faceIndices = uvec4(0u);
    vec3 faceNormal = vec3(0.0, 0.0, 1.0);
    vec3 barycoord = vec3(0.0);
    float side = 1.0;
    float dist = 0.0;
    vec3 ro = o + t * max(epsilon, 3e-6);
    bool hit = bvhIntersectFirstHit(bvh, ro, t, faceIndices, faceNormal, barycoord, side, dist);
    if (!hit) {
      n = -t;
      s = 0.0;
      return o;
    }
    n = faceNormal * side;
    if (dot(n, t) < 0.0) n = -n;
    s = dist;
    return ro + t * dist;
  }
`;

const MAIN = /* glsl */ `
  // The light inside, facet after facet: at each, the part that can leave leaves (bent, split into colours), the part
  // reflected goes on; trapped (total internal reflection), all of it goes on. Darker with the length of the path in a
  // tinted stone.
  vec3 inside(vec3 o, vec3 t) {
    vec3 colour = vec3(0.0);
    vec3 att = vec3(1.0);
    vec3 tint = vec3(1.0) - gemColor;
    pathLength = 0.0;
    for (float i = 0.0; i < 16.0; i++) {
      if (i >= rayBounces) break;
      vec3 n;
      float s;
      vec3 p = hitOf(o, t, n, s);
      pathLength += s / stoneSize;
      att *= exp(-s / stoneSize * absorptionFactor * tint);
      vec3 nIn = -n;
      vec3 out_ = refract(t, nIn, refractiveIndex);
      if (dot(out_, out_) == 0.0) {
        t = reflect(t, nIn);
        if (i + 1.0 >= rayBounces) colour += env(t) * att * boostFactors * (1.0 - reflectance(dot(-t, nIn), f0));
      } else {
        float F = reflectance(dot(n, out_), f0);
        colour += leaving(t, nIn, out_) * att * boostFactors * (1.0 - F);
        t = reflect(t, nIn);
        att *= F * boostFactors;
      }
      o = p + t * epsilon;
    }
    return colour;
  }

  void main() {
    vec3 d = normalize(vStonePos - vCamStone);
    // The facet, flat, from the triangle itself: crisp edges whatever the normals of the file.
    vec3 n = normalize(cross(dFdx(vStonePos), dFdy(vStonePos)));
    if (dot(n, d) > 0.0) n = -n;
    f0 = pow((refractiveIndex - 1.0) / (refractiveIndex + 1.0), 2.0);
    float F = reflectance(dot(-d, n), f0);
    vec3 surface = env(reflect(d, n)) * F * reflectivity * 2.0;
    vec3 light = inside(vStonePos, refract(d, n, 1.0 / refractiveIndex)) * (1.0 - F);
    light = pow(max(light, vec3(0.0)), vec3(gammaFactor));
    vec3 colour = surface + light * (1.0 - transmission * 0.5);
    gl_FragColor = vec4(max(colour, vec3(0.0)) * exposureK, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function gemFragment(mode: "fast" | "trace"): string {
  return COMMON + (mode === "fast" ? FAST : TRACE) + MAIN;
}

/** The cube image of a cut, seen from its centre: the facet's normal (outward) and its distance in radii. */
export const CUBE_VERTEX = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const CUBE_FRAGMENT = /* glsl */ `
  uniform vec3 center;
  uniform float radius;
  varying vec3 vPos;
  void main() {
    vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
    if (dot(n, vPos - center) < 0.0) n = -n;
    gl_FragColor = vec4(n, length(vPos - center) / radius);
  }
`;
