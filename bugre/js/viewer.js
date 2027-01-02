// Cena 3D: câmera, luz, chão e miniaturas das peças.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Car } from './car/index.js';
import { Wind } from './wind.js';
import { FLOOR_SIZE, floorTexture } from './car/textures.js';
import { headlight, taillight, wheel } from './car/parts.js';
import { smooth } from './car/geom.js';

// [posição da câmera, ponto para onde olha]
export const VIEWS = {
  frente34: [[4.3, 1.75, 3.3], [0, .55, 0]], lado: [[1.5, .95, 5.5], [.03, .52, 0]], capota: [[-3.9, 2.2, 3.9], [-.1, .6, 0]],
  frente: [[3.9, 1.05, .95], [.9, .55, 0]], escape: [[-3.7, .8, 1.5], [-1.5, .5, 0]], tras34: [[-3.9, 1.35, 1.9], [-.9, .6, 0]],
  som: [[-.30, 1.20, 0], [.50, .58, .02]], falante: [[-.30, 1.0, -.22], [.55, .50, .48]], caixa: [[.12, 1.36, 0], [-.85, .64, 0]], antena: [[4.2, 1.9, -2.4], [0, .95, 0]], painel: [[-.42, 1.2, -.13], [.46, .67, -.17]], cima: [[-1.5, 3.3, 1.7], [-.15, .5, 0]], bagagem: [[2.6, 1.9, 6.2], [-.05, 1.0, 0]], vento: [[2.6, 1.5, 6.2], [-.5, .45, 0]], mecanica: [[2.9,2.35,3.6],[-.05,.38,0]], motor: [[-3.25, 2.55, .85], [-1.40, .98, 0]], tanque: [[.75, 2.25, 2.35], [1.40, .84, 0]],
};
/** Abertura da lente: mais longa por fora, como numa foto tirada de longe, para a frente não parecer mais larga; aberta dentro da cabine. */
/** Peças que refletem rua e horizonte em vez do estúdio. */
const SHINY = ['chrome', 'rimPolish', 'rimCast', 'brass', 'engAlu', 'engPaint', 'engCap', 'engIron', 'engRed'];
const CABIN = ['painel', 'som', 'falante', 'caixa']; // vistas de dentro da cabine
const LENS = 22, INSIDE = 32, BACK = Math.tan(INSIDE * Math.PI / 360) / Math.tan(LENS * Math.PI / 360);
const still = matchMedia('(prefers-reduced-motion: reduce)');

