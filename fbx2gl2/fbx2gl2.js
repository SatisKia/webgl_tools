import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

const __filename = fileURLToPath(import.meta.url);

function Geometry() {
  this.geometryId = null; // 文字列
  this.vertices = []; // 浮動小数点数の配列。x,y,zを順に格納
  this.vertexIndex = []; // 整数の配列。ポリゴン頂点インデックス
  this.colors = []; // 浮動小数点数の配列。RGBAを順に格納
  this.colorIndex = []; // 整数の配列
  this.uv = []; // 浮動小数点数の配列。u,vを順に格納
  this.uvIndex = []; // 整数の配列
}
function Model() {
  this.modelId = null; // 文字列
  this.transX = 0.0; // 浮動小数点数
  this.transY = 0.0; // 浮動小数点数
  this.transZ = 0.0; // 浮動小数点数
  this.rotX = 0.0; // 浮動小数点数
  this.rotY = 0.0; // 浮動小数点数
  this.rotZ = 0.0; // 浮動小数点数
  this.scaleX = 1.0; // 浮動小数点数
  this.scaleY = 1.0; // 浮動小数点数
  this.scaleZ = 1.0; // 浮動小数点数
}
function Material() {
  this.materialId = null; // 文字列
  this.emissive_r = 0.0; // 浮動小数点数
  this.emissive_g = 0.0; // 浮動小数点数
  this.emissive_b = 0.0; // 浮動小数点数
  this.ambient_r = 0.0; // 浮動小数点数
  this.ambient_g = 0.0; // 浮動小数点数
  this.ambient_b = 0.0; // 浮動小数点数
  this.diffuse_r = 0.0; // 浮動小数点数
  this.diffuse_g = 0.0; // 浮動小数点数
  this.diffuse_b = 0.0; // 浮動小数点数
  this.specular_r = 0.0; // 浮動小数点数
  this.specular_g = 0.0; // 浮動小数点数
  this.specular_b = 0.0; // 浮動小数点数
  this.shininess = 0.0; // 浮動小数点数
}
function Texture() {
  this.textureId = null; // 文字列
  this.fileName = null; // 文字列
  this.fileName2 = null; // 文字列
  this.textureIndex = -1; // 整数
}
function ConnectionGeometry() {
  this.modelId = null; // 文字列
  this.geometryId = null; // 文字列
  this.materialId = null; // 文字列
}
function ConnectionMaterial() {
  this.materialId = null; // 文字列
  this.textureId = null; // 文字列
}

let geometry = [];
let model = [];
let material = [];
let texture = [];
let connGeometry = [];
let connMaterial = [];
let triNum = 0;

function cmpConn(str1, str2) {
  if (str1 != null && str2 != null) {
    return str1.localeCompare(str2);
  }
  return -1;
}

function createStrip() {
  return { data: [], capacity: 16 };
}

function pushStrip(strip, value) {
  strip.data.push(value);
}

function cross(x1, y1, z1, x2, y2, z2) {
  return {
    x: y1 * z2 - z1 * y2,
    y: z1 * x2 - x1 * z2,
    z: x1 * y2 - y1 * x2,
  };
}

