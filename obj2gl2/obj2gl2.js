import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);

function Material() {
  this.name = null;
  this.ambientR = 0; this.ambientG = 0; this.ambientB = 0; // Ka
  this.diffuseR = 0; this.diffuseG = 0; this.diffuseB = 0; // Kd
  this.specularR = 0; this.specularG = 0; this.specularB = 0; // Ks
  this.emissionR = 0; this.emissionG = 0; this.emissionB = 0; // Ke
  this.shininess = 0; // Ns
}
function ObjMtl() {
  this.coord = []; // number[] ... ローカル頂点（グローバル時は空）
  this.color = [];
  this.map = [];
  this.mapSize = 0;
  this.normal = [];
  this.normalSize = 0;
  this.coordIndex = []; // number[]
  this.mapIndex = [];
  this.normalIndex = [];
  this.materialName = null;
  this.materialAmbientR = 0; this.materialAmbientG = 0; this.materialAmbientB = 0;
  this.materialDiffuseR = 0; this.materialDiffuseG = 0; this.materialDiffuseB = 0;
  this.materialEmissionR = 0; this.materialEmissionG = 0; this.materialEmissionB = 0;
  this.materialSpecularR = 0; this.materialSpecularG = 0; this.materialSpecularB = 0;
  this.materialShininess = 0;
  this.colorR = 1; this.colorG = 1; this.colorB = 1;
}

function f(value, scale, keta, stringF) {
  let v = Number(value) * scale;
  let tmp = v.toFixed(keta);
  let j = -1;
  for (let i = 0; i < tmp.length; i++) {
    if (tmp[i] === '.') {
      j = i;
    } else if (j >= 0 && tmp[i] !== '0') {
      j = i + 1;
    }
  }
  if (j >= 0) {
    tmp = tmp.slice(0, j);
  }
  if (stringF === 1) {
    if (tmp[0] === '-' && tmp[1] === '0') {
      tmp = '-' + tmp.slice(2);
      if (tmp.length <= 1 || tmp === '-') return '';
      if (tmp[1] === '.') return tmp.slice(1);
      return tmp.slice(1);
    }
    if (tmp[0] === '0') {
      return tmp.slice(1);
    }
  } else if (tmp[0] === '-' && tmp[1] === '0' && tmp.length === 2) {
    return tmp.slice(1);
  }
  return tmp;
}

function printBc(val, stringF) {
  if (stringF === 1 && val === 0) return ',';
  return `${val},`;
}

function groupIndexPrefix(useGlobal, stringF) {
  if (useGlobal) {
    return stringF === 1 ? ',' : '0,';
  }
  return null;
}

/**
 * OBJをGL形式文字列に変換
 */
