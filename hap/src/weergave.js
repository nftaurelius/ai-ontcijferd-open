// Alles wat je ziet: scène, licht, camera, het dorp in instanties, kruimels en de groeiring.
import * as THREE from "three";
import { SOORTEN } from "./soorten.js";
import { GROND, GRENS } from "./dorp.js";
import { STRAAL, blik } from "./spel.js";
import { IJS } from "./ronde.js";
import { maakVormen, TINT, K } from "./vormen.js";
import { dorpMateriaal, randMateriaal, prooiMateriaal, zachteNormalen, grondMateriaal, doek, TAFEL, Lens } from "./stoffen.js";
import { Beest } from "./beest.js";
import { lijfVoor } from "./anderen.js";
import { kleed } from "./tooi.js";

const KANTEL = (53 * Math.PI) / 180, FOV = 34;
const klem = THREE.MathUtils.clamp;

export class Weergave {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: false, powerPreference: "high-performance" });
    this.r.shadowMap.enabled = true; this.r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.r.toneMapping = THREE.NoToneMapping; this.r.info.autoReset = true;
    this.lens = new Lens(this.r); this.sc = new THREE.Scene(); this.sc.background = new THREE.Color("#c99566");
    this.cam = new THREE.PerspectiveCamera(FOV, 1, 0.1, 900);
    this.hemel = new THREE.HemisphereLight("#d5e2ee", "#b98a66", 1.75);
    this.zon = new THREE.DirectionalLight("#ffd29a", 3.3); this.zon.castShadow = true; this.zon.shadow.mapSize.set(2048, 2048); this.zon.shadow.radius = 3;
    this.sc.add(this.hemel, this.zon, this.zon.target);
    this.rustig = false; this.kwaliteit = 0;

    this.gat = { uTijd: { value: 0 }, uAvond: { value: 0 }, uSneeuw: { value: 0 }, uGat: { value: new THREE.Vector4() }, uDoek: { value: new THREE.Vector2(1, 1) }, uBeest: { value: new THREE.Vector4() }, uDik: { value: 0 } };
    this._grond();
    this.vormen = maakVormen();
    const mat = dorpMateriaal(this.gat);
    this.inst = {};
    const wit = new THREE.Color(K.wit);
    for (const [id, lijst] of Object.entries(this.vormen)) this.inst[id] = lijst.map(({ g }) => {
      const s = SOORTEN[id], max = Math.ceil((s.stap <= 1 ? 340 : s.stap <= 4 ? 190 : 130) / (lijst.length > 1 ? 1.5 : 1));
      const n = g.attributes.position.count, verf = new Float32Array(n).fill(TINT[id] ? 0 : 1);
      if (TINT[id]) { const c = g.attributes.color; for (let i = 0; i < n; i++) verf[i] = Math.abs(c.getX(i) - wit.r) + Math.abs(c.getZ(i) - wit.b) < 0.02 ? 1 : 0; }
      g.setAttribute("verf", new THREE.BufferAttribute(verf, 1));
      const m = new THREE.InstancedMesh(g, mat, max);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage);
      m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.userData = { max, tint: TINT[id]?.map((k) => new THREE.Color(k)) };
      this.sc.add(m); return m;
    });
    this.alle = Object.values(this.inst).flat();
    // Een lichte omtrek rond wat je kunt eten: hetzelfde model, iets opgeblazen en binnenstebuiten.
    this.pm = prooiMateriaal(this.gat); const rm = randMateriaal(this.gat);
    for (const [id, l] of Object.entries(this.inst)) for (const m of l) { zachteNormalen(m.geometry); const o = new THREE.InstancedMesh(m.geometry, rm, 1); o.instanceMatrix = m.instanceMatrix; o.frustumCulled = false; o.visible = false; m.userData.rand = o; m.userData.stap = SOORTEN[id].stap; m.userData.kracht = !!SOORTEN[id].kracht; this.sc.add(o); }
    this.lijven = new Map(); this.anderen = []; // elk soort beest wordt één keer gemaakt en daarna hergebruikt

    // Kruimels
    this.kr = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial(), 260);
    this.kr.setColorAt(0, new THREE.Color(1, 1, 1)); this.kr.frustumCulled = false; this.kr.castShadow = true; this.sc.add(this.kr);
    this.kruimels = []; this.snipper = ["#cf4530", "#f4c542", "#2b7f9a", "#fbf4e4", "#5f8a45"].map((k) => new THREE.Color(k));

    // De ring op de grond toont hoe vol het beest is; de golf loopt uit na een sprong.
    const ringMat = (extra) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { vol: { value: 0 }, a: { value: 1 } }, vertexShader: "varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: extra });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.52, 72), ringMat("uniform float vol; varying vec2 p; void main(){float h=atan(p.x,p.y)/6.2831853+.5; bool v=h<vol; gl_FragColor=vec4(v?vec3(1.,.93,.72):vec3(.13,.09,.08),v?.95:.26); \n#include <colorspace_fragment>\n}"));
    this.golf = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 72), ringMat("uniform float a; varying vec2 p; void main(){gl_FragColor=vec4(1.,.95,.8,a);\n#include <colorspace_fragment>\n}"));
    // Een ring rond elk ander beest: getand = groter dan jij, glad = jij kunt het opeten, stippels = even groot.
    this.ringA = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.9, 96, 1), ringMat("uniform float vol; varying vec2 p; void main(){float d=length(p), h=atan(p.x,p.y)/6.2831853; float t=abs(fract(h*18.)-.5)*2.; vec4 c; if(vol>.5){ if(d>1.36+.46*(1.-t)) discard; c=vec4(.86,.16,.1,.95);} else if(vol<-.5){ if(d>1.5+.16*(-vol-1.)) discard; c=vec4(d>1.31?vec3(.07,.42,.05):vec3(1.,.97,.85),1.);} else { if(d>1.42||fract(h*14.)>.5) discard; c=vec4(.2,.16,.16,.7);} gl_FragColor=c;\n#include <colorspace_fragment>\n}")); m.visible = false; return m; });
    for (const o of [this.ring, this.golf, ...this.ringA]) { o.rotation.x = -Math.PI / 2; o.renderOrder = 20; this.sc.add(o); }
    // Onder een krachthapje draait een ster van licht; rond een beest met een magneet lopen kringen naar binnen.
    this.krans = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -30, polygonOffsetUnits: -100, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 p; void main(){p=uv*2.-1.; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}", fragmentShader: "uniform float t; varying vec2 p; void main(){ float r=length(p), h=atan(p.y,p.x)/6.2831853+t*.08; if(r>1.) discard; float s=abs(fract(h*9.)-.5)*2.; float a=smoothstep(.35,.5,s*(1.25-r*.55))*(1.-smoothstep(.75,1.,r)); float k=1.-smoothstep(.03,.06,abs(r-.42)); gl_FragColor=vec4(mix(vec3(1.,.93,.7),vec3(.13,.09,.08),k*.8),max(a*.8,k*.9));\n#include <colorspace_fragment>\n}" }), 14); this.krans.frustumCulled = false; this.krans.renderOrder = 3; this.sc.add(this.krans);
    this.velden = [...Array(6)].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), ringMat("uniform float a; varying vec2 p; void main(){ float r=length(p), g=fract(r*2.2+a), s=smoothstep(0.,.12,g)*(1.-smoothstep(.12,.3,g)); if(r<.24) discard; gl_FragColor=vec4(.81,.27,.19,s*.85*(1.-r*.35));\n#include <colorspace_fragment>\n}")); m.visible = false; return m; });
    for (const o of this.velden) { o.rotation.x = -Math.PI / 2; o.renderOrder = 19; this.sc.add(o); }
    this.golfT = 9;
    const ster = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, q = i % 2 ? 0.28 : i % 4 ? 0.7 : 1; ster[i ? "lineTo" : "moveTo"](Math.sin(a) * q, Math.cos(a) * q); }
    this.flitsen = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.ShapeGeometry(ster), new THREE.MeshBasicMaterial({ color: "#fffdf2", depthTest: false, side: THREE.DoubleSide })); m.visible = false; m.renderOrder = 30; m.userData = { t: 0, r: 1 }; this.sc.add(m); return m; });

    this.kijkV = STRAAL[0] * blik(0); this.kx = 0; this.kz = 0; this.tril = 0; this.eind = 0;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._q2 = new THREE.Quaternion(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(); this._as = new THREE.Vector3(); this._c = new THREE.Color(); this._y = new THREE.Vector3(0, 1, 0);
  }

  _grond() {
    const B = GRENS + 4;
    const plint = new THREE.Mesh(new THREE.BoxGeometry(B * 2 + 5, 7, B * 2 + 5), new THREE.MeshLambertMaterial({ color: "#7d4f30" })); plint.position.y = -3.62; plint.receiveShadow = true;
    const ht = new THREE.CanvasTexture(doek(1024, TAFEL)); ht.colorSpace = THREE.SRGBColorSpace; ht.wrapS = ht.wrapT = THREE.RepeatWrapping; ht.repeat.set(8, 8);
    const tafel = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: ht })); tafel.position.y = -7.1; tafel.receiveShadow = true;
    this.sc.add(plint, tafel);
    const tex = {};
    [{ soort: "gras", x: 0, z: 0, b: B * 2, d: B * 2 }, ...GROND].forEach((g, i) => {
      const ruim = i ? 1 : 0, ster = g.soort === "ster", m = new THREE.Mesh(ster ? new THREE.CircleGeometry(g.b / 2, 64).rotateX(-Math.PI / 2) : new THREE.PlaneGeometry(g.b + ruim, g.d + ruim).rotateX(-Math.PI / 2), grondMateriaal(g, i, tex, this.gat));
      m.position.set(g.x, 0, g.z); m.renderOrder = -30 + i; m.receiveShadow = true; this.sc.add(m);
      if (g.soort === "sport") {
        const l = new THREE.Mesh(new THREE.PlaneGeometry(g.b, g.d).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -20, polygonOffsetUnits: -80, map: new THREE.CanvasTexture(doek(512, (x, p) => { x.strokeStyle = "#fbf4e4"; x.lineWidth = 5; x.strokeRect(20, 20, p - 40, p - 40); x.beginPath(); x.moveTo(p / 2, 20); x.lineTo(p / 2, p - 20); x.stroke(); x.beginPath(); x.ellipse(p / 2, p / 2, 48, 74, 0, 0, 7); x.stroke(); })) }));
        l.position.copy(m.position); l.renderOrder = 0; this.sc.add(l);
      }
    });
  }

  nieuw(spel) {
    this._weer(spel.ronde);
    this.schuif = null;
    this.kruimels.length = 0; this.golfT = 9; this.tril = 0; this.eind = 0; this.klok = 0;
    this.kx = spel.beest.x; this.kz = spel.beest.z; this.kijkV = spel.zicht * 0.72;
    this.sprong = null; this.gloed = 0; this.beurt = {}; // varianten om de beurt: nooit zeven dezelfde kramen
    for (const a of this.anderen) this.sc.remove(a.groep); if (this.beest) this.sc.remove(this.beest.groep);
    this.anderen = []; this.beest = null;
    for (const b of spel.beesten) this._erbij(b, spel);
  }

  _erbij(b, spel) {
    const k = b.aard || `s${(b.kleur ?? 0) % 6}`; let w = this.lijven.get(k); if (!w) { this.lijven.set(k, (w = new Beest(lijfVoor(b)))); this._omrand(w); }
    w.nieuw(); w.van = b; kleed(w, null, null, 0); this.sc.add(w.groep); if (b === spel.beest) this.beest = w; else this.anderen.push(w);
  }
  _omrand(w) { const l = []; w.groep.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) l.push(o); }); w.rand = l.map((o) => { if (!o.geometry.attributes.zacht) zachteNormalen(o.geometry); const q = new THREE.Mesh(o.geometry, this.pm); q.visible = false; o.add(q); return q; }); }
  _van(b) { return this.beest.van === b ? this.beest : this.anderen.find((a) => a.van === b); }

  maat(b, h) {
    this.b = b; this.h = h; this.cam.aspect = b / h;
    // Op een klein scherm gaat scherpte voor: geen lens, en de resolutie zakt pas als het echt niet anders kan.
    this.klein = Math.min(b, h) < 600;
    const eigen = window.devicePixelRatio || 1, dpr = this.klein ? Math.max(Math.min(eigen, 1.25), Math.min(eigen, 2.4) * [1, 0.85, 0.72, 0.6][this.kwaliteit]) : Math.min(eigen, 2) * [1, 0.85, 0.72, 0.55][this.kwaliteit];
    this.r.setPixelRatio(dpr); this.r.setSize(b, h, false);
    this.gat.uDoek.value.set(Math.floor(b * dpr), Math.floor(h * dpr));
    this.metLens = !this.klein && this.kwaliteit < 1; if (this.metLens) this.lens.maat(Math.floor(b * dpr), Math.floor(h * dpr));
    const s = [2048, 1024, 1024, 512][this.kwaliteit];
    if (this.zon.shadow.mapSize.x !== s) { this.zon.shadow.mapSize.set(s, s); this.zon.shadow.map?.dispose(); this.zon.shadow.map = null; }
  }

  // Hoeveel van de wereld past in beeld (in halve hoogte), afhankelijk van de vorm van het scherm.
  _halveHoogte(v) { return Math.max(0.68 * v, (0.5 * v) / this.cam.aspect); }
  get _hoog() { return this.cam.aspect < 0.8 ? 0.13 : 0; } // staand scherm: het beest iets hoger, je duim zit onderaan
  kijk() { const a = this.cam.aspect, hh = this._halveHoogte(1); const o = this._hoog; return { hw: hh * a * 1.12, hn: (hh / Math.sin(KANTEL)) * 1.3 * (1 - o), hz: (hh / Math.sin(KANTEL)) * (1 + o) }; }

  // Waar staat het beest op het scherm (in css-pixels), en hoe groot? Voor de muis.
  beestOpScherm(spel) {
    const b = spel.beest; this._p.set(b.x, b.r * 0.7, b.z).project(this.cam);
    return { x: (this._p.x * 0.5 + 0.5) * this.b, y: (0.5 - this._p.y * 0.5) * this.h, r: (b.r / this._halveHoogte(this.kijkV)) * this.h * 0.5 };
  }

  flits(x, y, z, r) { if (this.rustig) return; const q = this.flitsen.find((o) => !o.visible); if (!q) return; q.position.set(x, y, z); q.userData.t = 0; q.userData.r = r; q.scale.setScalar(0.001); q.visible = true; }
  confetti(x, y, z, r) { if (this.rustig) return; for (let i = 0; i < 46 && this.kruimels.length < 250; i++) { const a = Math.random() * 6.28, v = r * (0.8 + Math.random() * 1.6); this.kruimels.push({ x: x + Math.sin(a) * r * 0.4, y, z: z + Math.cos(a) * r * 0.4, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: r * (1.5 + Math.random() * 2.2), g: r * 3.2, m: r * (0.05 + Math.random() * 0.05), t: 0, d: 1.4 + Math.random() * 0.8, k: this.snipper[i % 5], w: Math.random() * 6 }); } }
  // Een portret van het beest, in een andere maat dan het scherm. "neem" krijgt het doek zolang het beeld er nog op staat.
  portret(b, h, neem) {
    const g = this.beest.groep.position, r = this.beest.van.r, c = this.cam, oud = [this.b, this.h]; this.r.setPixelRatio(1); this.r.setSize(b, h, false); this.beest.groep.visible = true;
    c.aspect = b / h; const ver = (Math.max(2.45, 1.9 / c.aspect) * r) / Math.tan(((FOV / 2) * Math.PI) / 180), k = 0.42; c.position.set(g.x + ver * 0.12, g.y + r * 1.5 + Math.sin(k) * ver, g.z + Math.cos(k) * ver); c.lookAt(g.x, g.y + r * 1.5, g.z); c.near = ver * 0.05; c.far = ver * 6 + 60; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.r.render(this.sc, c); neem(this.r.domElement); this.maat(...oud);
  }

  // Het licht en het weer van deze ronde.
  _weer(ronde) {
    const L = (this.licht = { regen: ["#e4e6e2", 1.9, "#c6d3da", 2.05, "#8f8a80", "#8d8073"], nacht: ["#a9c2f2", 1.75, "#6f8fd0", 1.35, "#3d3a5c", "#332f45"], kermis: ["#ffcf96", 3.35, "#dfe0ea", 1.75, "#b98a66", "#c99566"], winter: ["#ffc692", 2.35, "#b9cdf3", 1.95, "#8d93b5", "#8a7f86"], stoet: ["#ffdba6", 3.5, "#dde8f2", 1.8, "#b98a66", "#cf9d6c"] }[ronde] || ["#ffd29a", 3.3, "#d5e2ee", 1.75, "#b98a66", "#c99566"]);
    this.zon.intensity = L[1]; this.hemel.intensity = L[3]; this.hemel.groundColor.set(L[4]); this.sc.background.set(L[5]);
    if (!this.regen) {
      const g = new THREE.PlaneGeometry(1, 1); this.regen = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: "#eef4f6", transparent: true, opacity: 0.34, depthWrite: false, side: THREE.DoubleSide }), 260); this.regen.frustumCulled = false; this.regen.renderOrder = 25; this.sc.add(this.regen);
      this.plasM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -25, polygonOffsetUnits: -90, uniforms: { t: { value: 0 } }, vertexShader: "varying vec2 p; varying vec2 w; void main(){p=uv*2.-1.; vec4 q=modelMatrix*instanceMatrix*vec4(position,1.); w=q.xz; gl_Position=projectionMatrix*viewMatrix*q;}", fragmentShader: "uniform float t; varying vec2 p; varying vec2 w; float h(vec2 a){return fract(sin(dot(a,vec2(12.9,78.2)))*43758.5);} void main(){ float a=atan(p.y,p.x), r=length(p)*(1.+.12*sin(a*3.+w.x*.1)+.07*sin(a*5.)); if(r>.92) discard; float g=0.; vec2 c=floor(w*.9); vec2 f=fract(w*.9)-.5; float k=fract(t*.9+h(c)); g=smoothstep(.05,.0,abs(length(f)-k*.45))*(1.-k); gl_FragColor=vec4(mix(vec3(.30,.36,.40),vec3(.62,.70,.74),smoothstep(-.8,.9,p.y+p.x*.4))+g*.35,.72*smoothstep(.92,.86,r)); \n#include <colorspace_fragment>\n}" });
      this.plas = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.plasM, 70); this.plas.frustumCulled = false; this.plas.renderOrder = 1; this.sc.add(this.plas); let z = 7; const kans = () => (z = (z * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 70; i++) { const dicht = i < 26, m = this._m.compose(this._p.set((kans() - 0.5) * (dicht ? 44 : 260), 0.01, (kans() - 0.5) * (dicht ? 40 : 260)), this._q.setFromAxisAngle(this._y, kans() * 6), this._s.set(1.6 + kans() * 3.4, 1, 1.2 + kans() * 2.4)); this.plas.setMatrixAt(i, m); }
      // Een plas licht onder elke lamp, alleen 's nachts.
      this.schijn = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -30, polygonOffsetUnits: -100, vertexShader: "varying vec2 p; void main(){p=uv*2.-1.; gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}", uniforms: { uAvond: this.gat.uAvond }, fragmentShader: "uniform float uAvond; varying vec2 p; void main(){ float r=length(p); if(r>1.) discard; float a=pow(1.-r,2.); gl_FragColor=vec4(vec3(1.,.58,.22)*a*.75*uAvond,1.); }" }), 160); this.schijn.frustumCulled = false; this.schijn.renderOrder = 2; this.sc.add(this.schijn);
    }
    if (!this.vlok) {
      // Vlokken in de winter, confetti bij de stoet: dezelfde snippers in een andere kleur.
      this.vlok = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide }), 240); this.vlok.setColorAt(0, new THREE.Color(1, 1, 1)); this.vlok.frustumCulled = false; this.vlok.renderOrder = 25; this.sc.add(this.vlok);
      // De ijsbaan, met een wal van sneeuw errond.
      const g = (this.ijs = new THREE.Group()), t = new THREE.CanvasTexture(doek(1024, (x, p) => { x.fillStyle = "#a9cfe0"; x.fillRect(0, 0, p, p); for (let i = 0; i < 40; i++) { x.globalAlpha = 0.12; x.fillStyle = i % 2 ? "#c9e4ee" : "#8fbdd2"; x.beginPath(); x.ellipse(Math.random() * p, Math.random() * p, 40 + Math.random() * 110, 30 + Math.random() * 60, Math.random() * 3, 0, 7); x.fill(); } x.strokeStyle = "#f4fbff"; for (let i = 0; i < 90; i++) { x.globalAlpha = 0.3 + Math.random() * 0.4; x.lineWidth = 1 + Math.random() * 2.2; const a = Math.random() * 6.3; x.beginPath(); x.arc(p / 2 + (Math.random() - 0.5) * 160, p / 2 + (Math.random() - 0.5) * 160, 90 + Math.random() * 330, a, a + 0.3 + Math.random() * 1.3); x.stroke(); } })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const vlak = new THREE.Mesh(new THREE.CircleGeometry(IJS.r + 0.1, 56).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -24, polygonOffsetUnits: -88 })), wal = new THREE.Mesh(new THREE.TorusGeometry(IJS.r + 0.2, 0.34, 7, 64).rotateX(-Math.PI / 2).scale(1, 0.55, 1), new THREE.MeshLambertMaterial({ color: "#e9eff8" })); { const q = wal.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const h = Math.atan2(q.getX(i), q.getZ(i)); q.setY(i, q.getY(i) * (1 + 0.35 * Math.sin(h * 9) + 0.25 * Math.sin(h * 23))); } wal.geometry.computeVertexNormals(); }
      vlak.receiveShadow = wal.receiveShadow = true; g.position.set(IJS.x, 0, IJS.z); g.add(vlak, wal); this.sc.add(g);
      // Wie door de sneeuw loopt, laat een spoor na.
      this.spoor = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#7f93b8", transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -26, polygonOffsetUnits: -92 }), 420); this.spoor.frustumCulled = false; this.spoor.renderOrder = 1; this.sc.add(this.spoor);
    }
    const winter = (this.winter = ronde === "winter"); this.vlok.visible = winter || ronde === "stoet"; this.vlok.count = winter ? 240 : 70; for (let i = 0; i < 240; i++) this.vlok.setColorAt(i, winter ? this._c.set("#ffffff") : this.snipper[i % 5]); this.vlok.instanceColor.needsUpdate = true;
    this.ijs.visible = this.spoor.visible = winter; this.spoor.count = 0; this.spoorN = 0; this.gat.uSneeuw.value = winter ? 1 : 0; this.avond = ronde === "nacht" ? 1 : winter ? 0.6 : 0;
    this.regen.visible = this.plas.visible = ronde === "regen"; this.schijn.visible = ronde === "nacht" || winter; this.schijn.count = 0; this.nat = ronde === "regen";
  }
  _sneeuwt(spel, hh) {
    this.vlok.visible = !this.rustig && (this.winter || spel.ronde === "stoet"); if (this.winter) {
      const m = this.spoor, max = 420; for (const b of spel.beesten) { if (b.staat !== "vrij" || (b.spX !== undefined && Math.hypot(b.x - b.spX, b.z - b.spZ) < b.r * 0.3)) continue; b.spX = b.x; b.spZ = b.z; const k = (b.spK = -(b.spK || 1)), c = Math.cos(b.koers) * b.r * 0.36 * k, s = -Math.sin(b.koers) * b.r * 0.36 * k; this._m.compose(this._p.set(b.x + c, 0.013, b.z + s), this._q.setFromAxisAngle(this._y, b.koers), this._s.set(b.r * 0.24, 1, b.r * 0.36)); m.setMatrixAt(this.spoorN++ % max, this._m); m.count = Math.min(max, this.spoorN); m.instanceMatrix.needsUpdate = true; }
    }
    if (!this.vlok.visible) return; const n = this.vlok.count, w = this.winter, b = hh * this.cam.aspect * 1.3, H = hh * 1.7, frac = (v) => v - Math.floor(v), q = this._q.copy(this.cam.quaternion);
    // Vlokken hangen vast aan het dorp en niet aan je scherm: loop je, dan schuiven ze mee voorbij.
    for (let i = 0; i < n; i++) { const a = frac(i * 0.618 - this.kx / (2 * b)), c = frac(i * 0.7548 - this.kz / (hh * 3)), v = frac(i * 0.291 + this.klok * (w ? 0.13 + frac(i * 0.37) * 0.09 : 0.2)), z = hh * (w ? 0.0055 + 0.008 * frac(i * 0.83) : 0.0105); if (!w) q.setFromAxisAngle(this._as.set(0.6, 0.64, 0.48), this.klok * 4 + i); this._m.compose(this._p.set(this.kx + (a - 0.5) * 2 * b + Math.sin(this.klok * 1.1 + i) * hh * 0.05, (1 - v) * H, this.kz + (c - 0.55) * hh * 3), q, this._s.set(z, w ? z : z * 1.6, z)); this._m.toArray(this.vlok.instanceMatrix.array, i * 16); } this.vlok.instanceMatrix.needsUpdate = true;
  }
  // Wat een krachthapje met je doet, zie je: stof achter je voeten, of kringen die eten naar je toe trekken.
  _krachten(dt, spel) {
    this.krans.material.uniforms.t.value = this.rustig ? 0 : this.klok;
    spel.beesten.forEach((b, i) => { const o = this.velden[i], aan = b.staat === "vrij" && !this.eind; if (!o) return; o.visible = aan && b.kracht === "magneet"; if (o.visible) { o.position.set(b.x, 0.03 * b.r, b.z); o.scale.setScalar(b.r * 3.7); o.material.uniforms.a.value = this.rustig ? 0.3 : (this.klok * 1.5) % 1; }
      if (aan && b.kracht === "koffie" && !this.rustig && Math.hypot(b.vx, b.vz) > 0.3 && this.kruimels.length < 230) { b.stof = (b.stof || 0) - dt; if (b.stof <= 0) { b.stof = 0.035; const a = Math.random() * 6.28, r = b.r * 0.5; this.kruimels.push({ x: b.x - Math.sin(b.koers) * b.r * 0.8 + Math.sin(a) * r, y: b.r * 0.15, z: b.z - Math.cos(b.koers) * b.r * 0.8 + Math.cos(a) * r, vx: -b.vx * 0.12, vz: -b.vz * 0.12, vy: b.r * 2.2, g: b.r * 3, m: b.r * (0.14 + Math.random() * 0.16), t: 0, d: 0.45, k: this.snipper[3], w: Math.random() * 6 }); } } });
    for (let i = spel.beesten.length; i < 6; i++) this.velden[i].visible = false;
  }
  _regent(dt, kv, hh) {
    if (!this.nat) return; this.plasM.uniforms.t.value = this.rustig ? 0.3 : this.klok; this.regen.visible = !this.rustig; if (this.rustig) return;
    const b = hh * this.cam.aspect * 1.3, H = hh * 1.6, q = this._q.copy(this.cam.quaternion), frac = (v) => v - Math.floor(v);
    for (let i = 0; i < 260; i++) { const a = frac(i * 0.618), c = frac(i * 0.7548), v = frac(i * 0.291 + this.klok * (1.5 + a * 0.5)); this._m.compose(this._p.set(this.kx + (a - 0.5) * 2 * b, (1 - v) * H, this.kz + (c - 0.55) * hh * 3), q, this._s.set(hh * 0.0028, hh * (0.1 + a * 0.07), 1)); this._m.toArray(this.regen.instanceMatrix.array, i * 16); } this.regen.instanceMatrix.needsUpdate = true;
  }

  opScherm(x, y, z) { this._p.set(x, y, z).project(this.cam); return { x: (this._p.x * 0.5 + 0.5) * this.b, y: (0.5 - this._p.y * 0.5) * this.h, achter: this._p.z > 1 }; }

  // Gebeurtenissen uit het spel omzetten in beweging.
  meld(g, spel) {
    const b = g.b, ik = b === spel.beest, w = this._van(b); if (!w) return;
    if (g.wat === "snap") { w.hap(1.4); if (ik) { this.tril = 0.5; this.golfT = 0; this.sprong = { t: this.klok - 9, x: b.x, z: b.z, stap: -1, v: 1 }; } this._kruimel(b, [this._c.clone().set("#fff0cf"), this._c.clone().set("#e6a62e")], 16, 0.09); return; }
    if (g.wat === "kracht") { w.spring(); this._kruimel(b, this.snipper, 12, 0.1); if (ik) { this.golfT = 0; this.sprong = { t: this.klok, x: b.x, z: b.z, stap: g.id === "gistbol" ? b.stap : -1, v: spel.zicht * 3.2 }; } return; }
    if (g.wat === "op") { if (g.id === "gistbol") w.platV -= 7; return; }
    if (g.wat === "spuugBeest") { const u = this._van(g.uit); if (u) u.platV -= 6; return; }
    if (g.wat === "land") { w.platV += 8; w.schrik = 0.8; return; }
    if (!ik) { if (g.wat === "hap") w.hap(klem(g.ding.s.rad / b.r, 0.1, 1.2)); else if (g.wat === "groei") w.spring(); else if (g.wat === "bonk") w.bonk(); if (g.wat === "hap" && Math.hypot(b.x - this.kx, b.z - this.kz) < this.kijkV * 1.5) this._kruimel(b, this.vormen[g.ding.s.id][0].kruimels, 4, 0.08); return; }
    if (g.wat === "hap" || g.wat === "kruimel") {
      const s = g.ding.s, rel = klem(s.rad / b.r, 0.1, 1.2);
      if (g.wat === "hap") { this.beest.hap(rel); if (g.vers && s.stap > 2) this.tril = Math.max(this.tril, rel * 0.35); }
      this._kruimel(b, this.vormen[s.id][0].kruimels, g.wat === "hap" ? 3 + Math.round(rel * 9) : 1, 0.05 + rel * 0.1);
    } else if (g.wat === "groei" || g.wat === "finale") {
      if (g.wat === "groei") this.beest.spring();
      this.golfT = 0; this.tril = 0.5;
      this.sprong = { t: this.klok, x: b.x, z: b.z, stap: spel.kan, v: spel.zicht * 3.2 };
    } else if (g.wat === "bonk") { this.beest.bonk(); this.tril = Math.max(this.tril, 0.25); }
  }

  _kruimel(b, kl, n, m) {
    for (let i = 0; i < n && this.kruimels.length < 260; i++) {
      const a = b.koers + (Math.random() - 0.5) * 3.6, v = b.r * (1.5 + Math.random() * 3.5);
      this.kruimels.push({ x: b.x + Math.sin(b.koers) * b.r * 0.8, y: b.r * 1.1, z: b.z + Math.cos(b.koers) * b.r * 0.8, vx: Math.sin(a) * v + b.vx * 0.6, vz: Math.cos(a) * v + b.vz * 0.6, vy: b.r * (3 + Math.random() * 5), g: b.r * 20, m: b.r * m * (0.6 + Math.random()), t: 0, d: 0.5 + Math.random() * 0.4, k: kl[(Math.random() * kl.length) | 0], w: Math.random() * 6 });
    }
  }

  teken(dt, spel, stil) {
    this.klok += dt; const klok = this.klok, b = spel.beest, V = spel.zicht;
    // Camera: volgt met een vleugje vooruit kijken; na een sprong zoomt ze in één haal uit.
    const doelV = b.staat === "weg" && b.door ? spel.zichtVan(b.door) * 0.8 : this.eind ? b.r * (this.cam.aspect > 1 ? 5 : 4.3) : V;
    this.kijkV += (doelV - this.kijkV) * (1 - Math.exp(-dt / (this.eind ? 0.5 : 0.3)));
    const kv = this.kijkV, f = 1 - Math.exp(-dt / 0.13), voor = this.eind ? 0 : 0.17;
    this.kx += (b.x + b.vx * voor - this.kx) * f; this.kz += (b.z + b.vz * voor - this.kz) * f;
    this.tril = Math.max(0, this.tril - dt * 1.9);
    // Aan de rand van de tafel schuift het beest uit het midden, zodat je het dorp blijft zien.
    { const h = this._halveHoogte(kv), rx = Math.max(0, GRENS + 6 - h * this.cam.aspect * 0.8), rz = GRENS + 6 - h, n = 1 - Math.exp(-dt / 0.25), los = 1; this.kx += (klem(this.kx, -rx, rx) - this.kx) * n * los; this.kz += (klem(this.kz, -Math.max(0, rz), Math.max(0, rz)) - this.kz) * n * los; }
    const tr = this.rustig ? 0 : this.tril * this.tril * kv * 0.09;
    const hh = this._halveHoogte(kv), ver = hh / Math.tan(((FOV / 2) * Math.PI) / 180);
    const kantel = KANTEL - (this.eind ? 0.35 : 0);
    const tx = this.kx + Math.sin(klok * 61) * tr, tz = this.kz + Math.cos(klok * 53) * tr, ty = this.schuif ? b.r * 1.35 : b.r * 0.6;
    this.cam.position.set(tx, ty + Math.sin(kantel) * ver, tz + Math.cos(kantel) * ver);
    this.cam.lookAt(tx, ty, tz); this.cam.near = ver * 0.05; this.cam.far = ver * 6 + 60; this.cam.updateProjectionMatrix(); if (!this.eind) this.cam.projectionMatrix.elements[9] = -this._hoog; else if (this.schuif) { this.cam.projectionMatrix.elements[8] = this.schuif[0]; this.cam.projectionMatrix.elements[9] = this.schuif[1]; } this.cam.updateMatrixWorld();
    // Het dorp schuift met de blik mee: schaduw precies waar je kijkt.
    const sm = hh * 2.1 * Math.max(1, Math.min(this.cam.aspect, 1.5) * 0.9), sh = this.zon.shadow;
    this.zon.target.position.set(tx, 0, tz - hh * 0.25); this.zon.position.set(tx - sm * 1.15, sm * 1.5 + 30, tz - hh * 0.25 + sm * 0.75);
    Object.assign(sh.camera, { left: -sm, right: sm, top: sm, bottom: -sm, near: 1, far: sm * 5 + 120 }); sh.camera.updateProjectionMatrix(); sh.normalBias = sm * 0.0022; sh.bias = -0.0004;
    // De laatste twintig seconden kleurt de avond.
    this.gloed += ((spel.finale ? 1 : 0) - this.gloed) * (1 - Math.exp(-dt * 0.8));
    const L = this.licht, nacht = spel.ronde === "nacht"; this.zon.color.set(L[0]).lerp(this._c.set(nacht ? "#b9a8ff" : "#ff9a5a"), this.gloed * (nacht ? 0.4 : 1)); this.hemel.color.set(L[2]).lerp(this._c.set("#c3b4d0"), this.gloed * (nacht ? 0.2 : 1)); this.gat.uAvond.value = Math.max(this.avond, this.gloed); if (nacht) { const spot = this.schuif ? 1 : 0; this.spot = (this.spot || 0) + (spot - (this.spot || 0)) * (1 - Math.exp(-dt * 3)); this.zon.color.lerp(this._c.set("#ffd9a0"), this.spot * 0.85); this.zon.intensity = L[1] + this.spot * 1.3; } this._regent(dt, kv, hh); this._sneeuwt(spel, hh); this._krachten(dt, spel); this.gat.uTijd.value = this.rustig ? 0 : klok;

    this._dingen(spel, kv, stil);
    this.beest.beeld(dt, spel.door(b), klok, this.rustig, this.eind); this.beest.trek = false;
    this.ringA.forEach((o, i) => {
      const w = this.anderen[i]; if (!w) { o.visible = false; return; } const a = w.van;
      const eet = !this.eind && spel.magEten(b, a), bij = eet && Math.hypot(a.x - b.x, a.z - b.z) < b.r * 6; w.bang = bij; if (bij) this.beest.trek = true;
      if (w.aan !== eet) { w.aan = eet; for (const q of w.rand) q.visible = eet; }
      w.beeld(dt, spel.door(a), klok, this.rustig, false); const dichtbij = Math.abs(a.x - this.kx) < kv * 2.6 && Math.abs(a.z - this.kz) < kv * 3; if (!dichtbij) w.groep.visible = false;
      o.visible = dichtbij && a.staat === "vrij" && !this.eind; o.position.set(a.x, 0.02 * a.r, a.z); o.scale.setScalar(a.r); o.rotation.z = this.rustig ? 0 : klok * 0.5; o.material.uniforms.vol.value = a.stap > b.stap ? 1 : eet ? (this.rustig ? -1 : -1 - (0.5 + 0.5 * Math.sin(klok * 7))) : 0;
    });

    this._p.set(b.x, b.r, b.z).applyMatrix4(this.cam.matrixWorldInverse); const diep = -this._p.z;
    this._p.applyMatrix4(this.cam.projectionMatrix);
    this.gat.uGat.value.set(this._p.x, this._p.y, diep - b.r * 1.3, (b.r / hh) * 3.6);

    this.ring.position.set(b.x, 0.012 * b.r, b.z); this.ring.scale.setScalar(b.r); this.ring.visible = !this.eind && b.stap < 8 && b.staat === "vrij";
    const u = this.ring.material.uniforms.vol; u.value += (spel.vol - u.value) * (spel.vol < u.value ? 1 : 1 - Math.exp(-dt * 12));
    this.golfT += dt; const gt = this.golfT / 0.75; this.golf.visible = gt < 1 && !this.rustig;
    if (this.golf.visible && this.sprong) { this.golf.position.set(this.sprong.x, 0.02 * b.r, this.sprong.z); this.golf.scale.setScalar(V * (0.1 + 1.9 * (1 - (1 - gt) ** 2))); this.golf.material.uniforms.a.value = 0.7 * (1 - gt); }

    let n = 0; const kr = this.kruimels;
    for (const k of kr) {
      k.t += dt; if (k.t > k.d) continue;
      k.vy -= k.g * dt; k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; if (k.y < k.m / 2) { k.y = k.m / 2; k.vy *= -0.4; k.vx *= 0.6; k.vz *= 0.6; }
      const s = k.m * (1 - (k.t / k.d) ** 3); this._q.setFromAxisAngle(this._as.set(0.6, 0.64, 0.48), k.w + k.t * 12);
      this.kr.setMatrixAt(n, this._m.compose(this._p.set(k.x, k.y, k.z), this._q, this._s.set(s, s, s))); this.kr.setColorAt(n, k.k); kr[n++] = k;
    }
    for (const q of this.flitsen) if (q.visible) { q.userData.t += dt; const t = q.userData.t / 0.16; q.scale.setScalar(q.userData.r * Math.sin(Math.min(1, t) * Math.PI)); q.quaternion.copy(this.cam.quaternion); if (t >= 1) q.visible = false; }
    kr.length = n; this.kr.count = n; this.kr.instanceMatrix.needsUpdate = true; this.kr.instanceColor.needsUpdate = true;
    if (this.metLens) { this._p.set(b.x, b.r, b.z).project(this.cam); this.lens.teken(this.sc, this.cam, klem(this._p.y * 0.5 + 0.5, 0.35, 0.65), 1); } else this.r.render(this.sc, this.cam);
  }

  _dingen(spel, kv, stil) {
    const b = spel.beest, klok = this.klok, hh = this._halveHoogte(kv), hb = hh * this.cam.aspect * 1.5 + 2, hn = hh * 2.6, hz = hh * 1.45, kan = spel.kan;
    for (const m of this.alle) m.count = 0; const nat = this.nat, pl = this.inst.paraplu[0], sj = this.schijn, nacht = sj.visible, kr = this.krans; sj.count = 0; kr.count = 0; kr.visible = !this.eind;
    const sp = this.sprong;
    for (const d of spel.dingen) {
      const s = d.s, dx = d.x - this.kx, dz = d.z - this.kz, ruim = s.kracht ? kv * 0.2 : s.rad + s.h * 0.8;
      if (dx > hb + ruim || dx < -hb - ruim || dz > hz + ruim || dz < -hn - ruim) continue;
      // Wat te klein wordt om te zien, krimpt weg.
      const zichtbaar = s.kracht ? (kv * 0.15) / s.h : klem((Math.max(s.h * 0.55, s.rad) / kv - 0.011) / 0.008, 0, 1);
      if (!zichtbaar) continue;
      const vr = this.inst[s.id], mens = s.id === "mens", m = vr[vr.length > 1 ? (d.vr >= 0 ? d.vr : (d.vr = (this.beurt[s.id] = (this.beurt[s.id] ?? (d.zaad * 97 | 0)) + 1) % (mens ? 4 : vr.length))) + (mens && d.kijk > 0 ? 4 : 0) : 0]; if (m.count >= m.userData.max) continue;
      let x = d.x, y = d.y, z = d.z, sch = zichtbaar, sy = 1, hoek = 0, ax = 0, az = 1, draai = d.draai;
      if (d.staat === "hap") {
        // Kantelen, uitrekken, naar binnen, plop.
        const h = d.door || b, mx = h.x + Math.sin(h.koers) * h.r * 0.35, mz = h.z + Math.cos(h.koers) * h.r * 0.35, my = h.r * 0.95;
        const t = d.ht, e = t * t * (3 - 2 * t), g = t * t;
        x = d.van.x + (mx - d.van.x) * g; z = d.van.z + (mz - d.van.z) * g; y = d.van.y + (my - d.van.y) * e + Math.sin(t * Math.PI) * h.r * 0.35;
        const vx = mx - d.van.x, vz = mz - d.van.z, l = Math.hypot(vx, vz) || 1; ax = vz / l; az = -vx / l;
        hoek = e * 1.7; sch *= 1 - t ** 3 * 0.88; sy = 1 + Math.sin(t * Math.PI) * 0.35;
      } else {
        const ex = d.x - b.x, ez = d.z - b.z, a = Math.hypot(ex, ez) || 1;
        if (s.stap <= kan && s.stap >= b.stap - 2 && !stil) { // eetbaar en dichtbij: het leunt al naar de bek en bibbert
          const nabij = klem(1 - (a - b.r * 1.3 - s.rad * 0.5) / (b.r * 1.9), 0, 1);
          if (nabij > 0) { ax = -ez / a; az = ex / a; hoek = nabij * nabij * 0.34 + (this.rustig ? 0 : Math.sin(klok * 38 + d.zaad * 9) * 0.05 * nabij); }
        }
        if (d.wiebel > 0) { ax = d.wz; az = -d.wx; hoek = Math.sin(d.wiebel * 22) * 0.13 * d.wiebel * d.wiebel * (s.stap - b.stap > 2 ? 0.25 : 1); }
        // Na een sprong huppelt alles op wat nu eetbaar is geworden: zo zie je het zonder uitleg.
        if (sp && s.stap === sp.stap) {
          const t = klok - sp.t - Math.hypot(d.x - sp.x, d.z - sp.z) / sp.v;
          if (t > 0 && t < 0.9) { const h = t < 0.5 ? Math.sin(t * 2 * Math.PI) : Math.sin((t - 0.5) * 2.5 * Math.PI) * 0.3; y += Math.abs(h) * (s.h * 0.3 + b.r * 0.3) * (this.rustig ? 0.35 : 1); sy = 1 + h * 0.12; }
        }
        if (s.gedrag) {
          if (d.gaat) y += Math.abs(Math.sin(klok * (d.bang ? 17 : 9) + d.zaad * 9)) * s.h * (d.bang ? 0.16 : 0.05);
          if (d.boos > 0) y += Math.abs(Math.sin(d.boos * 12)) * s.h * 0.3;
          if (s.gedrag === "duif" && !d.bang && Math.sin(klok * 2 + d.zaad * 50) > 0.55) { hoek = 0.5 * Math.abs(Math.sin(klok * 9)); ax = Math.cos(draai); az = -Math.sin(draai); }
          if (d.tuimel) { hoek = d.tuimel; ax = Math.cos(draai); az = -Math.sin(draai); }
        }
        if (d.rol) { hoek = d.rol; ax = Math.cos(draai); az = -Math.sin(draai); }
      }
      // Een krachthapje valt uit de lucht, zweeft, draait en is voor elk beest even groot in beeld.
      if (s.kracht && d.staat !== "hap") {
        const val = Math.max(0, 1 - d.act / 0.45), einde = d.act > 20 ? Math.sin(klok * 16) > -0.2 : true; if (!einde && !this.rustig) continue;
        hoek = 0; y = kv * (0.035 + (this.rustig ? 0 : 0.014 * Math.sin(klok * 3 + d.zaad * 9)) + val * val * 1.6); draai = this.rustig ? 0.4 : klok * 1.8 + d.zaad * 6;
        if (kr.count < 14) { const g = kv * 0.15 * (1 - val * 0.6); this._m.compose(this._p.set(d.x, 0.02, d.z), this._q.identity(), this._s.set(g, 1, g)); this._m.toArray(kr.instanceMatrix.array, kr.count++ * 16); }
      }
      // De stoet danst en de schaatsers leunen in de bocht.
      if (s.gedrag === "renner" && s.id !== "renner" && d.staat !== "hap" && !this.rustig) { const [sn, le, ho] = { reus: [1.7, 0.07, 0.14], wagen: [2.2, 0.018, 0.04], muzikant: [6.2, 0.06, 0.1], schaatser: [2.6, 0.2, 0] }[s.id], f = klok * sn + d.zaad * 700; hoek = Math.sin(f) * le; ax = Math.sin(draai); az = Math.cos(draai); y += Math.abs(Math.cos(f)) * ho; if (s.id === "reus") draai += Math.sin(f * 0.5) * 0.35; }
      if (s.id === "draaimolen" && !this.rustig) draai += klok * 0.7; else if (s.id === "ballonnen" && !hoek && !this.rustig) { hoek = Math.sin(klok * 1.6 + d.zaad * 9) * 0.07; }
      if (nacht && d.staat !== "hap" && sj.count < 160 && (s.id === "lantaarn" || s.id === "lampion" || s.id === "frituur" || s.id === "draaimolen" || s.id === "spar" || s.id === "kerstboom")) { const g = s.id === "spar" ? 16 : s.id === "kerstboom" ? 5 : s.id === "lampion" ? 3.4 : s.id === "lantaarn" ? 9 : 14; this._m.compose(this._p.set(d.x, 0.012, d.z + (s.id === "frituur" ? 3 : 0)), this._q.identity(), this._s.set(g, 1, g)); this._m.toArray(sj.instanceMatrix.array, sj.count++ * 16); }
      this._q.setFromAxisAngle(this._y, draai);
      if (hoek) this._q.premultiply(this._q2.setFromAxisAngle(this._as.set(ax, 0, az), hoek));
      const sw = sch / Math.sqrt(sy);
      this._m.compose(this._p.set(x, y, z), this._q, this._s.set(sw, sch * sy, sw));
      if (d.rol && d.staat !== "hap") { this._p.set(0, -s.rad, 0).applyQuaternion(this._q); this._m.setPosition(x + this._p.x, y + s.rad + this._p.y, z + this._p.z); } // rolt om zijn midden
      if (nat && mens && d.staat === "vrij" && d.bang === 0 && !d.boos && pl.count < pl.userData.max) { const j = pl.count++; this._m.toArray(pl.instanceMatrix.array, j * 16); const e = pl.instanceMatrix.array; for (let k = 0; k < 3; k++) { e[j * 16 + 12 + k] += e[j * 16 + 4 + k] * 1.02; for (let c = 0; c < 9; c += 4) e[j * 16 + c + k] *= 1.35; } pl.instanceColor.array.fill(1, j * 3, j * 3 + 3); }
      const i = m.count++, tint = m.userData.tint;
      this._m.toArray(m.instanceMatrix.array, i * 16);
      const h = 0.9 + 0.2 * ((d.zaad * 7.3) % 1), c = tint ? tint[(d.zaad * tint.length) | 0] : null;
      m.instanceColor.array[i * 3] = c ? c.r : h; m.instanceColor.array[i * 3 + 1] = c ? c.g : h; m.instanceColor.array[i * 3 + 2] = c ? c.b : h * 0.98;
    }
    if (kr.count) kr.instanceMatrix.needsUpdate = true; if (nacht) sj.instanceMatrix.needsUpdate = true;
    this.gat.uBeest.value.set(b.x, b.z, this.schuif ? 0 : b.r, kv); this.gat.uDik.value = this.eind ? 0 : this.klein ? 0.0052 : 0.0036;
    for (const m of this.alle) { const o = m.userData.rand, st = m.userData.stap; o.count = m.count; o.visible = !this.eind && m !== this.inst.friet[0] && !m.userData.kracht && m.count > 0 && st <= kan && st >= kan - 2; m.visible = m.count > 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, m.count * 3); } }
  }

  // Te traag? Dan minder scherp, en pas daarna kleinere schaduwen.
  meet(dt) {
    if (dt > 0.9) return; // een tabwissel, geen traag beeld
    // Het gemiddelde over twee seconden telt. Eén hapering (starten, opruimen) weegt hoogstens 0,1 s en zegt niets over het toestel.
    const m = (this.meting ??= { tijd: 0, som: 0, n: 0 }); m.tijd += dt; m.som += Math.min(dt, 0.1); m.n++;
    if (m.tijd < 2) return;
    const gem = m.som / m.n; this.meting = null;
    if (gem > 1 / (this.klein ? 36 : 45) && this.kwaliteit < 3) { this.kwaliteit = Math.min(3, this.kwaliteit + (gem > 1 / 22 ? 2 : 1)); this.maat(this.b, this.h); }
  }
}
