// BrewMeshKit.ts
// Owns: small runtime-geometry helpers (MeshBuilder wrappers) shared by the station and cue scripts.
// No scene state, no input handling. Every material is a clone of the authored BrewUnlit material.

const LAYOUT = [
  {name: "position", components: 3},
  {name: "normal", components: 3, normalized: true},
  {name: "texture0", components: 2}
]

export const WARM = {
  cream: new vec4(1.0, 0.93, 0.8, 1),
  terracotta: new vec4(0.95, 0.46, 0.27, 1),
  amber: new vec4(1.0, 0.72, 0.2, 1),
  wood: new vec4(0.66, 0.4, 0.2, 1),
  glass: new vec4(0.85, 0.95, 1.0, 0.22),
  ceramic: new vec4(0.96, 0.84, 0.68, 1),
  coffee: new vec4(0.34, 0.19, 0.1, 1)
}

/** Accumulates triangles, then bakes them into a RenderMeshVisual on a SceneObject. */
export class MeshAccumulator {
  private verts: number[] = []
  private indices: number[] = []
  private count: number = 0

  public vertex(p: vec3, n: vec3, u: number, v: number): number {
    this.verts.push(p.x, p.y, p.z, n.x, n.y, n.z, u, v)
    return this.count++
  }

  public tri(a: number, b: number, c: number): void {
    this.indices.push(a, b, c)
  }

  public quad(a: number, b: number, c: number, d: number): void {
    this.tri(a, b, c)
    this.tri(a, c, d)
  }

  /** Axis-aligned box, 24 vertices, CCW faces. */
  public box(center: vec3, size: vec3): void {
    const hx = size.x / 2
    const hy = size.y / 2
    const hz = size.z / 2
    const faces: {n: vec3; c: vec3[]}[] = [
      {n: new vec3(0, 1, 0), c: [new vec3(-hx, hy, hz), new vec3(hx, hy, hz), new vec3(hx, hy, -hz), new vec3(-hx, hy, -hz)]},
      {n: new vec3(0, -1, 0), c: [new vec3(-hx, -hy, -hz), new vec3(hx, -hy, -hz), new vec3(hx, -hy, hz), new vec3(-hx, -hy, hz)]},
      {n: new vec3(0, 0, 1), c: [new vec3(-hx, -hy, hz), new vec3(hx, -hy, hz), new vec3(hx, hy, hz), new vec3(-hx, hy, hz)]},
      {n: new vec3(0, 0, -1), c: [new vec3(hx, -hy, -hz), new vec3(-hx, -hy, -hz), new vec3(-hx, hy, -hz), new vec3(hx, hy, -hz)]},
      {n: new vec3(1, 0, 0), c: [new vec3(hx, -hy, hz), new vec3(hx, -hy, -hz), new vec3(hx, hy, -hz), new vec3(hx, hy, hz)]},
      {n: new vec3(-1, 0, 0), c: [new vec3(-hx, -hy, -hz), new vec3(-hx, -hy, hz), new vec3(-hx, hy, hz), new vec3(-hx, hy, -hz)]}
    ]
    for (const f of faces) {
      const base = this.count
      const uvs = [[0, 0], [1, 0], [1, 1], [0, 1]]
      for (let i = 0; i < 4; i++) {
        this.vertex(center.add(f.c[i]), f.n, uvs[i][0], uvs[i][1])
      }
      this.quad(base, base + 1, base + 2, base + 3)
    }
  }