// O brilho vem só do estúdio refletido; a luz difusa vem quase toda das luzes com sombra, que por isso escurecem os vãos.
{
  const C = THREE.ShaderChunk, k = 'lights_physical_pars_fragment', put = (a, b) => { if (!C[k].includes(a)) console.warn('three mudou:', a); C[k] = C[k].replaceAll(a, b); };
  put('reflectedLight.directSpecular += irradiance *', 'reflectedLight.directSpecular += 0. * irradiance *'); put('clearcoatSpecularDirect += ccIrradiance *', 'clearcoatSpecularDirect += 0. * ccIrradiance *');
  put('reflectedLight.indirectDiffuse += irradiance *', 'reflectedLight.indirectDiffuse += .3 * irradiance *'); put('reflectedLight.indirectDiffuse += diffuse *', 'reflectedLight.indirectDiffuse += .3 * diffuse *');
}
/** Estúdio fotográfico: paredes claras e caixas de luz, que aparecem refletidas na pintura, no vidro e no cromado. */
function studio() {
  const s = new THREE.Scene(), add = (w, h, k, p, look = [0, 0, 0], tint = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(...look); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying float h;void main(){vec3 g=vec3(.36,.38,.41),w=vec3(.30,.36,.44),t=vec3(.10,.12,.15);gl_FragColor=vec4(h<0.?mix(w,g,smoothstep(0.,-.12,h)):mix(w,t,smoothstep(0.,.55,h)),1.);}' })));
  add(9, 3.2, 7, [0, 7, 0]); add(8, 1.1, 5, [1, 3.4, 8], [0, 1, 0], '#fff4e4'); add(8, .8, 3, [-1, 3, -8.5], [0, 1, 0], '#e4efff'); add(1.2, 4, 4, [9, 3, 3]); add(1.2, 4, 3, [-9, 3, -2]);
  return s;
}
/** O que o cromado vê em volta do carro: céu claro, a linha escura do horizonte, o piso escolhido e a sombra embaixo do carro. */
function street(ground) {
  const s = studio(), m = s.children[0].material; m.uniforms = { g: { value: new THREE.Color(ground) } };
  m.vertexShader = 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  m.fragmentShader = `varying vec3 d;uniform vec3 g;void main(){vec3 n=normalize(d);float h=n.y,a=atan(n.z,n.x),top=.055+.03*sin(a*3.)+.02*sin(a*7.+1.);
    vec3 sky=mix(vec3(1.25,1.28,1.3),vec3(.20,.31,.48),smoothstep(.05,.75,h)),far=vec3(.045,.05,.055),o;
    if(h>0.)o=mix(far,sky,smoothstep(top-.02,top+.02,h));else {vec3 q=mix(vec3(dot(g,vec3(.33))),g,.55);o=mix(far,q*mix(1.25,.2,smoothstep(.12,.8,-h))*(1.+.16*sin(a*5.+h*9.)),smoothstep(0.,.05,-h));}
    gl_FragColor=vec4(o,1.);}`;
  return s;
}
const GROUND = { estudio: '#c3c9cf', asfalto: '#5d6063', concreto: '#b3b1ab', pedra: '#6f6a63', terra: '#9a7a62', areia: '#dcc59a', grama: '#66774a' };
const radical = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
const SAMPLES = 64, IDLE = globalThis.matchMedia?.('(pointer: coarse)').matches ? 32 : SAMPLES; // no celular a tela parada refina menos, para poupar bateria

export class Viewer {
  constructor(canvas) {
    this.swings = {};
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.autoUpdate = false;
    const s = this.scene = new THREE.Scene();
    this.sky = new THREE.Color(); s.background = this.sky;
    const lamp = color => { const l = new THREE.DirectionalLight(color, 1); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0013; l.shadow.radius = 3; Object.assign(l.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 14 }); s.add(l); return l; };
    this.sun = lamp('#fff1de'); this.dome = lamp('#eaf1fb');
    // Fundo infinito: o chão clareia sob a luz e some na cor da parede, sem horizonte
    const mat = this.floor = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color() }, w: { value: new THREE.Vector4() }, t: { value: null }, m: { value: 0 } },
      vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      // m: lado do piso em metros; zero é o chão do estúdio
      fragmentShader: // w: força do farol, do milha, da lanterna e da ré, que clareiam o chão à noite
        `varying vec2 p;uniform vec3 c;uniform vec4 w;uniform sampler2D t;uniform float m;
        float cone(float x,float z,float a,float far){return smoothstep(-.1,2.4,x)*exp(-x*x/(far*far))*exp(-z*z/pow(.16+x*a,2.));}
        void main(){float d=length(p*vec2(.75,1.1)),f=p.x-1.98,b=-1.95-p.x;
        float h=w.x*(cone(f,p.y-.56,.3,3.2)+cone(f,p.y+.56,.3,3.2))+w.y*(cone(f,p.y-.31,.62,1.5)+cone(f,p.y+.31,.62,1.5)),v=cone(b,p.y-.5,.6,.9)+cone(b,p.y+.5,.6,.9);
        vec3 l=vec3(1.,.95,.84)*h+vec3(1.,.07,.05)*w.z*v+vec3(1.)*w.w*v;
        float a=.9*(1.-smoothstep(.6,4.6,d)),k=clamp(1.6*max(l.r,l.g),0.,.9);vec3 o=c+l;
        if(m>0.){vec3 q=texture2D(t,p/m).rgb;q=mix(q,q*q.g/.28,.25);o=q*(c*1.35+l*2.);a=1.-smoothstep(2.2,6.6,length(p));k=0.;}
        gl_FragColor=vec4(o,max(a,k));}` });
    const plane = new THREE.PlaneGeometry(16, 16).rotateX(-Math.PI / 2), floor = new THREE.Mesh(plane, mat); floor.position.y = -.002; floor.renderOrder = -2; s.add(floor);
    const shade = new THREE.Mesh(plane, new THREE.ShadowMaterial({ opacity: .8, color: '#0b1017' })); shade.receiveShadow = true; shade.renderOrder = -1; s.add(shade);
    // A imagem parada vai somando quadros com a luz e a câmera um pouco deslocadas: sombra macia, vãos escuros e bordas lisas
    const rt = o => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o }); this.frame = rt({ samples: 4 }); this.sums = [0, 1].map(() => ({ rt: rt({ depthBuffer: false }), count: 0 })); this.phase = 0; // uma soma para o pisca aceso e outra para o apagado
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', quad = (tex, body, o) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: tex }, k: { value: 1 } }, vertexShader: vs, fragmentShader: `varying vec2 v;uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(${body},1.);\n${o.show ? '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n' : ''}}`, depthTest: false, depthWrite: false, blending: o.show ? THREE.NoBlending : THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }));
    this.adder = quad(this.frame.texture, 'min(texture2D(t,v).rgb,vec3(24.))', {}); this.shower = quad(this.sums[0].rt.texture, 'texture2D(t,v).rgb*k', { show: true });
    this.camera = new THREE.PerspectiveCamera(LENS, 1, .05, 60);
    const o = this.orbit = new OrbitControls(this.camera, canvas); o.enablePan = false; o.enableDamping = true; o.minDistance = .5; o.maxDistance = 18; o.maxPolarAngle = Math.PI / 2 - .02; o.autoRotateSpeed = 1.4;
    o.addEventListener('start', () => { this.move = null; }); o.addEventListener('change', () => { this.dirty = true; });
    canvas.addEventListener('keydown', e => this.key(e));
    this.car = new Car({ joined: true }); s.add(this.car); this.wind = new Wind(this.car); this.ground = [floor, shade]; this.lights({});
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement); this.resize();
    this.go('frente34', true);
  }
  /** Prepara os materiais um a um, esperando a placa de vídeo entre eles: a página não trava e mostra quanto falta. */
  async start(progress) {
    const r = this.renderer, gl = r.getContext(), list = new Map(), pause = ms => new Promise(f => setTimeout(f, ms)), t0 = performance.now();
    this.scene.traverse(o => { if (o.isLight) o.layers.enable(1); else if (o.isMesh) for (const m of [o.material].flat()) { const k = [m.type, !!m.map, !!m.bumpMap, !!m.transparent, m.clearcoat > 0, m.side, !!o.isInstancedMesh, m.isShaderMaterial && m.uuid].join(); if (!list.has(k)) list.set(k, o); } });
    const parts = [...new Set(list.values())];
    const drawn = async () => { const s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); while (gl.getSyncParameter(s, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) await pause(8); gl.deleteSync(s); };
    { // Reflexos do estúdio: o programa que borra a imagem é o mais demorado, então é compilado antes, em segundo plano
      const pm = new THREE.PMREMGenerator(r), ahead = new THREE.Scene(); let blur;
      if (pm._setSize && pm._allocateTargets) { pm._setSize(256); const t = pm._allocateTargets(); blur = pm._blurMaterial.clone(); ahead.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), blur), new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false }))); r.setRenderTarget(t); const ready = r.compileAsync(ahead, this.camera); r.setRenderTarget(null); await Promise.race([ready, pause(30000)]); t.dispose(); }
      this.scene.environment = pm.fromScene(studio(), .008).texture; this.pm = pm; this.reflect(); blur?.dispose(); await drawn(); this.changed = true;
    }
    this.camera.layers.set(1); r.setRenderTarget(this.frame); r.shadowMap.needsUpdate = true;
    try {
      await Promise.race([r.compileAsync(this.scene, this.camera), pause(20000)]);
      for (const [i, o] of parts.entries()) {
        if (performance.now() - t0 > 60000) break; // depois disso, abre do jeito que estiver
        progress?.(i / parts.length); const cull = o.frustumCulled; o.frustumCulled = false; o.layers.enable(1); r.setRenderTarget(this.frame); r.render(this.scene, this.camera); o.layers.disable(1); o.frustumCulled = cull; await drawn();
      }
    } finally { this.camera.layers.set(0); r.setRenderTarget(null); this.changed = this.dirty = true; }
    this.tick(performance.now()); await drawn(); r.setAnimationLoop(t => this.tick(t));
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement.parentElement; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.buffers(); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.dirty = true;
    if (this.viewName && !this.touched) this.go(this.viewName, true);
  }
  zoom(fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
  go(name, now = false) {
    const [p, t] = VIEWS[name], to = new THREE.Vector3(...t), pos = new THREE.Vector3(...p); if (name === 'vento' && this.camera.aspect < 1.2) for (const v of [to, pos]) v.y -= .8; // no celular o painel do túnel cobre a parte de baixo
    // Em telas estreitas a câmera recua para o carro caber inteiro
    const need = { painel: 1.15, lado: 1.62, vento: 1.6 }[name] ?? 1.4, k = Math.max(1, need / this.camera.aspect);
    pos.sub(to).multiplyScalar(CABIN.includes(name) ? Math.min(k, 1.25) : k * BACK).add(to); const fov = CABIN.includes(name) ? INSIDE : LENS;
    this.viewName = name; this.touched = false; this.mood();
    if (now || still.matches) { this.zoom(fov); this.camera.position.copy(pos); this.orbit.target.copy(to); this.orbit.update(); this.move = null; this.dirty = true; return; }
    this.move = { t0: performance.now(), fa: this.camera.fov, fb: fov, a: this.camera.position.clone().sub(this.orbit.target), b: pos.sub(to), ta: this.orbit.target.clone(), tb: to };
  }
  key(e) {
    const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.orbit.target));
    const f = { ArrowLeft: () => s.theta -= .12, ArrowRight: () => s.theta += .12, ArrowUp: () => s.phi -= .08, ArrowDown: () => s.phi += .08, '+': () => s.radius *= .9, '=': () => s.radius *= .9, '-': () => s.radius *= 1.1 }[e.key];
    if (!f) return; e.preventDefault(); f(); this.move = null; this.touched = true;
    s.phi = Math.min(Math.PI / 2 - .02, Math.max(.1, s.phi)); s.radius = Math.min(18, Math.max(.5, s.radius));
    this.camera.position.setFromSpherical(s).add(this.orbit.target); this.orbit.update(); this.dirty = true;
  }
  spin(on) { this.orbit.autoRotate = on; this.dirty = true; }
  /** Clareia o título quando o fundo está escuro. */
  /** Posição atual da câmera, para guardar no link. */
  pose() { const c = this.camera; return [...c.position.toArray(), ...this.orbit.target.toArray(), c.aspect, c.fov === INSIDE ? 1 : 0]; }
  /** Abre na posição guardada. Em tela mais estreita que a de quem criou o link, recua para caber o mesmo pedaço do carro. */
  place([x, y, z, a, b, c, aspect, inside]) {
    const to = new THREE.Vector3(a, b, c), k = Math.max(1, Math.min(aspect, inside ? 1.15 : 1.6) / this.camera.aspect - .01), pos = new THREE.Vector3(x, y, z).sub(to).multiplyScalar(inside ? Math.min(k, 1.25) : k).add(to);
    this.viewName = inside ? 'painel' : 'link'; this.touched = true; this.move = null; this.mood(); this.zoom(inside ? INSIDE : LENS); this.camera.position.copy(pos); this.orbit.target.copy(to); this.orbit.update(); this.dirty = true;
  }
  mood() { this.renderer.domElement.parentElement.classList.toggle('dark', this.car.power.noite || CABIN.includes(this.viewName)); }
  /** Recebe os circuitos ligados; 'noite' escurece o estúdio. */
  lights(power) {
    const key = JSON.stringify(power); if (key === this.powerKey) return; this.powerKey = key; const on = !!power.noite, k = on ? 1 : .12;
    this.phase = 0; this.beat = performance.now(); this.car.setLights(power, true); this.floor.uniforms.w.value.set(power.farol ? .3 * k : 0, power.milha ? .3 * k : 0, power.freio ? .28 * k : power.tras ? .1 * k : 0, power.re ? .2 * k : 0);
    this.sun.intensity = on ? .35 : 1.5; this.dome.intensity = on ? .35 : 1.9; this.scene.environmentIntensity = on ? .22 : 1; this.glow();
    this.sky.set(on ? '#26364d' : '#a9bdd3'); this.floor.uniforms.c.value.set(on ? '#3a4a61' : '#dfe5ea'); this.mood(); this.dirty = true;
  }
  /** Refaz o que o cromado reflete; o piso escolhido aparece nele. */
  reflect() {
    if (!this.pm) return; const old = this.shine, M = this.car.M, s = street(GROUND[this.floorKind] ?? GROUND.estudio);
    this.shine = this.pm.fromScene(s, 0); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    for (const m of SHINY.map(k => M[k])) m.envMap = this.shine.texture; old?.dispose(); this.glow();
  }
  glow() { const M = this.car.M; queueMicrotask(() => this.car.ghost.sync()); for (const m of SHINY.map(k => M[k])) m.envMapIntensity = this.scene.environmentIntensity * (m === M.engPaint || m === M.engCap ? 1.25 : 1); }
  apply(c) {
    if (this.floorKind !== c.floor) { this.floorKind = c.floor; const u = this.floor.uniforms, size = FLOOR_SIZE[c.floor]; u.t.value?.dispose(); u.t.value = size ? floorTexture(c.floor) : null; u.m.value = u.t.value ? size : 0; this.reflect(); }
    this.car.apply(c); this.wind.update(c); this.changed = this.dirty = true; }

  get count() { return this.sums[this.phase].count; }
  set count(n) { if (n) this.sums[this.phase].count = n; else for (const s of this.sums) s.count = 0; }
  buffers() { const v = this.renderer.getDrawingBufferSize(new THREE.Vector2()); this.frame.setSize(v.x, v.y); for (const s of this.sums) s.rt.setSize(v.x, v.y); this.count = 0; }
  /** Soma mais um quadro à imagem. O primeiro usa a luz no centro e serve também para quando o carro está girando. */
  sample() {
    const r = this.renderer, i = this.count++, a = radical(i, 2), b = radical(i, 3), { width: w, height: h } = this.frame;
    const q = Math.sqrt(a) * .95, f = b * Math.PI * 2, m = Math.sqrt(radical(i, 5)) * .97, n = radical(i, 7) * Math.PI * 2, e = i ? 1 : 0;
    this.sun.position.set(2.6 + e * q * Math.cos(f) * 1.5, 6, 3.6 + e * q * Math.sin(f) * 1.5);
    this.dome.position.set(8 * e * m * Math.cos(n), 8 * Math.sqrt(1 - e * m * m) + .4, 8 * e * m * Math.sin(n));
    if (i || this.lampAt !== 0 || this.changed) r.shadowMap.needsUpdate = true; this.lampAt = i; this.changed = false;
    this.camera.setViewOffset(w, h, e * (a - .5), e * (b - .5), w, h);
    r.setRenderTarget(this.frame); r.render(this.scene, this.camera);
    r.setRenderTarget(this.sums[this.phase].rt); r.autoClear = !i; if (!i) r.clear(); this.adder.render(r); r.autoClear = true; r.setRenderTarget(null);
    this.camera.clearViewOffset();
  }
  present() { this.shower.material.uniforms.t.value = this.sums[this.phase].rt.texture; this.shower.material.uniforms.k.value = 1 / this.count; this.shower.render(this.renderer); if (this.wind.shown) this.wind.render(this.renderer, this.scene, this.camera, this.ground, !!this.car.power.noite); }
  /** Abre ou fecha aos poucos a tampa do motor ('lid') ou a do tanque ('bonnet'). Anda mesmo com as animações do sistema reduzidas: é um movimento curto que a pessoa pediu. */
  lid(on, c, id = 'lid') {
    if (on && this.car.reveal(id, c)) this.car.setLights(this.car.power, !this.phase);
    const a = this.car[id], b = on ? 1 : 0; this.swings[id] = { t0: performance.now(), a, b, ms: (on ? 1900 : 1500) * Math.max(.35, Math.abs(a - b)), c }; if (on) this.go(id === 'lid' ? 'motor' : 'tanque'); this.dirty = true;
  }
  /** Deixa a carroceria transparente aos poucos, ou de volta ao normal. Os programas da placa de vídeo ficam prontos antes, para não travar no meio. */
  async bare(on, c) {
    const turn = this.turn = (this.turn ?? 0) + 1, r = this.renderer;
    if (on) {
      if (this.car.strip(c)) this.car.setLights(this.car.power, !this.phase); this.go('mecanica');
      if (!this.primed) { this.primed = true; this.car.setXray(1e-6); r.setRenderTarget(this.frame); const ready = r.compileAsync(this.scene, this.camera); r.setRenderTarget(null); await Promise.race([ready, new Promise(f => setTimeout(f, 8000))]); if (turn !== this.turn) return; }
    }
    this.fade = { t0: performance.now(), a: this.car.xray, b: on ? 1 : 0 }; this.dirty = true;
  }
  /** Liga ou desliga o túnel de vento. say recebe a porcentagem do cálculo, 1 quando termina e null se falhar. */
  tunnel(on, c, say) { this.wind.on = on; this.wind.say = say; if (on) { this.wind.update(c); this.go('vento'); } else this.wind.stop(); this.dirty = true; }
  /** Foto do carro como está na tela, em tamanho grande. */
  async photo(long = 2400) {
    const r = this.renderer, a = this.camera.aspect, ratio = r.getPixelRatio(), size = r.getSize(new THREE.Vector2()); this.busy = true;
    this.phase = 0; this.car.setLights(this.car.power, true); // foto com o pisca aceso
    try {
      r.setPixelRatio(1); r.setSize(Math.round(a > 1 ? long : long * a), Math.round(a > 1 ? long / a : long), false); this.buffers();
      while (this.count < SAMPLES) { for (let k = 0; k < 4; k++) this.sample(); this.present(); await new Promise(f => setTimeout(f)); }
      this.present(); return await new Promise((ok, no) => r.domElement.toBlob(b => b ? ok(b) : no(new Error('imagem vazia')), 'image/jpeg', .94));
    } finally { r.setPixelRatio(ratio); r.setSize(size.x, size.y, false); this.buffers(); this.busy = false; this.dirty = true; }
  }

  tick(t) {
    if (this.busy) return;
    if (this.move) {
      const m = this.move, k = Math.min(1, Math.max(0, (t - m.t0) / 900)), e = k * k * (3 - 2 * k);
      const A = new THREE.Spherical().setFromVector3(m.a), B = new THREE.Spherical().setFromVector3(m.b);
      let d = B.theta - A.theta; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2;
      const s = new THREE.Spherical(A.radius + (B.radius - A.radius) * e, A.phi + (B.phi - A.phi) * e, A.theta + d * e);
      this.zoom(m.fa + (m.fb - m.fa) * e); this.orbit.target.lerpVectors(m.ta, m.tb, e); this.camera.position.setFromSpherical(s).add(this.orbit.target); this.dirty = true;
      if (k === 1) this.move = null;
    }
    for (const [id, swing] of Object.entries(this.swings)) { // abrindo, sai devagar e assenta nas molas; fechando, ganha velocidade e encosta com um leve repique
      const { t0, a, b, ms, c } = swing, k = Math.min(1, Math.max(0, (t - t0) / ms));
      const e = b ? k ** 3 * (k * (k * 6 - 15) + 10) + .014 * Math.sin(Math.PI * 3 * k) * smooth(.55, .8, k) * (1 - k) * 4 : k < .86 ? (k / .86) ** 2.3 : 1 - .016 * Math.sin((k - .86) / .14 * Math.PI);
      this.car.setLid(k === 1 ? b : Math.max(0, a + (b - a) * e), id); this.changed = this.dirty = true; if (k === 1) { delete this.swings[id]; this.wind.update(c); }
    }
    if (this.fade) { const { t0, a, b } = this.fade, k = Math.min(1, Math.max(0, (t - t0) / 1100)); this.car.setXray(k === 1 ? b : Math.max(1e-6, a + (b - a) * smooth(0, 1, k))); this.changed = this.dirty = true; if (k === 1) this.fade = null; }
    let flip = false; // pisca a 90 vezes por minuto, mesmo com as animações do sistema reduzidas: é uma luz pequena que a pessoa ligou e pode desligar
    if (this.car.power.pisca) { const n = Math.floor((t - this.beat) / 333) & 1; if (n !== this.phase) { this.phase = n; this.car.setLights(this.car.power, !n); flip = true; } }
    if (this.orbit.update() || this.orbit.autoRotate) this.dirty = true;
    if (this.wind.shown) { this.wind.step(t); flip = true; } // a fumaça anda mesmo com as animações do sistema reduzidas: a pessoa ligou o túnel para vê-la andar e pode desligar
    if (this.dirty) { this.dirty = false; this.count = 0; this.sample(); this.present(); } else if (this.count < IDLE) { this.sample(); if (flip || this.car.power.pisca || this.count > 7) this.present(); } else if (flip) this.present();
  }

  /** Foto de uma peça isolada, para o botão da opção. */
  thumb(kind, v, c) {
    const M = this.car.M, g = kind === 'wheel' ? wheel(M, v, 'cidade') : kind === 'headlight' ? headlight(M, v) : taillight(M, v, false);
    const s = new THREE.Scene(); s.environment = this.scene.environment; s.environmentIntensity = 1.1; s.background = new THREE.Color('#ffffff'); s.add(g);
    const l = new THREE.DirectionalLight('#fff', 2.6); l.position.set(1, 2, 3); s.add(l);
    const R = { wheel: .33, headlight: .115, taillight: v === 'kombi' ? .15 : .08 }[kind], cam = new THREE.PerspectiveCamera(20, 4 / 3, .05, 10); cam.position.set(R * 2.2, R * .8, R * 6); cam.lookAt(0, 0, kind === 'wheel' ? -.06 : 0);
    const W = 240, H = 180, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.UnsignedByteType }), px = new Uint8Array(W * H * 4), r = this.renderer;
    rt.texture.colorSpace = THREE.SRGBColorSpace; r.setRenderTarget(rt); r.render(s, cam); r.readRenderTargetPixels(rt, 0, 0, W, H, px); r.setRenderTarget(null); rt.dispose(); g.traverse(o => o.geometry?.dispose());
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), im = x.createImageData(W, H);
    for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    x.putImageData(im, 0, 0); this.dirty = true; return cv.toDataURL('image/png');
  }
}
