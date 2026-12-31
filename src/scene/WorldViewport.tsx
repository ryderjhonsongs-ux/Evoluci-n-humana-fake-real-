// ===== VISOR 3D THREE.JS (Física Real, Termodinámica, Circuitos Lógicos y Evolución) =====

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { alturaTerreno, CUEVA_POS, Mundo, rioX, TEMPLO_POS, TIPOS } from '../sim/world';
import { crearLibreriaAssets } from './models';

interface WorldViewportProps {
  mundoRef: React.MutableRefObject<Mundo>;
  velRef: React.MutableRefObject<number>;
  elegidoRef: React.MutableRefObject<number | null>;
  seguirRef: React.MutableRefObject<boolean>;
  ecoRef: React.MutableRefObject<boolean>;
  panelAbiertoRef: React.MutableRefObject<boolean>;
  onSelect: (id: number) => void;
  onSyncUI: () => void;
}

const COLOR_PILAR = [0xf25c57, 0x429efa, 0xf2c73d];
const MAX_CABLES = 256;
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _camUp = new THREE.Vector3();
const _skyDay = new THREE.Color(0x9bc0e3);
const _skyNight = new THREE.Color(0x0d1428);
const _skyStorm = new THREE.Color(0x3a4658);
const _skyDrought = new THREE.Color(0xc9b489);
const _skyTarget = new THREE.Color();
const _skyCurr = new THREE.Color();
const _dummy = new THREE.Object3D();

function detectarSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function WorldViewport({
  mundoRef,
  velRef,
  elegidoRef,
  seguirRef,
  ecoRef,
  panelAbiertoRef,
  onSelect,
  onSyncUI,
}: WorldViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelect);
  const onSyncUIRef = useRef(onSyncUI);
  onSelectRef.current = onSelect;
  onSyncUIRef.current = onSyncUI;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectarSoftwareGl();
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.55));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = _skyCurr.copy(_skyDay);
    scene.fog = new THREE.FogExp2(0x9bc0e3, 0.0052);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(48, 1, 0.5, 420);
    camera.position.set(2, 36, 48);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = 1.44;
    controls.minDistance = 7;
    controls.maxDistance = 135;
    controls.target.set(2, 0.5, 0);

    const sol = new THREE.DirectionalLight(0xfff1d6, 2.0);
    sol.position.set(28, 56, 24);
    if (!isSoftwareGl) {
      sol.castShadow = true;
      sol.shadow.mapSize.set(1024, 1024);
      sol.shadow.camera.left = -52;
      sol.shadow.camera.right = 52;
      sol.shadow.camera.top = 34;
      sol.shadow.camera.bottom = -34;
      sol.shadow.camera.near = 10;
      sol.shadow.camera.far = 140;
      sol.shadow.bias = -0.0005;
      sol.shadow.normalBias = 0.02;
    }
    scene.add(sol);

    const amb = new THREE.HemisphereLight(0xd9e8ff, 0x3b4933, 0.95);
    scene.add(amb);

    const rim = new THREE.DirectionalLight(0x88b4ff, 0.45);
    rim.position.set(-40, 22, -30);
    scene.add(rim);

    const assets = crearLibreriaAssets();

    // Terreno low-poly con topografía real
    const terrainGeo = new THREE.PlaneGeometry(170, 120, 56, 40);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cTmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = alturaTerreno(x, z);
      pos.setY(i, y);
      const dRio = Math.abs(x - rioX(z));
      if (dRio < 3.4) {
        cTmp.setHex(0xc4b082);
      } else if (x < -15) {
        cTmp.setHex(y > 1.4 ? 0xe6eff6 : 0xcad8e4);
      } else if (x < 15) {
        cTmp.setHex(0x5c8c3c);
      } else {
        cTmp.setHex(0x564775);
      }
      cTmp.offsetHSL(0, 0, Math.sin(x * 0.2 + z * 0.2) * 0.025);
      colors[i * 3] = cTmp.r;
      colors[i * 3 + 1] = cTmp.g;
      colors[i * 3 + 2] = cTmp.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.92,
      metalness: 0.02,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // Río serpenteante translúcido
    const riverGeo = new THREE.PlaneGeometry(5.2, 118, 2, 36);
    riverGeo.rotateX(-Math.PI / 2);
    const rPos = riverGeo.attributes.position;
    for (let i = 0; i < rPos.count; i++) {
      const z = rPos.getZ(i);
      rPos.setX(i, rPos.getX(i) + rioX(z));
      rPos.setY(i, -0.32);
    }
    riverGeo.computeVertexNormals();
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0x2f8be0,
      emissive: 0x164a78,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.82,
      roughness: 0.16,
      metalness: 0.35,
    });
    const riverMesh = new THREE.Mesh(riverGeo, riverMat);
    scene.add(riverMesh);

    // Perímetro natural instanciado
    const borderCount = 96;
    const instPinos = new THREE.InstancedMesh(assets.geos.cono, assets.mat(0xffffff, 0.88), borderCount);
    for (let i = 0; i < borderCount; i++) {
      const sideZ = i % 2 === 0 ? -1 : 1;
      const b = i % 3;
      const x = (b - 1) * 30 + Math.sin(i * 19.3) * 13;
      const z = sideZ * (26 + ((i * 7) % 18) * 1.15);
      const h = 4.2 + ((i * 13) % 7) * 0.7;
      const gy = alturaTerreno(x, z);
      _dummy.position.set(x, gy + h * 0.5, z);
      _dummy.rotation.set(0, i * 0.9, 0);
      _dummy.scale.set(b === 2 ? 2.1 : 3.2, h, b === 2 ? 2.1 : 3.2);
      _dummy.updateMatrix();
      instPinos.setMatrixAt(i, _dummy.matrix);
      cTmp.setHex(b === 0 ? 0x2c564a : b === 1 ? 0x416c2c : 0x9b72f2);
      instPinos.setColorAt(i, cTmp);
    }
    instPinos.instanceMatrix.needsUpdate = true;
    if (instPinos.instanceColor) instPinos.instanceColor.needsUpdate = true;
    instPinos.computeBoundingSphere();
    scene.add(instPinos);

    // Cueva natural en ladera nevada
    const cueva = assets.crearCueva();
    cueva.position.set(CUEVA_POS.x, alturaTerreno(CUEVA_POS.x, CUEVA_POS.z) - 0.2, CUEVA_POS.z);
    cueva.rotation.y = 0.5;
    scene.add(cueva);

    // Templo del Conocimiento
    const temploVisual = assets.crearTemploBase();
    temploVisual.grupo.position.set(TEMPLO_POS.x, alturaTerreno(TEMPLO_POS.x, TEMPLO_POS.z) - 0.1, TEMPLO_POS.z);
    scene.add(temploVisual.grupo);

    // Cables eléctricos / conexiones lógicas reutilizables (zero-GC)
    const wirePos = new Float32Array(MAX_CABLES * 2 * 3);
    const wireCol = new Float32Array(MAX_CABLES * 2 * 3);
    const wireGeo = new THREE.BufferGeometry();
    const wirePosAttr = new THREE.BufferAttribute(wirePos, 3);
    const wireColAttr = new THREE.BufferAttribute(wireCol, 3);
    wirePosAttr.setUsage(THREE.DynamicDrawUsage);
    wireColAttr.setUsage(THREE.DynamicDrawUsage);
    wireGeo.setAttribute('position', wirePosAttr);
    wireGeo.setAttribute('color', wireColAttr);
    wireGeo.setDrawRange(0, 0);
    const wireMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
    });
    const wireLines = new THREE.LineSegments(wireGeo, wireMat);
    wireLines.frustumCulled = false;
    scene.add(wireLines);

    // Sistema de partículas climáticas (lluvia / nieve)
    const rainCount = 320;
    const rainPos = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPos[i * 3] = (Math.random() - 0.5) * 95;
      rainPos[i * 3 + 1] = Math.random() * 28;
      rainPos[i * 3 + 2] = (Math.random() - 0.5) * 58;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.PointsMaterial({
      color: 0xaad4ff,
      size: 0.42,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const rainPoints = new THREE.Points(rainGeo, rainMat);
    rainPoints.visible = false;
    scene.add(rainPoints);

    const vivos = new Map<number, THREE.Group>();
    const objetos = new Map<number, { mesh: THREE.Group; clave: string }>();
    const ondasPool = new Map<number, THREE.Mesh>();

    const onResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);
    onResize();

    const onLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', onLost);

    let pointerDown: [number, number] | null = null;
    const onPointerDown = (e: PointerEvent) => {
      pointerDown = [e.clientX, e.clientY];
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDown || Math.hypot(e.clientX - pointerDown[0], e.clientY - pointerDown[1]) > 9) return;
      const rect = renderer.domElement.getBoundingClientRect();
      let mejorId: number | null = null;
      let mejorDist = 48;
      for (const [id, g] of vivos) {
        _vecA.set(g.position.x, g.position.y + 1.35, g.position.z).project(camera);
        const sx = ((_vecA.x + 1) / 2) * rect.width + rect.left;
        const sy = ((1 - _vecA.y) / 2) * rect.height + rect.top;
        const d = Math.hypot(sx - e.clientX, sy - e.clientY);
        if (d < mejorDist) {
          mejorDist = d;
          mejorId = id;
        }
      }
      if (mejorId !== null) onSelectRef.current(mejorId);
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    if (!isSoftwareGl) renderer.compile(scene, camera);

    const reloj = new THREE.Clock();
    let restoSim = 0;
    let timerUI = 0;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function sincronizarEscena(dtAnim: number, tiempoNow: number) {
      const mundo = mundoRef.current;

      // 1. Objetos, termodinámica, energía y nodos lógicos
      const idsCosas = new Set<number>();
      const mapaPorId = new Map<number, (typeof mundo.cosas)[number]>();
      for (const c of mundo.cosas) {
        idsCosas.add(c.id);
        mapaPorId.set(c.id, c);
        const clave = `${c.tipo}|${c.nivel ?? 0}|${c.plantaTipo ?? ''}`;
        let entry = objetos.get(c.id);
        if (!entry || entry.clave !== clave) {
          if (entry) scene.remove(entry.mesh);
          const mesh = assets.crearModeloCosa(c.tipo, c.nivel ?? 0, c.plantaTipo);
          scene.add(mesh);
          entry = { mesh, clave };
          objetos.set(c.id, entry);
        }
        const gy = alturaTerreno(c.x, c.z);
        entry.mesh.position.set(c.x, gy, c.z);

        if (TIPOS[c.tipo]?.animal) {
          entry.mesh.rotation.y = c.dir;
        } else if (c.tipo === 'fuego') {
          const parpadeo = 0.88 + Math.sin(tiempoNow * 0.015 + c.id) * 0.14;
          entry.mesh.scale.set(parpadeo, 0.84 + Math.cos(tiempoNow * 0.02 + c.id) * 0.18, parpadeo);
          const brasa = entry.mesh.getObjectByName('brasa') as THREE.Mesh | undefined;
          if (brasa && brasa.material instanceof THREE.MeshStandardMaterial) {
            brasa.material.emissiveIntensity = 0.55 + Math.min(1.1, c.temp / 750);
          }
        } else if (c.tipo === 'horno') {
          const brasa = entry.mesh.getObjectByName('brasa') as THREE.Mesh | undefined;
          if (brasa && brasa.material instanceof THREE.MeshStandardMaterial) {
            const calorNorm = Math.max(0, Math.min(1, c.temp / 1380));
            brasa.material.emissiveIntensity = 0.1 + calorNorm * 1.9;
            brasa.material.color.setRGB(0.24 + calorNorm * 0.76, 0.12 + calorNorm * 0.36, 0.08);
          }
        } else if (c.tipo === 'rotor') {
          const aspas = entry.mesh.getObjectByName('aspas');
          if (aspas) aspas.rotation.z += dtAnim * (0.25 + (c.torque ?? 0) * 5.2);
        } else if (c.tipo === 'generador') {
          const luz = entry.mesh.getObjectByName('luz') as THREE.Mesh | undefined;
          if (luz && luz.material instanceof THREE.MeshStandardMaterial) {
            const v = Math.max(0, Math.min(1, c.voltaje ?? 0));
            luz.material.emissiveIntensity = 0.08 + v * 1.65;
            luz.material.color.setHex(v > 0.2 ? 0x38bdf8 : 0x475569);
          }
        } else if (c.tipo === 'nodo_logico') {
          const bitMesh = entry.mesh.getObjectByName('bitMesh') as THREE.Mesh | undefined;
          if (bitMesh && bitMesh.material instanceof THREE.MeshStandardMaterial) {
            const on = c.bit === 1;
            const volt = c.voltaje ?? 0;
            if (on) {
              bitMesh.material.color.setHex(0x2dd4bf);
              bitMesh.material.emissive.setHex(0x14b8a6);
              bitMesh.material.emissiveIntensity = 1.25;
            } else if (volt > 0.1) {
              bitMesh.material.color.setHex(0x38bdf8);
              bitMesh.material.emissive.setHex(0x0284c7);
              bitMesh.material.emissiveIntensity = 0.45;
            } else {
              bitMesh.material.color.setHex(0x334155);
              bitMesh.material.emissive.setHex(0x0f172a);
              bitMesh.material.emissiveIntensity = 0.05;
            }
          }
        }
      }
      for (const [id, entry] of objetos) {
        if (!idsCosas.has(id)) {
          scene.remove(entry.mesh);
          objetos.delete(id);
        }
      }

      // 2. Renderizado de cables físicos entre nodos lógicos y generadores
      let segCount = 0;
      for (const c of mundo.cosas) {
        if (!c.conexiones || c.conexiones.length === 0) continue;
        const gy1 = alturaTerreno(c.x, c.z) + (c.tipo === 'nodo_logico' ? 1.4 : 1.15);
        for (const targetId of c.conexiones) {
          if (segCount >= MAX_CABLES) break;
          const dest = mapaPorId.get(targetId);
          if (!dest) continue;
          const gy2 = alturaTerreno(dest.x, dest.z) + (dest.tipo === 'nodo_logico' ? 1.4 : 1.15);
          const idx = segCount * 6;
          wirePos[idx] = c.x;
          wirePos[idx + 1] = gy1;
          wirePos[idx + 2] = c.z;
          wirePos[idx + 3] = dest.x;
          wirePos[idx + 4] = gy2;
          wirePos[idx + 5] = dest.z;
          const active = c.bit === 1 || dest.bit === 1;
          const powered = (c.voltaje ?? 0) > 0.1 || (dest.voltaje ?? 0) > 0.1;
          const r = active ? 0.18 : powered ? 0.22 : 0.28;
          const gr = active ? 0.96 : powered ? 0.72 : 0.34;
          const b = active ? 0.8 : powered ? 0.98 : 0.42;
          wireCol[idx] = r;
          wireCol[idx + 1] = gr;
          wireCol[idx + 2] = b;
          wireCol[idx + 3] = r;
          wireCol[idx + 4] = gr;
          wireCol[idx + 5] = b;
          segCount++;
        }
      }
      wireGeo.setDrawRange(0, segCount * 2);
      if (segCount > 0) {
        wirePosAttr.needsUpdate = true;
        wireColAttr.needsUpdate = true;
      }

      // 3. Templo del Conocimiento
      temploVisual.cristal.rotation.y += dtAnim * 0.9;
      temploVisual.cristal.position.y = 3.6 + Math.sin(tiempoNow * 0.0022) * 0.25;
      for (let i = 0; i < 3; i++) {
        const m = temploVisual.orbes[i];
        const matOrbe = m.material as THREE.MeshStandardMaterial;
        const hex = COLOR_PILAR[mundo.templo.secuencia[i] ?? 0];
        matOrbe.color.setHex(hex);
        matOrbe.emissive.setHex(hex);
      }

      // 4. Ondas de lenguaje
      const idsSenales = new Set<number>();
      for (const sn of mundo.senales) {
        idsSenales.add(sn.id);
        let ring = ondasPool.get(sn.id);
        if (!ring) {
          const rMat = new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(sn.hue, 0.85, 0.6),
            transparent: true,
            opacity: 0.72,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          ring = new THREE.Mesh(assets.geos.aro, rMat);
          ring.rotation.x = Math.PI / 2;
          scene.add(ring);
          ondasPool.set(sn.id, ring);
        }
        const prog = sn.vida / sn.maxVida;
        const radio = 0.8 + prog * 11;
        ring.scale.set(radio, radio, 1);
        ring.position.set(sn.x, alturaTerreno(sn.x, sn.z) + 0.25, sn.z);
        (ring.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - prog) * 0.68);
      }
      for (const [id, ring] of ondasPool) {
        if (!idsSenales.has(id)) {
          scene.remove(ring);
          (ring.material as THREE.Material).dispose();
          ondasPool.delete(id);
        }
      }

      // 5. Clima dinámico (lluvia / nieve)
      const clima = mundo.clima;
      if (clima === 'lluvia' || clima === 'tormenta' || clima === 'nieve') {
        rainPoints.visible = true;
        rainMat.color.setHex(clima === 'nieve' ? 0xf2f6fa : 0x99ccff);
        rainMat.size = clima === 'nieve' ? 0.55 : 0.36;
        const speed = clima === 'nieve' ? 4.5 : clima === 'tormenta' ? 22 : 14;
        const attr = rainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < rainCount; i++) {
          let y = attr.getY(i) - speed * dtAnim;
          if (y < 0) y = 26;
          attr.setY(i, y);
        }
        attr.needsUpdate = true;
      } else {
        rainPoints.visible = false;
      }

      // 6. Criaturas (morfología cavernícola → humano moderno)
      const idsSeres = new Set<number>();
      for (const s of mundo.seres) {
        idsSeres.add(s.id);
        let g = vivos.get(s.id);
        if (!g) {
          g = assets.crearHumanoide(s);
          vivos.set(s.id, g);
          scene.add(g);
        }
        const u = g.userData;
        const mov = Math.hypot(s.x - u.ax, s.z - u.az);
        u.ax = s.x;
        u.az = s.z;
        if (mov > 0.002) u.fase += dtAnim * 9.5;
        const paso = mov > 0.002 ? Math.sin(u.fase) * 0.72 : 0;
        u.pi.rotation.x = s.montura ? 0.6 : paso;
        u.pd.rotation.x = s.montura ? 0.6 : -paso;
        u.bi.rotation.x = -paso * 0.8;
        u.bd.rotation.x = mov <= 0.002 && s.plan?.listo ? -1.25 + Math.sin(tiempoNow * 0.011) * 0.45 : paso * 0.8;

        const gy = alturaTerreno(s.x, s.z);
        const yOffset = s.montura ? 0.55 : 0;
        g.position.set(s.x, gy + yOffset, s.z);
        g.rotation.y = s.dir;
        const edadEsc = s.edad < 30 ? 0.72 : 1.0;
        g.scale.setScalar((u.estatura as number) * edadEsc);
        u.marca.visible = s.id === elegidoRef.current;
        u.corona.visible = s.aciertosTemplo > 0;
        u.capa.visible = s.tieneRopa;

        if (u.monturaTipo !== s.montura) {
          u.monturaGrp.clear();
          if (s.montura) {
            const mm = assets.crearModeloCosa(s.montura);
            mm.position.set(0, -0.55, 0);
            u.monturaGrp.add(mm);
            u.monturaGrp.visible = true;
          } else {
            u.monturaGrp.visible = false;
          }
          u.monturaTipo = s.montura;
        }

        if (s.senalActiva) {
          u.senalAro.visible = true;
          const mS = u.senalAro.material as THREE.MeshStandardMaterial;
          mS.color.setHSL(s.senalActiva.hue, 0.9, 0.6);
          mS.emissive.setHSL(s.senalActiva.hue, 0.9, 0.55);
          mS.opacity = Math.min(1, s.senalActiva.tiempo * 0.7);
          const esc = 0.75 + (2.2 - s.senalActiva.tiempo) * 0.35;
          u.senalAro.scale.set(esc, esc, 1);
        } else {
          u.senalAro.visible = false;
        }

        if (u.tiene !== s.mano) {
          u.mano.clear();
          if (s.mano) u.mano.add(assets.crearModeloCosa(s.mano));
          u.tiene = s.mano;
        }
      }
      for (const [id, g] of vivos) {
        if (!idsSeres.has(id)) {
          scene.remove(g);
          vivos.delete(id);
        }
      }
    }

    let timerRenderTurbo = 0;
    const tick = () => {
      if (disposed) return;
      const rawDt = Math.min(reloj.getDelta(), 0.05);
      const mundo = mundoRef.current;
      const vel = velRef.current;
      const esEco = ecoRef.current;
      const esTurbo = vel >= 500;
      mundo.maxPobAdaptativo = esEco ? 16 : 24;
      const presupuestoMs = esEco ? 10 : esTurbo ? 58 : vel >= 100 ? 34 : 26;

      restoSim += rawDt * vel;
      const inicioMs = performance.now();
      while (restoSim > 0) {
        const d = Math.min(restoSim, 0.14);
        mundo.paso(d);
        restoSim -= d;
        if (performance.now() - inicioMs > presupuestoMs) {
          restoSim = 0;
          break;
        }
      }

      timerRenderTurbo += rawDt;
      const debeDibujar = !esTurbo || timerRenderTurbo >= 0.45;
      if (debeDibujar) {
        timerRenderTurbo = 0;
        const now = performance.now();
        sincronizarEscena(rawDt * Math.min(Math.max(vel, 1), 3), now);

        // Ciclo día/noche + color según clima
        const esDia = (mundo.t % 120) <= 80;
        const targetInt = esDia ? (mundo.clima === 'tormenta' ? 1.0 : 2.0) : 0.48;
        sol.intensity = THREE.MathUtils.damp(sol.intensity, targetInt, 2.2, rawDt);
        amb.intensity = THREE.MathUtils.damp(amb.intensity, esDia ? 0.95 : 0.48, 2.2, rawDt);
        if (!esDia) _skyTarget.copy(_skyNight);
        else if (mundo.clima === 'tormenta' || mundo.clima === 'lluvia') _skyTarget.copy(_skyStorm);
        else if (mundo.clima === 'sequia') _skyTarget.copy(_skyDrought);
        else _skyTarget.copy(_skyDay);
        _skyCurr.lerp(_skyTarget, Math.min(1, rawDt * 1.4));
        scene.background = _skyCurr;
        if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(_skyCurr);

        // Seguimiento suave desplazado arriba cuando el panel inferior está abierto
        const selId = elegidoRef.current;
        if (seguirRef.current && selId !== null) {
          const s = mundo.seres.find((x) => x.id === selId);
          if (s) {
            _vecA.set(s.x, alturaTerreno(s.x, s.z) + 1.0, s.z);
            if (panelAbiertoRef.current) {
              const esMovil = container.clientWidth < 640;
              const distCam = camera.position.distanceTo(controls.target);
              const medioAlto = distCam * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
              const shift = medioAlto * (esMovil ? 0.44 : 0.28);
              _camUp.set(0, 1, 0).applyQuaternion(camera.quaternion);
              _vecA.addScaledVector(_camUp, -shift);
            }
            _vecB.subVectors(_vecA, controls.target).multiplyScalar(1 - Math.exp(-6 * rawDt));
            controls.target.add(_vecB);
            camera.position.add(_vecB);
          }
        }

        controls.update();
        renderer.render(scene, camera);
      }

      timerUI += rawDt;
      if (timerUI > (esTurbo ? 0.35 : 0.55)) {
        timerUI = 0;
        onSyncUIRef.current();
      }

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    sincronizarEscena(0.016, performance.now());
    renderer.render(scene, camera);
    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      terrainGeo.dispose();
      terrainMat.dispose();
      riverGeo.dispose();
      riverMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      envTex.dispose();
      assets.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
    };
  }, [mundoRef, velRef, elegidoRef, seguirRef, ecoRef, panelAbiertoRef]);

  return <div ref={mountRef} className="w-full h-full relative" />;
}
