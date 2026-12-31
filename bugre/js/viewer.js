// Cena 3D: câmera, luz, chão e miniaturas das peças.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Car } from './car/index.js';
import { headlight, taillight, wheel } from './car/parts.js';

// [posição da câmera, ponto para onde olha]
export const VIEWS = {
  frente34: [[4.3, 1.75, 3.3], [0, .55, 0]], lado: [[1.5, .95, 5.5], [.03, .52, 0]], capota: [[-3.9, 2.2, 3.9], [-.1, .6, 0]],
  frente: [[3.9, 1.05, .95], [.9, .55, 0]], escape: [[-3.7, .8, 1.5], [-1.5, .5, 0]], tras34: [[-3.9, 1.35, 1.9], [-.9, .6, 0]],
  painel: [[-.42, 1.2, -.13], [.46, .67, -.17]], cima: [[-1.5, 3.3, 1.7], [-.15, .5, 0]], bagagem: [[2.6, 1.9, 6.2], [-.05, 1.0, 0]],
};
const still = matchMedia('(prefers-reduced-motion: reduce)');

export class Viewer {
  constructor(canvas) {
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = .95;
    const s = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose(); s.environmentIntensity = .5;
    this.sky = new THREE.Color('#8fb2dc'); s.background = this.sky;
    const sun = this.sun = new THREE.DirectionalLight('#fff3df', 1.9); sun.position.set(2.5, 6, 3.5); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; sun.shadow.radius = 5;
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 14 }); s.add(sun);
    // O chão some na cor da parede, sem horizonte
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color('#3f679c') } },
      vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 p;uniform vec3 c;void main(){float d=length(p*vec2(.8,1.35));gl_FragColor=vec4(c,.8*(1.-smoothstep(.9,3.4,d)));\n#include <colorspace_fragment>\n}' });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), mat); floor.position.y = -.002; floor.renderOrder = -2; s.add(floor);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(12, 12).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .42, color: '#0a1a33' })); shade.receiveShadow = true; shade.renderOrder = -1; s.add(shade);
    this.camera = new THREE.PerspectiveCamera(32, 1, .05, 60);
    const o = this.orbit = new OrbitControls(this.camera, canvas); o.enablePan = false; o.enableDamping = true; o.minDistance = .5; o.maxDistance = 11; o.maxPolarAngle = Math.PI / 2 - .02; o.autoRotateSpeed = 1.4;
    o.addEventListener('start', () => { this.move = null; }); o.addEventListener('change', () => { this.dirty = true; });
    canvas.addEventListener('keydown', e => this.key(e));
    this.car = new Car(); s.add(this.car);
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement); this.resize();
    this.go('frente34', true);
    r.setAnimationLoop(t => this.tick(t));
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement.parentElement; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.dirty = true;
    if (this.viewName && !this.touched) this.go(this.viewName, true);
  }
  go(name, now = false) {
    const [p, t] = VIEWS[name], to = new THREE.Vector3(...t), pos = new THREE.Vector3(...p);
    // Em telas estreitas a câmera recua para o carro caber inteiro
    const need = { painel: 1.15, lado: 1.62 }[name] ?? 1.4, k = Math.max(1, need / this.camera.aspect);
    pos.sub(to).multiplyScalar(name === 'painel' ? Math.min(k, 1.25) : k).add(to);
    this.viewName = name; this.touched = false; this.mood();
    if (now || still.matches) { this.camera.position.copy(pos); this.orbit.target.copy(to); this.orbit.update(); this.move = null; this.dirty = true; return; }
    this.move = { t0: performance.now(), a: this.camera.position.clone().sub(this.orbit.target), b: pos.sub(to), ta: this.orbit.target.clone(), tb: to };
  }
  key(e) {
    const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.orbit.target));
    const f = { ArrowLeft: () => s.theta -= .12, ArrowRight: () => s.theta += .12, ArrowUp: () => s.phi -= .08, ArrowDown: () => s.phi += .08, '+': () => s.radius *= .9, '=': () => s.radius *= .9, '-': () => s.radius *= 1.1 }[e.key];
    if (!f) return; e.preventDefault(); f(); this.move = null; this.touched = true;
    s.phi = Math.min(Math.PI / 2 - .02, Math.max(.1, s.phi)); s.radius = Math.min(11, Math.max(.5, s.radius));
    this.camera.position.setFromSpherical(s).add(this.orbit.target); this.orbit.update(); this.dirty = true;
  }
  spin(on) { this.orbit.autoRotate = on; this.dirty = true; }
  /** Clareia o título quando o fundo está escuro. */
  mood() { this.renderer.domElement.parentElement.classList.toggle('dark', this.car.lit || this.viewName === 'painel'); }
  lights(on) {
    this.car.setLights(on); this.sun.intensity = on ? .5 : 1.9; this.scene.environmentIntensity = on ? .2 : .5; this.sky.set(on ? '#3b5a86' : '#8fb2dc'); this.mood(); this.dirty = true;
  }
  apply(c) { this.car.apply(c); this.dirty = true; }

  tick(t) {
    if (this.move) {
      const m = this.move, k = Math.min(1, Math.max(0, (t - m.t0) / 900)), e = k * k * (3 - 2 * k);
      const A = new THREE.Spherical().setFromVector3(m.a), B = new THREE.Spherical().setFromVector3(m.b);
      let d = B.theta - A.theta; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
      const s = new THREE.Spherical(A.radius + (B.radius - A.radius) * e, A.phi + (B.phi - A.phi) * e, A.theta + d * e);
      this.orbit.target.lerpVectors(m.ta, m.tb, e); this.camera.position.setFromSpherical(s).add(this.orbit.target); this.dirty = true;
      if (k === 1) this.move = null;
    }
    if (this.orbit.update() || this.orbit.autoRotate) this.dirty = true;
    if (this.dirty) { this.dirty = false; this.renderer.render(this.scene, this.camera); }
  }

  /** Foto de uma peça isolada, para o botão da opção. */
  thumb(kind, v, c) {
    const M = this.car.M, g = kind === 'wheel' ? wheel(M, v, 'cidade') : kind === 'headlight' ? headlight(M, v) : taillight(M, v, false);
    const s = new THREE.Scene(); s.environment = this.scene.environment; s.environmentIntensity = .75; s.background = new THREE.Color('#ffffff'); s.add(g);
    const l = new THREE.DirectionalLight('#fff', 1.6); l.position.set(1, 2, 3); s.add(l);
    const R = { wheel: .33, headlight: .115, taillight: v === 'kombi' ? .15 : .08 }[kind], cam = new THREE.PerspectiveCamera(20, 4 / 3, .05, 10); cam.position.set(R * 2.2, R * .8, R * 6); cam.lookAt(0, 0, kind === 'wheel' ? -.06 : 0);
    const W = 240, H = 180, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.UnsignedByteType }), px = new Uint8Array(W * H * 4), r = this.renderer;
    rt.texture.colorSpace = THREE.SRGBColorSpace; r.setRenderTarget(rt); r.render(s, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(null); rt.dispose(); g.traverse(o => o.geometry?.dispose());
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H);
    for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    x.putImageData(im, 0, 0); this.dirty = true; return cv.toDataURL('image/png');
  }
}