  /**
   * Surface of revolution around +Y. `profile` runs bottom to top as (radius, y) pairs.
   * `ribs` > 0 modulates the radius with that many soft ribs (ribbed ceramic look).
   */
  public lathe(profile: {r: number; y: number}[], segments: number, ribs: number = 0, ribDepth: number = 0): void {
    const rows = profile.length
    const base = this.count
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j <= segments; j++) {
        const a = (j / segments) * Math.PI * 2
        const rib = ribs > 0 ? 1 + ribDepth * Math.cos(a * ribs) : 1
        const r = profile[i].r * rib
        const p = new vec3(r * Math.cos(a), profile[i].y, r * Math.sin(a))
        const n = new vec3(Math.cos(a), 0.3, Math.sin(a)).normalize()
        this.vertex(p, n, j / segments, i / (rows - 1))
      }
    }
    const stride = segments + 1
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < segments; j++) {
        const a = base + i * stride + j
        const b = a + 1
        const c = a + stride + 1
        const d = a + stride
        this.quad(a, b, c, d)
      }
    }
  }

  /** Flat disc facing +Y at height y. */
  public disc(radius: number, y: number, segments: number): void {
    const centre = this.vertex(new vec3(0, y, 0), new vec3(0, 1, 0), 0.5, 0.5)
    const first = this.count
    for (let j = 0; j <= segments; j++) {
      const a = (j / segments) * Math.PI * 2
      this.vertex(new vec3(radius * Math.cos(a), y, radius * Math.sin(a)), new vec3(0, 1, 0), 0.5, 0.5)
    }
    for (let j = 0; j < segments; j++) {
      this.tri(centre, first + j + 1, first + j)
    }
  }

  public bake(target: SceneObject, material: Material, color: vec4, transparent: boolean): RenderMeshVisual {
    const builder = new MeshBuilder(LAYOUT)
    builder.topology = MeshTopology.Triangles
    builder.indexType = MeshIndexType.UInt16
    builder.appendVerticesInterleaved(this.verts)
    builder.appendIndices(this.indices)
    const rmv = target.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    rmv.mesh = builder.getMesh()
    builder.updateMesh()
    rmv.mainMaterial = styledMaterial(material, color, transparent)
    return rmv
  }
}

/** Clone the shared unlit material and tint it. */
export function styledMaterial(material: Material, color: vec4, transparent: boolean): Material {
  const m = material.clone()
  m.mainPass.baseColor = color
  m.mainPass.twoSided = true
  if (transparent) {
    m.mainPass.blendMode = BlendMode.Normal
    m.mainPass.depthWrite = false
  }
  return m
}

/**
 * A flat ribbon along an animated path. Each sample has a centre point and a "side" direction;
 * the ribbon spans centre +/- side * halfWidth. Updated per frame with setSample + flush.
 */
export class Ribbon {
  private builder: MeshBuilder
  private samples: number
  public readonly rmv: RenderMeshVisual
  private dirty: boolean = false

  constructor(target: SceneObject, samples: number, material: Material, color: vec4, transparent: boolean) {
    this.samples = samples
    this.builder = new MeshBuilder(LAYOUT)
    this.builder.topology = MeshTopology.Triangles
    this.builder.indexType = MeshIndexType.UInt16
    const verts: number[] = []
    for (let i = 0; i < samples; i++) {
      const u = i / (samples - 1)
      verts.push(0, 0, 0, 0, 1, 0, u, 0)
      verts.push(0, 0, 0, 0, 1, 0, u, 1)
    }
    this.builder.appendVerticesInterleaved(verts)
    const idx: number[] = []
    for (let i = 0; i < samples - 1; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 3, a, a + 3, a + 2)
    }
    this.builder.appendIndices(idx)
    this.rmv = target.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
    this.rmv.mesh = this.builder.getMesh()
    this.builder.updateMesh()
    this.rmv.mainMaterial = styledMaterial(material, color, transparent)
  }

  public get sampleCount(): number {
    return this.samples
  }

  public setSample(i: number, centre: vec3, side: vec3, halfWidth: number, normal: vec3): void {
    const a = centre.sub(side.uniformScale(halfWidth))
    const b = centre.add(side.uniformScale(halfWidth))
    const u = i / (this.samples - 1)
    this.builder.setVertexInterleaved(i * 2, [a.x, a.y, a.z, normal.x, normal.y, normal.z, u, 0])
    this.builder.setVertexInterleaved(i * 2 + 1, [b.x, b.y, b.z, normal.x, normal.y, normal.z, u, 1])
    this.dirty = true
  }

  public flush(): void {
    if (!this.dirty) return
    this.builder.updateMesh()
    this.dirty = false
  }

  public setColor(color: vec4): void {
    this.rmv.mainPass.baseColor = color
  }
}
