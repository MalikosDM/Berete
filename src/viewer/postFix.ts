/*
 * The old engine on the three.js of the new one (16/12/2026): the new engine (threepipe) needs its own build of three.js
 * (three-modded 0.177), which still declares sRGBToLinear for every shader; the effects of the old engine (postprocessing)
 * declare it again in their shader, and the browser refuses the shader (the old 3D stayed black). Their own copy is taken
 * out as the shader is written: three's is the same conversion. Imported once by the old stage (./Stage.tsx).
 */
import { EffectMaterial } from "postprocessing";

type Patched = { setShaderParts(parts: Map<string, string>): unknown; __bereteSrgb?: boolean };
const proto = EffectMaterial.prototype as unknown as Patched;
if (!proto.__bereteSrgb) {
  const original = proto.setShaderParts;
  proto.setShaderParts = function (this: EffectMaterial, parts: Map<string, string>) {
    const out = original.call(this, parts);
    this.fragmentShader = this.fragmentShader.replace(/vec4 sRGBToLinear\(const in vec4 value\)\{[^}]*\}/, "");
    return out;
  };
  proto.__bereteSrgb = true;
}