function normalize(x, y, z) {
  const d = Math.sqrt(x * x + y * y + z * z);
  if (d !== 0) {
    return { x: x / d, y: y / d, z: z / d };
  }
  return { x: 0, y: 0, z: 0 };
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

function lookupTextureIndex(filePath, listPath) {
  if (!filePath || listPath == null) return -1;
  let lines = [];
  if (listPath && fs.existsSync(listPath)) {
    lines = fs.readFileSync(listPath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.replace(/\r$/, ''))
      .filter((line, i, arr) => !(i === arr.length - 1 && line === ''));
  }
  for (let cnt = 0; cnt < lines.length; cnt++) {
    if (filePath.includes(lines[cnt])) return cnt;
  }
  return -1;
}

/**
 * FBXをGL形式文字列に変換
 * @param {object} options
 * @param {string} options.fbxFile - FBXファイルパス
 * @param {number} options.keta - 小数桁数
 * @param {number} options.scale - 頂点スケール
 * @param {number} options.ambient - アンビエント除数
 * @param {number} options.diffuse - ディフューズ除数
 * @param {string} options.textureList - テクスチャリストファイル
 * @param {number} [options.optimizeLevel=0] - 0：strip1、1：strip2
 * @param {boolean} [options.debug=false]
 * @param {boolean} [options.enter=false] - 改行出力
 * @param {boolean} [options.stringMode=false] - 文字列モード
 */
export function convertFbxToGl(options) {
  const {
    fbxFile,
    keta,
    scale,
    ambient,
    diffuse,
    textureList,
    optimizeLevel = 0,
    debug = false,
    enter = false,
    stringMode = false,
  } = options;

  const stringF = stringMode ? 1 : 0;
  const enterF = enter ? 1 : 0;

  geometry = [];
  model = [];
  material = [];
  texture = [];
  connGeometry = [];
  connMaterial = [];
  triNum = 0;

  const buffer = fs.readFileSync(fbxFile);
  const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength);
  const scene = new FBXLoader().parse(arrayBuffer, path.basename(fbxFile));

  function collectMeshNodes(object3d, out = []) {
    if (object3d.isMesh && object3d.geometry) {
      out.push(object3d);
    }
    for (const child of object3d.children) {
      collectMeshNodes(child, out);
    }
    return out;
  }

  function getMaterialArray(mat) {
    if (mat == null) return [];
    return Array.isArray(mat) ? mat : [mat];
  }

  const meshNodes = collectMeshNodes(scene, []);
  const materialMap = new Map();
  const textureMap = new Map();
  let nextId = 1;

  for (let i = 0; i < meshNodes.length; i++) {
    const mesh = meshNodes[i];

    const g = new Geometry();
    geometry.push(g);

    const geometryId = nextId++;
    g.geometryId = String(geometryId);

    const pos = mesh.geometry.attributes.position;
    for (let j = 0; j < pos.count; j++) {
      g.vertices.push(pos.getX(j), pos.getY(j), pos.getZ(j));
    }

    const buildVertexIndex = (count, getIndex) => {
      const triCount = Math.floor(count / 3);
      for (let t = 0; t < triCount; t++) {
        const i0 = getIndex(t * 3);
        const i1 = getIndex(t * 3 + 1);
        const i2 = getIndex(t * 3 + 2);
        g.vertexIndex.push(i0, i1, -i2 - 1);
      }
    };
    if (mesh.geometry.index) {
      const idx = mesh.geometry.index.array;
      buildVertexIndex(idx.length, (vi) => idx[vi]);
    } else {
      buildVertexIndex(pos.count, (vi) => vi);
    }

    const colorAttr = mesh.geometry.attributes.color;
    if (colorAttr) {
      for (let j = 0; j < colorAttr.count; j++) {
        g.colors.push(
          colorAttr.getX(j),
          colorAttr.getY(j),
          colorAttr.getZ(j),
          colorAttr.getW != null ? colorAttr.getW(j) : 1,
        );
      }
      g.colorIndex = g.vertexIndex.map((idx) => (idx < 0 ? -idx - 1 : idx));
    }

    const uvAttr = mesh.geometry.attributes.uv;
    if (uvAttr) {
      for (let j = 0; j < uvAttr.count; j++) {
        g.uv.push(uvAttr.getX(j), uvAttr.getY(j));
      }
      g.uvIndex = g.vertexIndex.map((idx) => (idx < 0 ? -idx - 1 : idx));
    }

    const m = new Model();
    model.push(m);

    m.modelId = String(geometryId);

    m.transX = mesh.position.x;
    m.transY = mesh.position.y;
    m.transZ = mesh.position.z;

    m.rotX = mesh.rotation.x;
    m.rotY = mesh.rotation.y;
    m.rotZ = mesh.rotation.z;

    m.scaleX = mesh.scale.x;
    m.scaleY = mesh.scale.y;
    m.scaleZ = mesh.scale.z;

    for (const threeMat of getMaterialArray(mesh.material)) {
      const matKey = threeMat.uuid;
      if (!materialMap.has(matKey)) {
        const toUnit = (channel) => (channel == null ? 0 : channel);

        const mat = new Material();
        material.push(mat);
        materialMap.set(matKey, mat);

        mat.materialId = String(nextId++);

        mat.emissive_r = toUnit(threeMat.emissive?.r);
        mat.emissive_g = toUnit(threeMat.emissive?.g);
        mat.emissive_b = toUnit(threeMat.emissive?.b);
        mat.ambient_r = toUnit(threeMat.ambient?.r ?? threeMat.color?.r);
        mat.ambient_g = toUnit(threeMat.ambient?.g ?? threeMat.color?.g);
        mat.ambient_b = toUnit(threeMat.ambient?.b ?? threeMat.color?.b);
        mat.diffuse_r = toUnit(threeMat.color?.r);
        mat.diffuse_g = toUnit(threeMat.color?.g);
        mat.diffuse_b = toUnit(threeMat.color?.b);
        mat.specular_r = toUnit(threeMat.specular?.r);
        mat.specular_g = toUnit(threeMat.specular?.g);
        mat.specular_b = toUnit(threeMat.specular?.b);
        mat.shininess = threeMat.shininess ?? 0;

        if (threeMat.map) {
          const texPath = threeMat.map.name || threeMat.map.image?.name || threeMat.map.source?.data?.name || '';
          const relPath = threeMat.map.userData?.filename || texPath;
          let texEntry = null;
          for (const t of textureMap.values()) {
            if (t.fileName === texPath || t.fileName2 === relPath) {
              texEntry = t;
              break;
            }
          }
          if (!texEntry && (texPath || relPath)) {
            texEntry = new Texture();
            texture.push(texEntry);

            texEntry.textureId = String(nextId++);
            textureMap.set(texEntry.textureId, texEntry);

            texEntry.fileName = texPath || null;

            texEntry.fileName2 = relPath || null;

            texEntry.textureIndex = -1;
            let textureIndex = lookupTextureIndex(texPath, textureList);
            if (textureIndex < 0) {
              textureIndex = lookupTextureIndex(relPath, textureList);
            }
            if (textureIndex >= 0) texEntry.textureIndex = textureIndex;
          }
          if (texEntry) {
            let linked = false;
            for (const conn of connMaterial) {
              if (cmpConn(mat.materialId, conn.materialId) === 0) {
                conn.textureId = texEntry.textureId;
                linked = true;
                break;
              }
            }
            if (!linked) {
              const connMat = new ConnectionMaterial();
              connMat.materialId = mat.materialId;
              connMat.textureId = texEntry.textureId;
              connMaterial.push(connMat);
            }
          }
        }
      }
    }

    let conn = null;
    for (const c of connGeometry) {
      if (cmpConn(m.modelId, c.modelId) === 0) {
        conn = c;
        break;
      }
    }
    if (!conn) {
      conn = new ConnectionGeometry();
      conn.modelId = m.modelId;
      conn.geometryId = null;
      conn.materialId = null;
      connGeometry.push(conn);
    }

    conn.geometryId = String(geometryId);

    const primaryMat = getMaterialArray(mesh.material)[0];
    if (primaryMat && materialMap.has(primaryMat.uuid)) {
      conn.materialId = materialMap.get(primaryMat.uuid).materialId;
    }
  }

  const lines = [];
  const append = (s) => lines.push(s);

  if (debug) {
    append('/*');
    append(`geometry_num ${geometry.length}`);
    append(`model_num ${model.length}`);
    append(`material_num ${material.length}`);
    append(`texture_num ${texture.length}`);
    append('*/');
  }

  if (stringF === 1) {
    append('"');
  }

  // テクスチャ・マテリアル
  let out = printBc(material.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);

  for (let i = 0; i < material.length; i++) {
    let textureIndex = -1;
    for (let j = 0; j < connMaterial.length; j++) {
      if (cmpConn(connMaterial[j].materialId, material[i].materialId) === 0) {
        for (let k = 0; k < texture.length; k++) {
          if (cmpConn(texture[k].textureId, connMaterial[j].textureId) === 0) {
            textureIndex = texture[k].textureIndex;
            break;
          }
        }
        if (textureIndex >= 0) break;
      }
    }
    let row = printBc(textureIndex, stringF);
    row += '-1,';
    row += `${f(String(material[i].diffuse_r), 1, keta, stringF)},`;
    row += `${f(String(material[i].diffuse_g), 1, keta, stringF)},`;
    row += `${f(String(material[i].diffuse_b), 1, keta, stringF)},`;
    row += '-1,';
    row += `${f(String(material[i].ambient_r), 1, keta, stringF)},`;
    row += `${f(String(material[i].ambient_g), 1, keta, stringF)},`;
    row += `${f(String(material[i].ambient_b), 1, keta, stringF)},`;
    row += '-1,';
    row += `${f(String(material[i].emissive_r), 1, keta, stringF)},`;
    row += `${f(String(material[i].emissive_g), 1, keta, stringF)},`;
    row += `${f(String(material[i].emissive_b), 1, keta, stringF)},`;
    row += '-1,';
    row += `${f(String(material[i].specular_r), 1, keta, stringF)},`;
    row += `${f(String(material[i].specular_g), 1, keta, stringF)},`;
    row += `${f(String(material[i].specular_b), 1, keta, stringF)},`;
    row += `${f(String(material[i].shininess), 1, keta, stringF)},`;
    if (enterF === 1) row += '\n';
    append(row);
  }

  // モデルの平行移動
  if (stringF === 1) {
    append(',,,');
  } else {
    append('0,0,0,');
    if (enterF === 1) append('\n');
  }

  // モデルの回転
  if (stringF === 1) {
    append(',,,,');
  } else {
    append('0,0,0,0,');
    if (enterF === 1) append('\n');
  }

  triNum = 0;
  const normals = [];
  const colors = [];
  const uv = [];
  const strips = [];

  for (let i = 0; i < geometry.length; i++) {
    const vertCount = geometry[i].vertices.length / 3;
    normals[i] = new Array(vertCount * 3).fill(0);
    colors[i] = new Array(vertCount * 4).fill(0);
    uv[i] = new Array(vertCount * 2).fill(0);

    let colorIndexPtr = 0;
    let uvIndexPtr = 0;
    for (let j = 0; j < geometry[i].vertexIndex.length; j++) {
      let vertexIndex = geometry[i].vertexIndex[j];
      if (vertexIndex < 0) vertexIndex = -vertexIndex - 1;

      normals[i][vertexIndex * 3] = 0;
      normals[i][vertexIndex * 3 + 1] = 0;
      normals[i][vertexIndex * 3 + 2] = 0;

      if (geometry[i].colors.length > 0) {
        const ci = geometry[i].colorIndex[colorIndexPtr];
        colors[i][vertexIndex * 4    ] = geometry[i].colors[ci * 4    ];
        colors[i][vertexIndex * 4 + 1] = geometry[i].colors[ci * 4 + 1];
        colors[i][vertexIndex * 4 + 2] = geometry[i].colors[ci * 4 + 2];
        colors[i][vertexIndex * 4 + 3] = geometry[i].colors[ci * 4 + 3];
        colorIndexPtr++;
      } else {
        for (let k = 0; k < connGeometry.length; k++) {
          if (cmpConn(connGeometry[k].geometryId, geometry[i].geometryId) === 0) {
            for (let l = 0; l < material.length; l++) {
              if (cmpConn(connGeometry[k].materialId, material[l].materialId) === 0) {
                if (ambient !== 0) {
                  colors[i][vertexIndex * 4    ] = material[l].ambient_r / ambient;
                  colors[i][vertexIndex * 4 + 1] = material[l].ambient_g / ambient;
                  colors[i][vertexIndex * 4 + 2] = material[l].ambient_b / ambient;
                }
                if (diffuse !== 0) {
                  colors[i][vertexIndex * 4    ] = material[l].diffuse_r / diffuse;
                  colors[i][vertexIndex * 4 + 1] = material[l].diffuse_g / diffuse;
                  colors[i][vertexIndex * 4 + 2] = material[l].diffuse_b / diffuse;
                }
              }
            }
          }
        }
        colors[i][vertexIndex * 4 + 3] = 1;
      }

      if (geometry[i].uv.length > 0) {
        const ui = geometry[i].uvIndex[uvIndexPtr];
        uv[i][vertexIndex * 2    ] = geometry[i].uv[ui * 2    ];
        uv[i][vertexIndex * 2 + 1] = geometry[i].uv[ui * 2 + 1];
        uvIndexPtr++;
      }
    }

    const polygons = createStrip();
    const poly = createStrip();
    for (let j = 0; j < geometry[i].vertexIndex.length; j++) {
      let vertexIndex = geometry[i].vertexIndex[j];
      if (vertexIndex < 0) vertexIndex = -vertexIndex - 1;
      pushStrip(poly, vertexIndex);
      if (geometry[i].vertexIndex[j] < 0) {
        if (poly.data.length === 3) {
          pushStrip(polygons, poly.data[0]);
          pushStrip(polygons, poly.data[1]);
          pushStrip(polygons, poly.data[2]);

          const x0 = geometry[i].vertices[poly.data[0] * 3    ];
          const y0 = geometry[i].vertices[poly.data[0] * 3 + 1];
          const z0 = geometry[i].vertices[poly.data[0] * 3 + 2];
          const x1 = geometry[i].vertices[poly.data[1] * 3    ];
          const y1 = geometry[i].vertices[poly.data[1] * 3 + 1];
          const z1 = geometry[i].vertices[poly.data[1] * 3 + 2];
          const x2 = geometry[i].vertices[poly.data[2] * 3    ];
          const y2 = geometry[i].vertices[poly.data[2] * 3 + 1];
          const z2 = geometry[i].vertices[poly.data[2] * 3 + 2];
          let c = cross(x1 - x0, y1 - y0, z1 - z0, x2 - x0, y2 - y0, z2 - z0);
          c = normalize(c.x, c.y, c.z);
          for (const idx of poly.data) {
            normals[i][idx * 3    ] += c.x;
            normals[i][idx * 3 + 1] += c.y;
            normals[i][idx * 3 + 2] += c.z;
            const n = normalize(normals[i][idx * 3], normals[i][idx * 3 + 1], normals[i][idx * 3 + 2]);
            normals[i][idx * 3    ] = n.x;
            normals[i][idx * 3 + 1] = n.y;
            normals[i][idx * 3 + 2] = n.z;
          }
        } else if (poly.data.length > 3) {
          for (let k = 1; k < poly.data.length - 1; k++) {
            pushStrip(polygons, poly.data[0    ]);
            pushStrip(polygons, poly.data[k    ]);
            pushStrip(polygons, poly.data[k + 1]);

            const x0 = geometry[i].vertices[poly.data[0    ] * 3    ];
            const y0 = geometry[i].vertices[poly.data[0    ] * 3 + 1];
            const z0 = geometry[i].vertices[poly.data[0    ] * 3 + 2];
            const x1 = geometry[i].vertices[poly.data[k    ] * 3    ];
            const y1 = geometry[i].vertices[poly.data[k    ] * 3 + 1];
            const z1 = geometry[i].vertices[poly.data[k    ] * 3 + 2];
            const x2 = geometry[i].vertices[poly.data[k + 1] * 3    ];
            const y2 = geometry[i].vertices[poly.data[k + 1] * 3 + 1];
            const z2 = geometry[i].vertices[poly.data[k + 1] * 3 + 2];
            let c = cross(x1 - x0, y1 - y0, z1 - z0, x2 - x0, y2 - y0, z2 - z0);
            c = normalize(c.x, c.y, c.z);
            for (const idx of [poly.data[0], poly.data[k], poly.data[k + 1]]) {
              normals[i][idx * 3    ] += c.x;
              normals[i][idx * 3 + 1] += c.y;
              normals[i][idx * 3 + 2] += c.z;
              const n = normalize(normals[i][idx * 3], normals[i][idx * 3 + 1], normals[i][idx * 3 + 2]);
              normals[i][idx * 3    ] = n.x;
              normals[i][idx * 3 + 1] = n.y;
              normals[i][idx * 3 + 2] = n.z;
            }
          }
        }
        poly.data.length = 0;
      }
    }

    strips[i] = createStrip();
    if (optimizeLevel === 0) {
      const face = polygons;
      const strip = strips[i];
      const faceNum = Math.floor(face.data.length / 3);
      let lastIndex = -1;
      let nextReverse = 0;
      for (let si = 0; si < faceNum; si++) {
        if (lastIndex >= 0) {
          pushStrip(strip, lastIndex);
          pushStrip(strip, face.data[si * 3]);
        }
        if (nextReverse === 1) {
          lastIndex = face.data[si * 3    ]; pushStrip(strip, lastIndex);
          lastIndex = face.data[si * 3 + 2]; pushStrip(strip, lastIndex);
          lastIndex = face.data[si * 3 + 1]; pushStrip(strip, lastIndex);
          nextReverse = 0;
        } else {
          lastIndex = face.data[si * 3    ]; pushStrip(strip, lastIndex);
          lastIndex = face.data[si * 3 + 1]; pushStrip(strip, lastIndex);
          lastIndex = face.data[si * 3 + 2]; pushStrip(strip, lastIndex);
          nextReverse = 1;
        }
      }
      triNum += faceNum;
    } else {
      const face = polygons;
      const result = strips[i];
      const faceNum = Math.floor(face.data.length / 3);
      const triangles = [];
      for (let si = 0; si < faceNum; si++) {
        triangles.push({
          a: face.data[si * 3    ],
          b: face.data[si * 3 + 1],
          c: face.data[si * 3 + 2],
        });
      }
      triNum += faceNum;

      const used = new Array(faceNum).fill(0);
      const stripList = [];

      for (let sk = 0; sk < faceNum; sk++) {
        if (used[sk] === 1) continue;
        let curIndex = sk;
        let cur = { ...triangles[curIndex] };
        used[curIndex] = 1;
        const curStrip = createStrip();
        pushStrip(curStrip, cur.a);
        pushStrip(curStrip, cur.b);
        pushStrip(curStrip, cur.c);

        let extended = 1;
        while (extended === 1) {
          extended = 0;
          const last2 = [
            curStrip.data[curStrip.data.length - 2],
            curStrip.data[curStrip.data.length - 1],
          ];
          for (let si = 0; si < faceNum; si++) {
            if (used[si] === 1 || si === curIndex) continue;
            const nextTriangle = [triangles[si].a, triangles[si].b, triangles[si].c];
            for (let sj = 0; sj < 3; sj++) {
              const a = nextTriangle[sj];
              const b = nextTriangle[(sj + 1) % 3];
              if ((a === last2[0] && b === last2[1]) || (a === last2[1] && b === last2[0])) {
                let next;
                if (a === last2[0] && b === last2[1]) {
                  next = [
                    nextTriangle[sj],
                    nextTriangle[(sj + 1) % 3],
                    nextTriangle[(sj + 2) % 3],
                  ];
                } else {
                  next = [
                    nextTriangle[(sj + 1) % 3],
                    nextTriangle[sj],
                    nextTriangle[(sj + 2) % 3],
                  ];
                }
                pushStrip(curStrip, next[2]);
                used[si] = 1;
                curIndex = si;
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

      for (let si = 0; si < stripList.length; si++) {
        if (si > 0) {
          const prev = result.data[result.data.length - 1];
          const next = stripList[si].data[0];
          pushStrip(result, prev);
          pushStrip(result, next);
          if (stripList[si - 1].data.length % 2 === 1) {
            pushStrip(result, next);
          }
        }
        for (let sj = 0; sj < stripList[si].data.length; sj++) {
          pushStrip(result, stripList[si].data[sj]);
        }
      }
    }
  }

  // 頂点
  out = printBc(geometry.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);
  for (let i = 0; i < geometry.length; i++) {
    let row = printBc(geometry[i].vertices.length / 3, stringF);
    for (let j = 0; j < geometry[i].vertices.length; j++) {
      row += `${f(String(geometry[i].vertices[j]), scale, keta, stringF)},`;
    }
    if (enterF === 1) row += '\n';
    append(row);
  }

  // 法線
  out = printBc(geometry.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);
  for (let i = 0; i < geometry.length; i++) {
    let row = printBc(geometry[i].vertices.length / 3, stringF);
    const vn = geometry[i].vertices.length / 3;
    for (let j = 0; j < vn; j++) {
      row += `${f(String(normals[i][j * 3    ]), 1, keta, stringF)},`;
      row += `${f(String(normals[i][j * 3 + 1]), 1, keta, stringF)},`;
      row += `${f(String(normals[i][j * 3 + 2]), 1, keta, stringF)},`;
    }
    if (enterF === 1) row += '\n';
    append(row);
  }

  // 頂点カラー
  out = printBc(geometry.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);
  for (let i = 0; i < geometry.length; i++) {
    let row = printBc(geometry[i].vertices.length / 3, stringF);
    const vn = geometry[i].vertices.length / 3;
    for (let j = 0; j < vn; j++) {
      row += `${f(String(colors[i][j * 4    ]), 1, keta, stringF)},`;
      row += `${f(String(colors[i][j * 4 + 1]), 1, keta, stringF)},`;
      row += `${f(String(colors[i][j * 4 + 2]), 1, keta, stringF)},`;
    }
    if (enterF === 1) row += '\n';
    append(row);
  }

  // テクスチャマップ
  out = printBc(geometry.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);
  for (let i = 0; i < geometry.length; i++) {
    let row = printBc(geometry[i].vertices.length / 3, stringF);
    const vn = geometry[i].vertices.length / 3;
    for (let j = 0; j < vn; j++) {
      row += `${f(String(uv[i][j * 2    ]), 1, keta, stringF)},`;
      row += `${f(String(uv[i][j * 2 + 1]), 1, keta, stringF)},`;
    }
    if (enterF === 1) row += '\n';
    append(row);
  }

  // 三角形ストリップ
  out = printBc(geometry.length, stringF);
  if (enterF === 1) out += '\n';
  append(out);
  for (let i = 0; i < geometry.length; i++) {
    let textureIndex = -1;
    for (let j = 0; j < connGeometry.length; j++) {
      if (cmpConn(connGeometry[j].geometryId, geometry[i].geometryId) === 0) {
        for (let k = 0; k < model.length; k++) {
          if (cmpConn(model[k].modelId, connGeometry[j].modelId) === 0) {
            textureIndex = k;
          }
        }
      }
    }

    if (stringF === 1) {
      append(',,,');
    } else {
      let row = '0,0,0,';
      if (enterF === 1) row += '\n';
      append(row);
    }

    if (stringF === 1) {
      append(',,,,');
    } else {
      let row = '0,0,0,0,';
      if (enterF === 1) row += '\n';
      append(row);
    }

    out = printBc(textureIndex, stringF);
    if (enterF === 1) out += '\n';
    append(out);

    if (stringF === 1 && i === 0) {
      append(',,,,');
    } else {
      let row = `${i},${i},${i},${i},`;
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
    append(`${triNum},"\n`);
  } else {
    append(`${triNum},\n`);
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

  if (cliArgs.length < 6 + offset) {
    process.stdout.write('usage: fbx2gl [-o] [-E|-e|-s] <fbx_file> <keta> <scale> <ambient> <diffuse> <texture_file_list>\n');
  } else {
    try {
      const output = convertFbxToGl({
        fbxFile: cliArgs[offset],
        keta: parseInt(cliArgs[offset + 1], 10),
        scale: parseFloat(cliArgs[offset + 2]),
        ambient: parseFloat(cliArgs[offset + 3]),
        diffuse: parseFloat(cliArgs[offset + 4]),
        textureList: cliArgs[offset + 5],
        optimizeLevel,
        debug,
        enter,
        stringMode,
      });
      process.stdout.write(output);
    } catch (err) {
      process.stderr.write(`Failed to load FBX: ${err.message}\n`);
      process.exit(1);
    }
  }
}

export default convertFbxToGl;
