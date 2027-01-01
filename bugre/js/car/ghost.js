// Carroceria transparente: troca os materiais por cópias que ficam quase invisíveis de frente e marcam o contorno.
import * as THREE from 'three';

/** A casca é desenhada em dois passos, primeiro só a profundidade, para aparecer apenas a camada mais próxima e não um emaranhado de chapas. */
export class Ghost {
  constructor() { this.k = { value: 0 }; this.twins = new Map(); this.worn = []; this.depth = new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }); }
  twin(m) {
    let t = this.twins.get(m); if (t) return t;
    t = m.clone(); t.transparent = true; if (m.userData.plain) t.bumpMap = null; t.depthWrite = false; t.forceSinglePass = true;
    t.onBeforeCompile = s => { s.uniforms.ghost = this.k; s.fragmentShader = 'uniform float ghost;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `{ float edge = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.2); diffuseColor.a *= mix(1., .065 + .55 * edge, ghost); }\n#include <opaque_fragment>`); };
    t.customProgramCacheKey = () => 'ghost'; this.twins.set(m, t); return t;
  }
  /** Veste os grupos, ou só as peças deles feitas de certos materiais; quem já era transparente fica como está. */
  wear(groups, only) {
    for (const g of groups) { const list = []; g?.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && !o.material.transparent && (!only || only.includes(o.material))) list.push(o); });
      for (const o of list) { const p = o.isInstancedMesh ? null : new THREE.Mesh(o.geometry, this.depth); this.worn.push({ o, m: o.material, cast: o.castShadow, p }); o.material = this.twin(o.material); o.castShadow = false; o.renderOrder = 2; if (p) { p.renderOrder = 1; p.name = 'Profundidade'; o.add(p); } } }
    this.sync();
  }
  /** Devolve os materiais de verdade. */
  strip() { for (const { o, m, cast, p } of this.worn) { o.material = m; o.castShadow = cast; o.renderOrder = 0; p?.removeFromParent(); } this.worn = []; }
  /** Cor, brilho e reflexo acompanham o material de verdade. */
  sync() { for (const [m, t] of this.twins) { t.color.copy(m.color); for (const k of ['roughness', 'metalness', 'clearcoat', 'envMap', 'envMapIntensity', 'map']) if (k in m) t[k] = m[k]; } }
}