export function convertObjToGl(options) {
  const {
    objFile,
    keta,
    scale = 1,
    ambient,
    diffuse,
    optimizeLevel = 0,
    debug = false,
    enter = false,
    stringMode = false,
  } = options;

  const stringF = stringMode ? 1 : 0;
  const enterF = enter ? 1 : 0;

  // OBJ/MTL読み込み
  const dir = path.dirname(objFile);
  const content = fs.readFileSync(objFile, 'utf8');
  const materials = new Map();
  const meshes = [];
  let currentMesh = null;
  let currentMaterial = null;
  let currentPart = null;

  function ensureMesh() {
    if (!currentMesh) {
      currentMesh = {
        vertices: [],
        colors: [],
        uvs: [],
        normals: [],
        parts: [],
      };
      meshes.push(currentMesh);
    }
    return currentMesh;
  }

  function ensurePart(materialName) {
    const mesh = ensureMesh();
    const mat = materials.get(materialName);
    currentPart = new ObjMtl();
    currentPart.materialName = materialName;
    if (mat) {
      currentPart.materialAmbientR = mat.ambientR;
      currentPart.materialAmbientG = mat.ambientG;
      currentPart.materialAmbientB = mat.ambientB;
      currentPart.materialDiffuseR = mat.diffuseR;
      currentPart.materialDiffuseG = mat.diffuseG;
      currentPart.materialDiffuseB = mat.diffuseB;
      currentPart.materialEmissionR = mat.emissionR;
      currentPart.materialEmissionG = mat.emissionG;
      currentPart.materialEmissionB = mat.emissionB;
      currentPart.materialSpecularR = mat.specularR;
      currentPart.materialSpecularG = mat.specularG;
      currentPart.materialSpecularB = mat.specularB;
      currentPart.materialShininess = mat.shininess;
      if (diffuse !== 0) {
        currentPart.colorR = currentPart.materialDiffuseR / diffuse;
        currentPart.colorG = currentPart.materialDiffuseG / diffuse;
        currentPart.colorB = currentPart.materialDiffuseB / diffuse;
      }
      if (ambient !== 0) {
        currentPart.colorR = currentPart.materialAmbientR / ambient;
        currentPart.colorG = currentPart.materialAmbientG / ambient;
        currentPart.colorB = currentPart.materialAmbientB / ambient;
      }
    }
    mesh.parts.push(currentPart);
  }

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line === '' || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const tag = parts[0];

    if (tag === 'mtllib') {
      const mtlFile = parts.slice(1).join(' ');
      const mtlPath = path.join(dir, mtlFile);
      if (fs.existsSync(mtlPath)) {
        let mtlCurrent = null;
        for (const mtlLine of fs.readFileSync(mtlPath, 'utf8').split(/\r?\n/)) {
          const ml = mtlLine.trim();
          if (ml === '' || ml.startsWith('#')) continue;
          const mp = ml.split(/\s+/);
          const mtag = mp[0];
          if (mtag === 'newmtl') {
            mtlCurrent = new Material();
            mtlCurrent.name = mp[1];
            materials.set(mtlCurrent.name, mtlCurrent);
          } else if (mtlCurrent) {
            if (mtag === 'Ka') {
              mtlCurrent.ambientR = parseFloat(mp[1]);
              mtlCurrent.ambientG = parseFloat(mp[2]);
              mtlCurrent.ambientB = parseFloat(mp[3]);
            } else if (mtag === 'Kd') {
              mtlCurrent.diffuseR = parseFloat(mp[1]);
              mtlCurrent.diffuseG = parseFloat(mp[2]);
              mtlCurrent.diffuseB = parseFloat(mp[3]);
            } else if (mtag === 'Ks') {
              mtlCurrent.specularR = parseFloat(mp[1]);
              mtlCurrent.specularG = parseFloat(mp[2]);
              mtlCurrent.specularB = parseFloat(mp[3]);
            } else if (mtag === 'Ke') {
              mtlCurrent.emissionR = parseFloat(mp[1]);
              mtlCurrent.emissionG = parseFloat(mp[2]);
              mtlCurrent.emissionB = parseFloat(mp[3]);
            } else if (mtag === 'Ns') {
              mtlCurrent.shininess = parseFloat(mp[1]);
            }
          }
        }
      }
    } else if (tag === 'o' || tag === 'g') {
      currentMesh = null;
      currentPart = null;
      currentMaterial = null;
    } else if (tag === 'usemtl') {
      currentMaterial = parts[1];
      ensurePart(currentMaterial);
    } else if (tag === 'v') {
      ensureMesh().vertices.push(parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3]));
    } else if (tag === 'vn') {
      ensureMesh().normals.push(parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3]));
    } else if (tag === 'vt') {
      ensureMesh().uvs.push(parseFloat(parts[1]), parseFloat(parts[2]));
    } else if (tag === 'f') {
      if (!currentPart) {
        ensurePart(currentMaterial);
      }
      const mesh = ensureMesh();
      const vCount = mesh.vertices.length / 3;
      const vtCount = mesh.uvs.length / 2;
      const vnCount = mesh.normals.length / 3;
      const hasUv = mesh.uvs.length > 0;
      const hasNormal = mesh.normals.length > 0;
      const corners = parts.slice(1).map((token) => {
        const resolveIndex = (index, count) => (index < 0 ? count + index + 1 : index);
        const seg = token.split('/');
        const vi = resolveIndex(parseInt(seg[0], 10), vCount);
        let ti = null;
        let ni = null;
        if (seg.length > 1 && seg[1] !== '') {
          ti = resolveIndex(parseInt(seg[1], 10), vtCount);
        }
        if (seg.length > 2 && seg[2] !== '') {
          ni = resolveIndex(parseInt(seg[2], 10), vnCount);
        }
        return { vi, ti, ni };
      });
      for (let j = 0; j < corners.length; j++) {
        const idx = corners[j].vi;
        currentPart.coordIndex.push(j + 1 === corners.length ? -idx : idx);
        if (hasUv && corners[j].ti != null) {
          currentPart.mapIndex.push(corners[j].ti);
        }
        if (hasNormal && corners[j].ni != null) {
          currentPart.normalIndex.push(corners[j].ni);
        }
      }
    }
  }

  // シーン構築
  const useGlobal = meshes.length === 1;
  const gCoord = [];
  const gColor = [];
  const gMap = [];
  const gNormal = [];
  const objects = [];

  for (let mi = 0; mi < meshes.length; mi++) {
    const mesh = meshes[mi];
    const meshUseGlobal = useGlobal && mi === 0;

    if (meshUseGlobal && mi === 0) {
      gCoord.push(...mesh.vertices);
      gColor.push(...mesh.colors);
      gMap.push(...mesh.uvs);
      gNormal.push(...mesh.normals);
    }

    for (const part of mesh.parts) {
      const obj = new ObjMtl();
      obj.coordIndex = part.coordIndex.slice();
      obj.mapIndex = part.mapIndex.slice();
      obj.normalIndex = part.normalIndex.slice();
      obj.materialName = part.materialName;
      obj.materialAmbientR = part.materialAmbientR;
      obj.materialAmbientG = part.materialAmbientG;
      obj.materialAmbientB = part.materialAmbientB;
      obj.materialDiffuseR = part.materialDiffuseR;
      obj.materialDiffuseG = part.materialDiffuseG;
      obj.materialDiffuseB = part.materialDiffuseB;
      obj.materialEmissionR = part.materialEmissionR;
      obj.materialEmissionG = part.materialEmissionG;
      obj.materialEmissionB = part.materialEmissionB;
      obj.materialSpecularR = part.materialSpecularR;
      obj.materialSpecularG = part.materialSpecularG;
      obj.materialSpecularB = part.materialSpecularB;
      obj.materialShininess = part.materialShininess;
      obj.colorR = part.colorR;
      obj.colorG = part.colorG;
      obj.colorB = part.colorB;

      if (!meshUseGlobal) {
        obj.coord.push(...mesh.vertices);
        obj.color.push(...mesh.colors);
        obj.map.push(...mesh.uvs);
        obj.normal.push(...mesh.normals);
      }

      objects.push(obj);
    }
  }

  if (gMap.length > 0 && gCoord.length > 0) {
    const newSize = (gCoord.length / 3) * 2;
    const tmpMap = new Array(newSize).fill(0);
    for (const obj of objects) {
      for (let j = 0; j < obj.coordIndex.length; j++) {
        const srcIndex = obj.mapIndex[j] - 1;
        const dstIndex = Math.abs(obj.coordIndex[j]) - 1;
        tmpMap[dstIndex * 2    ] = gMap[srcIndex * 2    ];
        tmpMap[dstIndex * 2 + 1] = gMap[srcIndex * 2 + 1];
      }
    }
    gMap.length = 0;
    gMap.push(...tmpMap);
  }

  if (gNormal.length > 0 && gCoord.length > 0) {
    const newSize = (gCoord.length / 3) * 3;
    const tmpNormal = new Array(newSize).fill(0);
    for (const obj of objects) {
      for (let j = 0; j < obj.coordIndex.length; j++) {
        const srcIndex = obj.normalIndex[j] - 1;
        const dstIndex = Math.abs(obj.coordIndex[j]) - 1;
        tmpNormal[dstIndex * 3    ] = gNormal[srcIndex * 3    ];
        tmpNormal[dstIndex * 3 + 1] = gNormal[srcIndex * 3 + 1];
        tmpNormal[dstIndex * 3 + 2] = gNormal[srcIndex * 3 + 2];
      }
    }
    gNormal.length = 0;
    gNormal.push(...tmpNormal);
  }

  for (let i = 0; i < objects.length; i++) {
    const obj = objects[i];
    if (obj.map.length === 0) continue;
    let coordOffset = 0;
    let mapOffset = 0;
    for (let j = i - 1; j >= 0; j--) {
      coordOffset += objects[j].coord.length / 3;
      mapOffset += objects[j].map.length / 2;
    }
    const tmpSize = (obj.coord.length / 3) * 2;
    const tmpMap = new Array(tmpSize).fill(0);
    for (let j = 0; j < obj.coordIndex.length; j++) {
      const srcIndex = obj.mapIndex[j] - 1 - mapOffset;
      const dstIndex = Math.abs(obj.coordIndex[j]) - 1 - coordOffset;
      tmpMap[dstIndex * 2    ] = obj.map[srcIndex * 2    ];
      tmpMap[dstIndex * 2 + 1] = obj.map[srcIndex * 2 + 1];
    }
    obj.map = tmpMap;
    obj.mapSize = tmpSize;
  }
  for (const obj of objects) {
    if (obj.map.length > 0) {
      obj.mapSize = (obj.coord.length / 3) * 2;
    }
  }

  for (let i = 0; i < objects.length; i++) {
    const obj = objects[i];
    if (obj.normal.length === 0) continue;
    let coordOffset = 0;
    let normalOffset = 0;
    for (let j = i - 1; j >= 0; j--) {
      coordOffset += objects[j].coord.length / 3;
      normalOffset += objects[j].normal.length / 3;
    }
    const tmpSize = (obj.coord.length / 3) * 3;
    const tmpNormal = new Array(tmpSize).fill(0);
    for (let j = 0; j < obj.coordIndex.length; j++) {
      const srcIndex = obj.normalIndex[j] - 1 - normalOffset;
      const dstIndex = Math.abs(obj.coordIndex[j]) - 1 - coordOffset;
      tmpNormal[dstIndex * 3] = obj.normal[srcIndex * 3];
      tmpNormal[dstIndex * 3 + 1] = obj.normal[srcIndex * 3 + 1];
      tmpNormal[dstIndex * 3 + 2] = obj.normal[srcIndex * 3 + 2];
    }
    obj.normal = tmpNormal;
    obj.normalSize = tmpSize;
  }
  for (const obj of objects) {
    if (obj.normal.length > 0) {
      obj.normalSize = (obj.coord.length / 3) * 3;
    }
  }

  const triNumRef = { value: 0 };
  const strips = [];
  for (let i = 0; i < objects.length; i++) {
    let coordOffset = 0;
    for (let j = i - 1; j >= 0; j--) {
      coordOffset += objects[j].coord.length / 3;
    }
    const strip = { data: [] };
    const coordIndex = objects[i].coordIndex;
    const coordIndexSize = coordIndex.length;

    if (optimizeLevel === 0) {
      let si = 0;
      let lastIndex = -1;
      let lastVertex = -1;
      let nextReverse = 0;
      while (si < coordIndexSize) {
        if (lastIndex >= 0) {
          strip.data.push(lastIndex);
          strip.data.push(coordIndex[si] - 1 - coordOffset);
        }
        if (coordIndex[si + 2] < 0) {
          if (lastVertex === 4 && nextReverse === 1) {
            lastIndex =  coordIndex[si    ] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex = -coordIndex[si + 2] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 1] - 1 - coordOffset; strip.data.push(lastIndex);
            si += 3;
            nextReverse = 0;
          } else if (lastVertex === 3 && nextReverse === 1) {
            lastIndex =  coordIndex[si    ] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex = -coordIndex[si + 2] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 1] - 1 - coordOffset; strip.data.push(lastIndex);
            si += 3;
            nextReverse = 0;
          } else {
            lastIndex =  coordIndex[si    ] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 1] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex = -coordIndex[si + 2] - 1 - coordOffset; strip.data.push(lastIndex);
            si += 3;
            nextReverse = 1;
          }
          triNumRef.value++;
          lastVertex = 3;
        } else {
          if (lastVertex === 4 && nextReverse === 1) {
            lastIndex =  coordIndex[si    ] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex = -coordIndex[si + 3] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 1] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 2] - 1 - coordOffset; strip.data.push(lastIndex);
            si += 4;
            nextReverse = 1;
          } else if (lastVertex === 3 && nextReverse === 1) {
            lastIndex =  coordIndex[si    ] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex = -coordIndex[si + 3] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 1] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 2] - 1 - coordOffset; strip.data.push(lastIndex);
            si += 4;
            nextReverse = 1;
          } else {
            lastIndex =  coordIndex[si    ] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 1] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex = -coordIndex[si + 3] - 1 - coordOffset; strip.data.push(lastIndex);
            lastIndex =  coordIndex[si + 2] - 1 - coordOffset; strip.data.push(lastIndex);
            si += 4;
            nextReverse = 0;
          }
          triNumRef.value += 2;
          lastVertex = 4;
        }
      }
    } else {
      let num = 0;
      let si = 0;
      while (si < coordIndexSize) {
        if (coordIndex[si + 2] < 0) {
          num++;
          si += 3;
        } else {
          num += 2;
          si += 4;
        }
      }

      const triangles = [];
      si = 0;
      while (si < coordIndexSize) {
        if (coordIndex[si + 2] < 0) {
          triangles.push({
            a:  coordIndex[si    ] - 1 - coordOffset,
            b:  coordIndex[si + 1] - 1 - coordOffset,
            c: -coordIndex[si + 2] - 1 - coordOffset,
          });
          si += 3;
        } else {
          const a =  coordIndex[si    ] - 1 - coordOffset;
          const b =  coordIndex[si + 1] - 1 - coordOffset;
          const c = -coordIndex[si + 3] - 1 - coordOffset;
          const d =  coordIndex[si + 2] - 1 - coordOffset;
          triangles.push({ a, b, c });
          triangles.push({ a, b: c, c: d });
          si += 4;
        }
      }
      triNumRef.value += num;

      const used = new Array(num).fill(0);
      const stripList = [];

      for (let sk = 0; sk < num; sk++) {
        if (used[sk] === 1) continue;
        let curIndex = sk;
        let cur = { ...triangles[curIndex] };
        used[curIndex] = 1;
        const curStrip = { data: [] };
        curStrip.data.push(cur.a);
        curStrip.data.push(cur.b);
        curStrip.data.push(cur.c);

        let extended = 1;
        while (extended === 1) {
          extended = 0;
          const last2 = [
            curStrip.data[curStrip.data.length - 2],
            curStrip.data[curStrip.data.length - 1],
          ];
          for (let ti = 0; ti < num; ti++) {
            if (used[ti] === 1 || ti === curIndex) continue;
            const nextTriangle = [triangles[ti].a, triangles[ti].b, triangles[ti].c];
            for (let sj = 0; sj < 3; sj++) {
              const a = nextTriangle[sj];
              const b = nextTriangle[(sj + 1) % 3];
              if ((a === last2[0] && b === last2[1]) || (a === last2[1] && b === last2[0])) {
                let next;
                if (a === last2[0] && b === last2[1]) {
                  next = [nextTriangle[sj], nextTriangle[(sj + 1) % 3], nextTriangle[(sj + 2) % 3]];
                } else {
                  next = [nextTriangle[(sj + 1) % 3], nextTriangle[sj], nextTriangle[(sj + 2) % 3]];
                }
                curStrip.data.push(next[2]);
                used[ti] = 1;
                curIndex = ti;
                cur = { a: next[0], b: next[1], c: next[2] };
                triangles[curIndex] = cur;
                extended = 1;
                break;
              }
            }
            if (extended === 1) break;
          }
        }
        stripList.push(curStrip);
      }

      for (let ssi = 0; ssi < stripList.length; ssi++) {
        if (ssi > 0) {
          const prev = strip.data[strip.data.length - 1];
          const next = stripList[ssi].data[0];
          strip.data.push(prev);
          strip.data.push(next);
          if (stripList[ssi - 1].data.length % 2 === 1) {
            strip.data.push(next);
          }
        }
        for (let ssj = 0; ssj < stripList[ssi].data.length; ssj++) {
          strip.data.push(stripList[ssi].data[ssj]);
        }
      }
    }

    strips.push(strip);
  }

  const lines = [];
  const append = (s) => lines.push(s);

  if (debug) {
    append('/*');
    append(`g_coord ${gCoord.length}`);
    append(`object_num ${objects.length}`);
    append('*/');
  }

  if (stringF === 1) {
    append('"');
  }

  // マテリアル
  let out = printBc(objects.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);

  for (let i = 0; i < objects.length; i++) {
    const obj = objects[i];
    let row = printBc(-1, stringF);
    row += '-1,';
    row += `${f(String(obj.materialDiffuseR), 1, keta, stringF)},`;
    row += `${f(String(obj.materialDiffuseG), 1, keta, stringF)},`;
    row += `${f(String(obj.materialDiffuseB), 1, keta, stringF)},`;
    row += '-1,';
    row += `${f(String(obj.materialAmbientR), 1, keta, stringF)},`;
    row += `${f(String(obj.materialAmbientG), 1, keta, stringF)},`;
    row += `${f(String(obj.materialAmbientB), 1, keta, stringF)},`;
    row += '-1,';
    row += `${f(String(obj.materialEmissionR), 1, keta, stringF)},`;
    row += `${f(String(obj.materialEmissionG), 1, keta, stringF)},`;
    row += `${f(String(obj.materialEmissionB), 1, keta, stringF)},`;
    row += '-1,';
    row += `${f(String(obj.materialSpecularR), 1, keta, stringF)},`;
    row += `${f(String(obj.materialSpecularG), 1, keta, stringF)},`;
    row += `${f(String(obj.materialSpecularB), 1, keta, stringF)},`;
    row += `${f(String(obj.materialShininess), 1, keta, stringF)},`;
    if (enterF === 1) row += '\n';
    append(row);
  }

  if (stringF === 1) {
    append(',,,');
  } else {
    append('0,0,0,');
    if (enterF === 1) append('\n');
  }

  if (stringF === 1) {
    append(',,,,');
  } else {
    append('0,0,0,0,');
    if (enterF === 1) append('\n');
  }

  // 頂点
  if (gCoord.length > 0) {
    out = printBc(1, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    out = printBc(gCoord.length / 3, stringF);
    for (let j = 0; j < gCoord.length / 3; j++) {
      out += `${f(String(gCoord[j * 3    ]), scale, keta, stringF)},`;
      out += `${f(String(gCoord[j * 3 + 1]), scale, keta, stringF)},`;
      out += `${f(String(gCoord[j * 3 + 2]), scale, keta, stringF)},`;
    }
    if (enterF === 1) out += '\n';
    append(out);
  } else {
    out = printBc(objects.length, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    for (let i = 0; i < objects.length; i++) {
      let row = printBc(objects[i].coord.length / 3, stringF);
      for (let j = 0; j < objects[i].coord.length / 3; j++) {
        row += `${f(String(objects[i].coord[j * 3    ]), scale, keta, stringF)},`;
        row += `${f(String(objects[i].coord[j * 3 + 1]), scale, keta, stringF)},`;
        row += `${f(String(objects[i].coord[j * 3 + 2]), scale, keta, stringF)},`;
      }
      if (enterF === 1) row += '\n';
      append(row);
    }
  }

  // 法線
  if (gNormal.length > 0) {
    out = printBc(1, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    out = printBc(gNormal.length / 3, stringF);
    for (let j = 0; j < gNormal.length / 3; j++) {
      out += `${f(String(gNormal[j * 3    ]), 1, keta, stringF)},`;
      out += `${f(String(gNormal[j * 3 + 1]), 1, keta, stringF)},`;
      out += `${f(String(gNormal[j * 3 + 2]), 1, keta, stringF)},`;
    }
    if (enterF === 1) out += '\n';
    append(out);
  } else {
    out = printBc(objects.length, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    for (let i = 0; i < objects.length; i++) {
      let row = printBc(objects[i].normal.length / 3, stringF);
      for (let j = 0; j < objects[i].normal.length / 3; j++) {
        row += `${f(String(objects[i].normal[j * 3    ]), 1, keta, stringF)},`;
        row += `${f(String(objects[i].normal[j * 3 + 1]), 1, keta, stringF)},`;
        row += `${f(String(objects[i].normal[j * 3 + 2]), 1, keta, stringF)},`;
      }
      if (enterF === 1) row += '\n';
      append(row);
    }
  }

  // 頂点カラー
  if (gCoord.length > 0) {
    out = printBc(1, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    out = printBc(gCoord.length / 3, stringF);
    for (let j = 0; j < gCoord.length / 3; j++) {
      if (gColor.length === 0) {
        let found = false;
        for (let k = 0; k < objects.length && !found; k++) {
          for (let l = 0; l < objects[k].coordIndex.length; l++) {
            if (j === Math.abs(objects[k].coordIndex[l]) - 1) {
              out += `${f(String(objects[k].colorR), 1, keta, stringF)},`;
              out += `${f(String(objects[k].colorG), 1, keta, stringF)},`;
              out += `${f(String(objects[k].colorB), 1, keta, stringF)},`;
              found = true;
              break;
            }
          }
        }
        if (!found) {
          out += `${f('0', 1, keta, stringF)},`;
          out += `${f('0', 1, keta, stringF)},`;
          out += `${f('0', 1, keta, stringF)},`;
        }
      } else {
        out += `${f(String(gColor[j * 3    ]), 1, keta, stringF)},`;
        out += `${f(String(gColor[j * 3 + 1]), 1, keta, stringF)},`;
        out += `${f(String(gColor[j * 3 + 2]), 1, keta, stringF)},`;
      }
    }
    if (enterF === 1) out += '\n';
    append(out);
  } else {
    out = printBc(objects.length, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    for (let i = 0; i < objects.length; i++) {
      let row = printBc(objects[i].coord.length / 3, stringF);
      for (let j = 0; j < objects[i].coord.length / 3; j++) {
        if (objects[i].color.length === 0) {
          row += `${f(String(objects[i].colorR), 1, keta, stringF)},`;
          row += `${f(String(objects[i].colorG), 1, keta, stringF)},`;
          row += `${f(String(objects[i].colorB), 1, keta, stringF)},`;
        } else {
          row += `${f(String(objects[i].color[j * 3    ]), 1, keta, stringF)},`;
          row += `${f(String(objects[i].color[j * 3 + 1]), 1, keta, stringF)},`;
          row += `${f(String(objects[i].color[j * 3 + 2]), 1, keta, stringF)},`;
        }
      }
      if (enterF === 1) row += '\n';
      append(row);
    }
  }

  // テクスチャマップ
  if (gMap.length > 0) {
    out = printBc(1, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    out = printBc(gMap.length / 2, stringF);
    for (let j = 0; j < gMap.length / 2; j++) {
      out += `${f(String(gMap[j * 2    ]), 1, keta, stringF)},`;
      out += `${f(String(gMap[j * 2 + 1]), 1, keta, stringF)},`;
    }
    if (enterF === 1) out += '\n';
    append(out);
  } else {
    out = printBc(objects.length, stringF);
    if (enterF === 1) out += '\n';
    append(out);
    for (let i = 0; i < objects.length; i++) {
      const mapLen = objects[i].mapSize ?? objects[i].map.length;
      let row = printBc(mapLen / 2, stringF);
      for (let j = 0; j < mapLen / 2; j++) {
        row += `${f(String(objects[i].map[j * 2    ]), 1, keta, stringF)},`;
        row += `${f(String(objects[i].map[j * 2 + 1]), 1, keta, stringF)},`;
      }
      if (enterF === 1) row += '\n';
      append(row);
    }
  }

  // 三角形ストリップ
  out = printBc(objects.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);

  for (let i = 0; i < objects.length; i++) {
    if (stringF === 1) {
      append(',,,');
    } else {
      append('0,0,0,');
      if (enterF === 1) append('\n');
    }

    if (stringF === 1) {
      append(',,,,');
    } else {
      append('0,0,0,0,');
      if (enterF === 1) append('\n');
    }

    out = printBc(-1, stringF);
    if (enterF === 1) out += '\n';
    append(out);

    if (stringF === 1 && i === 0) {
      append(',,,,');
    } else {
      let row = '';
      const coordGi = groupIndexPrefix(gCoord.length > 0, stringF);
      if (coordGi != null) row += coordGi;
      else row += `${i},`;

      const normalGi = groupIndexPrefix(gNormal.length > 0, stringF);
      if (normalGi != null) row += normalGi;
      else row += `${i},`;

      const colorGi = groupIndexPrefix(gCoord.length > 0, stringF);
      if (colorGi != null) row += colorGi;
      else row += `${i},`;

      const mapGi = groupIndexPrefix(gMap.length > 0, stringF);
      if (mapGi != null) row += mapGi;
      else row += `${i},`;

      if (enterF === 1) row += '\n';
      append(row);
    }

    let row = (stringF === 1 && strips[i].data.length === 0) ? '' : String(strips[i].data.length);
    for (let j = 0; j < strips[i].data.length; j++) {
      row += (stringF === 1 && strips[i].data[j] === 0) ? ',' : `,${strips[i].data[j]}`;
    }
    row += ',';
    if (enterF === 1) row += '\n';
    append(row);
  }

  if (stringF === 1) {
    append(`${triNumRef.value},"\n`);
  } else {
    append(`${triNumRef.value},\n`);
  }

  return lines.join('');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isMain) {
  const cliArgs = process.argv.slice(2);
  let offset = 0;
  let optimizeLevel = 0;
  let debug = false;
  let enter = false;
  let stringMode = false;

  if (cliArgs.length > offset && cliArgs[offset].toLowerCase() === '-o') {
    optimizeLevel = 1;
    offset++;
  }
  if (cliArgs.length > offset) {
    const flag = cliArgs[offset];
    if (flag === '-E') {
      debug = true;
      enter = true;
      offset++;
    } else if (flag.toLowerCase() === '-e') {
      enter = true;
      offset++;
    } else if (flag.toLowerCase() === '-s') {
      stringMode = true;
      offset++;
    }
  }

  if (cliArgs.length < 5 + offset) {
    process.stdout.write('usage: obj2gl [-o] [-E|-e|-s] <obj_file> <keta> <scale> <ambient> <diffuse>\n');
  } else {
    try {
      const output = convertObjToGl({
        objFile: cliArgs[offset],
        keta: parseInt(cliArgs[offset + 1], 10),
        scale: parseFloat(cliArgs[offset + 2]),
        ambient: parseFloat(cliArgs[offset + 3]),
        diffuse: parseFloat(cliArgs[offset + 4]),
        optimizeLevel,
        debug,
        enter,
        stringMode,
      });
      process.stdout.write(output);
    } catch (err) {
      process.stderr.write(`Failed to load OBJ: ${err.message}\n`);
      process.exit(1);
    }
  }
}

export default convertObjToGl;
