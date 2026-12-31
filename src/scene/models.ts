// ===== MODELOS 3D LOW-POLY PROCEDURALES (Física Real + Evolución Cavernícola → Humano) =====
// Compuestos de múltiples partes, flat-shading, pivote en la base y caché de materiales.

import * as THREE from 'three';
import { Criatura, TIPOS } from '../sim/types';

export interface LibreriaAssets {
  geos: Record<string, THREE.BufferGeometry>;
  mat: (
    color: number,
    roughness?: number,
    metalness?: number,
    emissive?: number,
    emissiveIntensity?: number,
  ) => THREE.MeshStandardMaterial;
  crearModeloCosa: (tipo: string, nivel?: number, plantaTipo?: string) => THREE.Group;
  crearHumanoide: (s: Criatura) => THREE.Group;
  crearCueva: () => THREE.Group;
  crearTemploBase: () => { grupo: THREE.Group; cristal: THREE.Mesh; orbes: THREE.Mesh[] };
  dispose: () => void;
}

export function crearLibreriaAssets(): LibreriaAssets {
  const matCache = new Map<string, THREE.MeshStandardMaterial>();
  const geos: Record<string, THREE.BufferGeometry> = {
    caja: new THREE.BoxGeometry(1, 1, 1),
    bola: new THREE.IcosahedronGeometry(0.5, 0),
    octa: new THREE.OctahedronGeometry(0.5, 0),
    cono: new THREE.ConeGeometry(0.5, 1, 6),
    cono4: new THREE.ConeGeometry(0.5, 1, 4),
    cil: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
    cil8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
    aro: new THREE.TorusGeometry(0.5, 0.08, 6, 16),
    disco: new THREE.CylinderGeometry(0.5, 0.55, 0.14, 7),
  };

  function mat(
    color: number,
    roughness = 0.78,
    metalness = 0.05,
    emissive = 0,
    emissiveIntensity = 0,
  ): THREE.MeshStandardMaterial {
    const key = `${color}_${roughness.toFixed(2)}_${metalness.toFixed(2)}_${emissive}_${emissiveIntensity.toFixed(2)}`;
    let m = matCache.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color,
        flatShading: true,
        roughness,
        metalness,
        emissive,
        emissiveIntensity,
      });
      matCache.set(key, m);
    }
    return m;
  }

  function parte(
    geoKey: string,
    color: number,
    sx: number,
    sy: number,
    sz: number,
    x = 0,
    y = 0,
    z = 0,
    roughness = 0.78,
    metalness = 0.05,
    brillo = 0,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(
      geos[geoKey],
      mat(color, roughness, metalness, brillo > 0 ? color : 0, brillo),
    );
    mesh.scale.set(sx, sy, sz);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function colorHex(tipo: string): number {
    const c = TIPOS[tipo]?.color ?? [0.5, 0.5, 0.5];
    return new THREE.Color(c[0], c[1], c[2]).getHex();
  }

  function crearModeloSimple(tipo: string, nivel = 0, plantaTipo = 'baya_roja'): THREE.Group {
    const g = new THREE.Group();
    const col = colorHex(tipo);

    switch (tipo) {
      case 'arbusto': {
        g.add(
          parte('cil', 0x6b472b, 0.44, 1.5, 0.44, 0, 0.75, 0, 0.92),
          parte('cil', 0x563922, 0.65, 0.25, 0.65, 0, 0.12, 0, 0.95),
          parte('bola', 0x2e6e36, 2.2, 2.0, 2.1, 0, 2.1, 0, 0.85),
          parte('bola', 0x3b8440, 1.5, 1.3, 1.5, 0.45, 2.55, 0.3, 0.85),
          parte('bola', 0x245a2d, 1.3, 1.2, 1.3, -0.5, 2.3, -0.25, 0.85),
        );
        return g;
      }
      case 'conejo': {
        g.add(
          parte('bola', col, 0.68, 0.56, 0.88, 0, 0.32, 0, 0.9),
          parte('bola', col, 0.42, 0.4, 0.42, 0, 0.6, 0.36, 0.9),
          parte('caja', col, 0.08, 0.44, 0.09, -0.1, 0.95, 0.35, 0.88),
          parte('caja', col, 0.08, 0.44, 0.09, 0.1, 0.95, 0.35, 0.88),
        );
        return g;
      }
      case 'cabra': {
        g.add(
          parte('caja', col, 0.6, 0.58, 1.15, 0, 0.72, 0, 0.88),
          parte('caja', 0x4b4036, 0.15, 0.48, 0.15, -0.2, 0.24, 0.42, 0.9),
          parte('caja', 0x4b4036, 0.15, 0.48, 0.15, 0.2, 0.24, 0.42, 0.9),
          parte('caja', 0x4b4036, 0.15, 0.48, 0.15, -0.2, 0.24, -0.42, 0.9),
          parte('caja', 0x4b4036, 0.15, 0.48, 0.15, 0.2, 0.24, -0.42, 0.9),
          parte('caja', col, 0.4, 0.4, 0.5, 0, 1.1, 0.62, 0.85),
          parte('cono', 0xd8d0c0, 0.1, 0.32, 0.1, -0.13, 1.4, 0.56, 0.65),
          parte('cono', 0xd8d0c0, 0.1, 0.32, 0.1, 0.13, 1.4, 0.56, 0.65),
        );
        return g;
      }
      case 'caballo': {
        g.add(
          parte('caja', col, 0.72, 0.68, 1.65, 0, 1.05, 0, 0.82),
          parte('caja', 0x382516, 0.17, 0.76, 0.17, -0.24, 0.38, 0.58, 0.9),
          parte('caja', 0x382516, 0.17, 0.76, 0.17, 0.24, 0.38, 0.58, 0.9),
          parte('caja', 0x382516, 0.17, 0.76, 0.17, -0.24, 0.38, -0.58, 0.9),
          parte('caja', 0x382516, 0.17, 0.76, 0.17, 0.24, 0.38, -0.58, 0.9),
          parte('caja', col, 0.38, 0.72, 0.42, 0, 1.56, 0.78, 0.8),
          parte('caja', col, 0.4, 0.36, 0.65, 0, 1.82, 1.04, 0.8),
          parte('caja', 0x26180f, 0.16, 0.58, 0.2, 0, 1.6, 0.55, 0.92),
          parte('caja', 0x26180f, 0.16, 0.62, 0.18, 0, 1.0, -0.92, 0.92),
        );
        return g;
      }
      case 'lobo': {
        g.add(
          parte('caja', col, 0.62, 0.58, 1.38, 0, 0.72, 0, 0.88),
          parte('caja', 0x20222a, 0.16, 0.5, 0.16, -0.2, 0.25, 0.48, 0.9),
          parte('caja', 0x20222a, 0.16, 0.5, 0.16, 0.2, 0.25, 0.48, 0.9),
          parte('caja', 0x20222a, 0.16, 0.5, 0.16, -0.2, 0.25, -0.48, 0.9),
          parte('caja', 0x20222a, 0.16, 0.5, 0.16, 0.2, 0.25, -0.48, 0.9),
          parte('caja', col, 0.46, 0.44, 0.56, 0, 1.06, 0.78, 0.85),
          parte('cono', col, 0.16, 0.3, 0.16, -0.14, 1.4, 0.74, 0.85),
          parte('cono', col, 0.16, 0.3, 0.16, 0.14, 1.4, 0.74, 0.85),
          parte('caja', 0xf6b93b, 0.07, 0.07, 0.05, -0.1, 1.12, 1.05, 0.2, 0, 0.7),
          parte('caja', 0xf6b93b, 0.07, 0.07, 0.05, 0.1, 1.12, 1.05, 0.2, 0, 0.7),
        );
        return g;
      }
      case 'fuego': {
        const l1 = parte('caja', 0x5c3a1d, 1.15, 0.18, 0.22, 0, 0.12, 0, 0.95);
        const l2 = parte('caja', 0x4b2e16, 1.15, 0.18, 0.22, 0, 0.12, 0, 0.95);
        l1.rotation.y = 0.6;
        l2.rotation.y = -0.6;
        const brasaMat = new THREE.MeshStandardMaterial({
          color: 0xff6200,
          emissive: 0xff5a00,
          emissiveIntensity: 1.0,
          flatShading: true,
          roughness: 0.35,
        });
        const llama = new THREE.Mesh(geos.cono, brasaMat);
        llama.name = 'brasa';
        llama.scale.set(0.95, 1.5, 0.95);
        llama.position.set(0, 0.78, 0);
        g.add(
          parte('disco', 0x443f3c, 1.45, 1.0, 1.45, 0, 0.07, 0, 0.95),
          l1,
          l2,
          llama,
          parte('cono', 0xffd02b, 0.52, 1.0, 0.52, 0, 0.6, 0.06, 0.3, 0, 1.25),
        );
        return g;
      }
      case 'horno': {
        // Horno cerrado de piedra/arcilla con cámara interior incandescente ('brasa')
        const brasaMat = new THREE.MeshStandardMaterial({
          color: 0x3a1c0e,
          emissive: 0xff5400,
          emissiveIntensity: 0.4,
          flatShading: true,
          roughness: 0.4,
        });
        const brasa = new THREE.Mesh(geos.caja, brasaMat);
        brasa.name = 'brasa';
        brasa.scale.set(0.92, 0.72, 0.65);
        brasa.position.set(0, 0.56, 0.9);
        const aroChim = parte('aro', 0x3a363c, 1.0, 1.0, 1.2, 0, 2.9, -0.1, 0.92);
        aroChim.rotation.x = Math.PI / 2;
        g.add(
          parte('disco', 0x4a4548, 2.7, 2.0, 2.7, 0, 0.14, 0, 0.94),
          parte('bola', 0x625e64, 2.35, 1.85, 2.35, 0, 1.05, 0, 0.92),
          parte('cil', 0x48444a, 0.86, 1.4, 0.86, 0, 2.25, -0.1, 0.9),
          aroChim,
          brasa,
        );
        return g;
      }
      case 'pozo': {
        g.add(
          parte('disco', 0x626770, 2.0, 1.6, 2.0, 0, 0.2, 0, 0.9),
          parte('cil8', 0x2685d6, 1.35, 0.38, 1.35, 0, 0.26, 0, 0.15, 0.25, 0.2),
          parte('caja', 0x5b3b20, 0.16, 1.8, 0.16, -0.82, 0.95, 0, 0.9),
          parte('caja', 0x5b3b20, 0.16, 1.8, 0.16, 0.82, 0.95, 0, 0.9),
          parte('cono4', 0x7c4e2a, 2.4, 0.7, 2.0, 0, 2.05, 0, 0.88),
        );
        return g;
      }
      case 'refugio': {
        const rBase = 1.65 + nivel * 0.26;
        g.add(parte('disco', 0x4e3c28, rBase * 2, 1, rBase * 2, 0, 0.07, 0, 0.96));
        g.add(
          parte(
            'cono',
            nivel >= 2 ? 0x3b6f36 : 0x7a5430,
            rBase * 1.45,
            2.2 + nivel * 0.45,
            rBase * 1.45,
            0,
            1.2 + nivel * 0.2,
            0,
            0.88,
          ),
        );
        if (nivel >= 2) {
          const aro = parte('aro', 0x4d8c37, rBase * 0.9, rBase * 0.9, 1.0, 0, 1.35, 0, 0.85);
          aro.rotation.x = Math.PI / 2;
          g.add(aro);
        }
        return g;
      }
      case 'muro': {
        g.add(
          parte('caja', 0x767a84, 3.6, 1.7, 0.8, 0, 0.85, 0, 0.92),
          parte('caja', 0x5c6068, 0.9, 0.4, 0.9, -1.2, 1.85, 0, 0.92),
          parte('caja', 0x5c6068, 0.9, 0.4, 0.9, 0, 1.85, 0, 0.92),
          parte('caja', 0x5c6068, 0.9, 0.4, 0.9, 1.2, 1.85, 0, 0.92),
        );
        return g;
      }
      case 'tablilla': {
        // Tablilla física grabada con conocimiento real (tuplas MLP + opiniones)
        g.add(
          parte('disco', 0x5f5546, 1.15, 1.2, 0.9, 0, 0.08, 0, 0.94),
          parte('caja', 0xdecda8, 1.05, 1.35, 0.2, 0, 0.78, 0, 0.84),
          parte('caja', 0x7a5c3a, 0.68, 0.07, 0.23, 0, 1.15, 0, 0.9),
          parte('caja', 0x7a5c3a, 0.6, 0.07, 0.23, -0.04, 0.93, 0, 0.9),
          parte('caja', 0x7a5c3a, 0.64, 0.07, 0.23, 0.02, 0.71, 0, 0.9),
          parte('caja', 0x2ea8c4, 0.44, 0.07, 0.24, -0.06, 0.49, 0, 0.35, 0.2, 0.45),
        );
        return g;
      }
      case 'rotor': {
        // Rotor mecánico con eje y aspas giratorias impulsadas por agua/viento/vapor
        const aspas = new THREE.Group();
        aspas.name = 'aspas';
        aspas.position.set(0, 1.85, 0.62);
        for (let i = 0; i < 4; i++) {
          const pala = new THREE.Group();
          pala.rotation.z = (i * Math.PI) / 2;
          pala.add(parte('caja', 0xd8c398, 0.34, 1.45, 0.08, 0, 0.75, 0, 0.82));
          aspas.add(pala);
        }
        const eje = parte('cil', 0x484d57, 0.34, 0.95, 0.34, 0, 1.85, 0.35, 0.45, 0.65);
        eje.rotation.x = Math.PI / 2;
        g.add(
          parte('disco', 0x4c525e, 1.8, 1.5, 1.8, 0, 0.12, 0, 0.9),
          parte('caja', 0x6f553b, 0.72, 2.0, 0.72, 0, 1.05, 0, 0.86),
          eje,
          aspas,
        );
        return g;
      }
      case 'generador': {
        // Generador eléctrico de Faraday (bobina + núcleo + indicador de voltaje 'luz')
        const luzMat = new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 0.2,
          flatShading: true,
          roughness: 0.2,
          metalness: 0.3,
        });
        const luz = new THREE.Mesh(geos.octa, luzMat);
        luz.name = 'luz';
        luz.scale.set(0.46, 0.62, 0.46);
        luz.position.set(0, 1.95, 0);
        const bob1 = parte('aro', 0xd97d3b, 1.05, 1.05, 1.5, 0, 0.92, 0, 0.28, 0.88);
        const bob2 = parte('aro', 0xd97d3b, 1.05, 1.05, 1.5, 0, 1.22, 0, 0.28, 0.88);
        bob1.rotation.x = Math.PI / 2;
        bob2.rotation.x = Math.PI / 2;
        g.add(
          parte('disco', 0x303642, 1.95, 1.5, 1.95, 0, 0.12, 0, 0.72, 0.45),
          parte('cil8', 0x4b5563, 0.82, 1.4, 0.82, 0, 0.88, 0, 0.32, 0.75),
          bob1,
          bob2,
          luz,
        );
        return g;
      }
      case 'nodo_logico': {
        // Nodo booleano físico (AND/OR/NOT/MEM) cuyo cristal brilla según bit 0/1
        const bitMat = new THREE.MeshStandardMaterial({
          color: 0x334155,
          emissive: 0x0ea5e9,
          emissiveIntensity: 0.08,
          flatShading: true,
          roughness: 0.22,
          metalness: 0.35,
        });
        const bitMesh = new THREE.Mesh(geos.octa, bitMat);
        bitMesh.name = 'bitMesh';
        bitMesh.scale.set(0.62, 0.88, 0.62);
        bitMesh.position.set(0, 1.55, 0);
        g.add(
          parte('caja', 0x202735, 1.12, 0.24, 1.12, 0, 0.12, 0, 0.52, 0.55),
          parte('cil', 0x384152, 0.44, 0.92, 0.44, 0, 0.65, 0, 0.45, 0.65),
          bitMesh,
        );
        return g;
      }
      case 'tierra': {
        g.add(
          parte('disco', 0x4a2f1a, 1.8, 1.0, 1.8, 0, 0.06, 0, 0.98),
          parte('caja', 0x3a2312, 1.25, 0.14, 0.22, 0, 0.12, -0.35, 0.98),
          parte('caja', 0x3a2312, 1.25, 0.14, 0.22, 0, 0.12, 0.35, 0.98),
        );
        return g;
      }
      case 'cultivo': {
        const fruitHex = colorHex(plantaTipo);
        g.add(parte('disco', 0x462d19, 1.65, 1.0, 1.65, 0, 0.06, 0, 0.98));
        if (nivel === 0) {
          g.add(
            parte('cil', 0x4d9932, 0.1, 0.48, 0.1, 0, 0.28, 0, 0.8),
            parte('bola', 0x67be3f, 0.36, 0.18, 0.24, 0.14, 0.48, 0, 0.78),
          );
        } else if (nivel === 1) {
          g.add(
            parte('cil', 0x438a2a, 0.14, 0.95, 0.14, 0, 0.52, 0, 0.82),
            parte('bola', 0x4da836, 0.75, 0.52, 0.75, 0, 0.95, 0, 0.8),
          );
        } else {
          g.add(
            parte('cil', 0x3d7d27, 0.18, 1.25, 0.18, 0, 0.65, 0, 0.82),
            parte('bola', 0x3f9630, 1.05, 0.72, 1.05, 0, 1.2, 0, 0.82),
            parte('bola', fruitHex, 0.28, 0.28, 0.28, 0.38, 1.22, 0.25, 0.45),
            parte('bola', fruitHex, 0.28, 0.28, 0.28, -0.35, 1.15, 0.28, 0.45),
          );
        }
        return g;
      }
      case 'pilar_a':
      case 'pilar_b':
      case 'pilar_c': {
        g.add(
          parte('disco', 0x2f3342, 1.5, 1.8, 1.5, 0, 0.13, 0, 0.55, 0.35),
          parte('cil', 0x414658, 0.72, 2.3, 0.72, 0, 1.35, 0, 0.48, 0.4),
          parte('octa', col, 0.78, 1.05, 0.78, 0, 3.0, 0, 0.22, 0.35, 0.85),
        );
        return g;
      }
      case 'mineral_cobre':
      case 'mineral_hierro': {
        g.add(
          parte('bola', 0x5c5e64, 0.88, 0.58, 0.85, 0, 0.26, 0, 0.9),
          parte('octa', col, 0.4, 0.45, 0.38, 0.25, 0.45, 0.16, 0.32, 0.65),
          parte('octa', col, 0.3, 0.34, 0.3, -0.22, 0.38, -0.1, 0.32, 0.65),
        );
        return g;
      }
      case 'cobre':
      case 'hierro':
      case 'acero': {
        g.add(parte('caja', col, 0.68, 0.26, 0.38, 0, 0.14, 0, 0.22, 0.9));
        return g;
      }
      case 'bobina': {
        const aro1 = parte('aro', 0xe0893f, 0.62, 0.62, 1.3, 0, 0.24, 0, 0.24, 0.92);
        const aro2 = parte('aro', 0xe0893f, 0.62, 0.62, 1.3, 0, 0.42, 0, 0.24, 0.92);
        aro1.rotation.x = Math.PI / 2;
        aro2.rotation.x = Math.PI / 2;
        g.add(parte('cil', 0x5c6676, 0.36, 0.56, 0.36, 0, 0.28, 0, 0.3, 0.85), aro1, aro2);
        return g;
      }
      case 'ceramica': {
        g.add(
          parte('disco', col, 0.52, 0.9, 0.52, 0, 0.08, 0, 0.72),
          parte('bola', col, 0.62, 0.64, 0.62, 0, 0.4, 0, 0.68),
          parte('cil', 0x9b5732, 0.34, 0.22, 0.34, 0, 0.72, 0, 0.65),
        );
        return g;
      }
      case 'vidrio': {
        const vMat = new THREE.MeshStandardMaterial({
          color: 0xc2f0fa,
          transparent: true,
          opacity: 0.68,
          roughness: 0.08,
          metalness: 0.25,
          flatShading: true,
        });
        const bloque = new THREE.Mesh(geos.octa, vMat);
        bloque.scale.set(0.68, 0.82, 0.42);
        bloque.position.set(0, 0.44, 0);
        g.add(bloque);
        return g;
      }
      case 'carbon': {
        g.add(
          parte('bola', 0x1b1d22, 0.52, 0.36, 0.48, 0, 0.18, 0, 0.96),
          parte('bola', 0x262830, 0.34, 0.26, 0.32, 0.22, 0.14, 0.16, 0.96),
        );
        return g;
      }
      case 'arena': {
        g.add(parte('cono', col, 1.15, 0.42, 1.15, 0, 0.2, 0, 0.98));
        return g;
      }
      case 'piel_animal': {
        g.add(
          parte('disco', col, 0.96, 0.7, 0.74, 0, 0.08, 0, 0.94),
          parte('caja', 0x453122, 0.58, 0.12, 0.42, 0, 0.12, 0, 0.95),
        );
        return g;
      }
      case 'ropa': {
        g.add(parte('caja', col, 0.56, 0.22, 0.46, 0, 0.14, 0, 0.92));
        return g;
      }
      case 'piedra': {
        g.add(
          parte('bola', col, 0.88, 0.56, 0.84, 0, 0.26, 0, 0.92),
          parte('bola', 0x6f7279, 0.46, 0.36, 0.42, 0.28, 0.2, 0.2, 0.9),
        );
        return g;
      }
      case 'lasca': {
        const hoja = parte('cono4', col, 0.26, 0.92, 0.52, 0, 0.45, 0, 0.32, 0.45);
        hoja.rotation.z = 0.2;
        g.add(hoja);
        return g;
      }
      case 'rama': {
        g.add(parte('caja', col, 0.14, 0.14, 1.25, 0, 0.12, 0, 0.92));
        return g;
      }
      case 'liana': {
        const a1 = parte('aro', col, 0.82, 0.82, 0.9, 0, 0.1, 0, 0.88);
        a1.rotation.x = Math.PI / 2;
        g.add(a1);
        return g;
      }
      case 'hongo': {
        g.add(
          parte('cil', 0xdce2e8, 0.18, 0.52, 0.18, 0, 0.26, 0, 0.82),
          parte('cono', col, 0.78, 0.42, 0.78, 0, 0.68, 0, 0.35, 0.1, 0.72),
        );
        return g;
      }
      case 'cristal': {
        g.add(parte('cono', col, 0.44, 1.15, 0.44, 0, 0.58, 0, 0.18, 0.45, 0.6));
        return g;
      }
      case 'hierba_med': {
        g.add(
          parte('cono', col, 0.35, 0.72, 0.35, -0.14, 0.34, 0, 0.72),
          parte('cono', 0x39d97f, 0.32, 0.62, 0.32, 0.14, 0.3, 0.1, 0.72),
        );
        return g;
      }
      case 'arcilla': {
        g.add(parte('bola', col, 0.72, 0.42, 0.68, 0, 0.2, 0, 0.95));
        return g;
      }
      case 'carne':
      case 'asada': {
        g.add(parte('caja', col, 0.62, 0.32, 0.44, 0, 0.18, 0, tipo === 'asada' ? 0.85 : 0.45));
        return g;
      }
      case 'nuez': {
        g.add(parte('bola', col, 0.48, 0.42, 0.48, 0, 0.22, 0, 0.9));
        return g;
      }
      default: {
        g.add(parte('bola', col, 0.42, 0.42, 0.42, 0, 0.26, 0, 0.45, 0.08));
        return g;
      }
    }
  }

  function crearModeloCosa(tipo: string, nivel = 0, plantaTipo?: string): THREE.Group {
    if (tipo.includes('+')) {
      const [a, b] = tipo.split('+');
      const g = new THREE.Group();
      const ma = crearModeloSimple(a);
      const mb = crearModeloSimple(b);
      mb.position.set(0, 0.42, 0.18);
      mb.scale.setScalar(0.85);
      const nudo = parte('aro', 0x5aa340, 0.34, 0.34, 1, 0, 0.36, 0.08, 0.85);
      g.add(ma, mb, nudo);
      return g;
    }
    return crearModeloSimple(tipo, nivel, plantaTipo);
  }

  /**
   * Morfología evolutiva real:
   * - Gen 1 (cavernícola feo): encorvado, bajo/ancho, vello oscuro espeso, ceño/mandíbula prognata,
   *   brazos largos y cráneo reducido.
   * - Descendientes bajo presión cognitiva y cultura: se yerguen, crecen, pierden vello y prognatismo,
   *   y desarrollan bóveda craneal más amplia.
   */
  function crearHumanoide(s: Criatura): THREE.Group {
    const c = s.cuerpo;
    const hueLinaje = ((s.linaje * 0.17) % 1 + 1) % 1;
    const tunica = new THREE.Color().setHSL(hueLinaje, 0.52, 0.48).getHex();
    const piel = new THREE.Color(0xc48b63).lerp(new THREE.Color(0xdfb08c), c.postura).getHex();
    const colorVello = 0x38281c;
    const colorTaparrabo = c.vello > 0.45 ? 0x4f3825 : 0x343949;

    const largoPierna = 0.68 + c.postura * 0.2;
    const largoBrazo = 0.64 + c.musculatura * 0.22;
    const grosorTorso = 0.62 + c.musculatura * 0.18;
    const profundidadTorso = 0.38 + c.musculatura * 0.14;
    const escalaCraneo = 0.86 + c.craneo * 0.28;
    const anchoHombros = 0.39 + c.musculatura * 0.12;

    const crearMiembro = (x: number, y: number, largo: number, col: number, grosor: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, y, 0);
      pivot.add(parte('caja', col, grosor, largo, grosor, 0, -largo / 2, 0, 0.88));
      return pivot;
    };

    const pi = crearMiembro(-0.18, largoPierna, largoPierna, colorTaparrabo, 0.2 + c.musculatura * 0.04);
    const pd = crearMiembro(0.18, largoPierna, largoPierna, colorTaparrabo, 0.2 + c.musculatura * 0.04);

    // Tronco superior pivotado desde la cadera para reflejar la postura encorvada
    const tronco = new THREE.Group();
    tronco.position.set(0, largoPierna, 0);
    tronco.rotation.x = (1 - c.postura) * 0.36;

    // Brazos siempre color piel humana (nunca brazos de mono peludo)
    const bi = crearMiembro(-anchoHombros, 0.68, largoBrazo, piel, 0.16 + c.musculatura * 0.04);
    const bd = crearMiembro(anchoHombros, 0.68, largoBrazo, piel, 0.16 + c.musculatura * 0.04);

    const mano = new THREE.Group();
    mano.position.set(0, -largoBrazo, 0.08);
    bd.add(mano);

    // Torso: piel + taparrabo/banda cruzada rústica cuando es cavernícola -> túnica moderna al evolucionar
    const esCavernicola = c.vello > 0.45;
    const colorTorso = esCavernicola ? piel : tunica;
    tronco.add(parte('caja', colorTorso, grosorTorso, 0.78, profundidadTorso, 0, 0.4, 0, 0.86));
    tronco.add(parte('caja', esCavernicola ? 0x5c3e24 : 0x262933, grosorTorso + 0.04, 0.16, profundidadTorso + 0.04, 0, 0.12, 0, 0.8));

    // Banda diagonal de piel animal sobre un hombro (aspecto cavernícola clásico, no pelaje de gorila)
    if (esCavernicola) {
      const pielCruzada = parte('caja', 0x6b4a2f, grosorTorso * 0.56, 0.74, profundidadTorso + 0.06, -0.1, 0.44, 0, 0.94);
      pielCruzada.rotation.z = -0.32;
      tronco.add(pielCruzada);
    }

    // Capa / ropa tejida (solo visible cuando fabrica ropa)
    const capa = parte('caja', 0xdfd3bc, grosorTorso + 0.1, 0.54, profundidadTorso + 0.08, 0, 0.44, 0, 0.92);
    capa.visible = s.tieneRopa;
    tronco.add(capa);

    // Cabeza evolutiva (cráneo, cabello, ceño, mandíbula)
    const cabeza = new THREE.Group();
    cabeza.position.set(0, 1.02, (1 - c.postura) * 0.1);
    cabeza.rotation.x = -(1 - c.postura) * 0.2;
    cabeza.scale.setScalar(escalaCraneo);

    cabeza.add(
      parte('bola', piel, 0.52, 0.5, 0.54, 0, 0, 0, 0.76),
      // Ojos
      parte('caja', 0x1a1c22, 0.07, 0.07, 0.05, -0.1, 0.05, 0.23, 0.3),
      parte('caja', 0x1a1c22, 0.07, 0.07, 0.05, 0.1, 0.05, 0.23, 0.3),
    );

    // Cabello (despeinado en cavernícola -> corte más limpio al evolucionar)
    const colPelo = c.vello > 0.5 ? colorVello : 0x2b2420;
    cabeza.add(
      parte('bola', colPelo, 0.53, 0.26 + c.vello * 0.08, 0.5, 0, 0.2, -0.06, 0.94),
    );
    if (c.vello > 0.55) {
      // Barba corta rústica de cavernícola
      cabeza.add(parte('caja', colorVello, 0.32, 0.14, 0.16, 0, -0.17, 0.19, 0.95));
    }
    // Ceño / mandíbula ligeramente más marcados al inicio, suavizándose con la evolución
    if (c.mandibula > 0.35) {
      cabeza.add(
        parte('caja', colPelo, 0.3, 0.05 + c.mandibula * 0.03, 0.12, 0, 0.11, 0.24, 0.9),
      );
    }

    tronco.add(cabeza, bi, bd);

    const marca = new THREE.Mesh(geos.cono4, mat(0xffe14a, 0.25, 0.1, 0xffe14a, 0.9));
    marca.scale.set(0.38, 0.52, 0.38);
    marca.position.set(0, 2.85, 0);
    marca.rotation.x = Math.PI;
    marca.visible = false;

    const senalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      transparent: true,
      opacity: 0.85,
      roughness: 0.3,
    });
    const senalAro = new THREE.Mesh(geos.aro, senalMat);
    senalAro.rotation.x = Math.PI / 2;
    senalAro.position.set(0, 2.35, 0);
    senalAro.visible = false;

    const corona = parte('aro', 0xf6c945, 0.54, 0.54, 0.9, 0, 2.08, 0, 0.25, 0.7, 0.35);
    corona.rotation.x = Math.PI / 2;
    corona.visible = s.aciertosTemplo > 0;

    const monturaGrp = new THREE.Group();
    monturaGrp.visible = false;

    const g = new THREE.Group();
    g.add(tronco, pi, pd, marca, senalAro, corona, monturaGrp);
    g.scale.setScalar(c.estatura);

    g.traverse((o) => {
      o.userData.ser = s.id;
    });
    g.userData = {
      ser: s.id,
      pi,
      pd,
      bi,
      bd,
      mano,
      marca,
      senalAro,
      corona,
      capa,
      monturaGrp,
      monturaTipo: null as string | null,
      tiene: null as string | null,
      fase: 0,
      ax: s.x,
      az: s.z,
      estatura: c.estatura,
    };
    return g;
  }

  function crearCueva() {
    const g = new THREE.Group();
    g.add(
      parte('bola', 0x626b78, 7.6, 5.2, 5.8, 0, 1.4, 0, 0.94),
      parte('bola', 0x76818f, 4.4, 3.6, 4.2, -2.5, 2.2, 1.2, 0.94),
      parte('caja', 0x161920, 3.2, 2.8, 2.4, 0, 1.0, 2.2, 0.98),
    );
    return g;
  }

  function crearTemploBase() {
    const grupo = new THREE.Group();
    grupo.add(
      parte('disco', 0x3b3552, 11.4, 2.2, 11.4, 0, 0.15, 0, 0.75, 0.2),
      parte('disco', 0x4f476d, 8.6, 2.0, 8.6, 0, 0.42, 0, 0.65, 0.25),
      parte('cil8', 0x302b44, 1.8, 1.5, 1.8, 0, 1.1, 0, 0.45, 0.45),
    );
    const aroPiso = new THREE.Mesh(geos.aro, mat(0x9b7cff, 0.25, 0.4, 0x9b7cff, 0.65));
    aroPiso.scale.set(9.2, 9.2, 1.0);
    aroPiso.rotation.x = Math.PI / 2;
    aroPiso.position.y = 0.56;
    grupo.add(aroPiso);

    const cristal = new THREE.Mesh(geos.octa, mat(0xd5a8ff, 0.12, 0.55, 0xaa66ff, 0.85));
    cristal.scale.set(1.5, 2.4, 1.5);
    cristal.position.set(0, 3.6, 0);
    grupo.add(cristal);

    const orbes: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(
        geos.bola,
        new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0xffffff,
          emissiveIntensity: 0.75,
          roughness: 0.25,
          flatShading: true,
        }),
      );
      m.scale.setScalar(0.58);
      m.position.set((i - 1) * 1.15, 5.55, 0);
      grupo.add(m);
      orbes.push(m);
    }

    return { grupo, cristal, orbes };
  }

  function dispose() {
    Object.values(geos).forEach((g) => g.dispose());
    matCache.forEach((m) => m.dispose());
    matCache.clear();
  }

  return {
    geos,
    mat,
    crearModeloCosa,
    crearHumanoide,
    crearCueva,
    crearTemploBase,
    dispose,
  };
}
