import * as THREE from "three";

export type GarmentKind =
  | "tee" | "polo" | "shirt" | "hoodie" | "zip-hoodie" | "crewneck"
  | "collar-sweat" | "collar-jacket" | "zip-polo" | "bomber" | "denim" | "puffer" | "zip-jacket" | "pants" | "joggers" | "shorts";

export const COLORS = {
  Black: "#262624",
  White: "#f1efe9",
  Grey: "#8d8d8b",
  Beige: "#c7b391",
  Navy: "#223657",
  Burgundy: "#5a1c30",
  Red: "#b5121f",
  Brown: "#4b3022",
  Green: "#1b4a3c",
  Blue: "#8fb9e6",
} as const;
export type ColorName = keyof typeof COLORS;

type V = [number, number, number];
/** A cross-section: centre, half-width (x) and half-depth (z). */
type Ring = { c: V; rx: number; rz: number };

const SEG = 64;

/** Smooth surface swept through a list of cross-sections. */
function loft(rings: Ring[], material: THREE.Material, opts: { steps?: number; quilt?: number; folds?: number } = {}) {
  const { steps = 48, quilt = 0, folds = 0.012 } = opts;
  const centres = new THREE.CatmullRomCurve3(rings.map((r) => new THREE.Vector3(...r.c)), false, "centripetal");
  const radii = new THREE.SplineCurve(rings.map((r) => new THREE.Vector2(r.rx, r.rz)));
  const positions: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Both curves are parameterised by control-point index, so they stay in step.
    const centre = centres.getPoint(t);
    const radius = radii.getPoint(t);
    const tangent = centres.getTangent(t).normalize();
    const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
    if (side.x < 0) side.negate();
    const front = new THREE.Vector3().crossVectors(side, tangent).normalize();
    if (front.z < 0) front.negate();
    const puff = quilt ? 1 + 0.09 * Math.pow(Math.abs(Math.sin(t * Math.PI * quilt)), 0.45) - 0.05 : 1;

    for (let s = 0; s <= SEG; s++) {
      const a = (s / SEG) * Math.PI * 2;
      const wrinkle = 1 + folds * Math.sin(a * 5 + t * 11) * Math.sin(t * Math.PI * 3);
      const k = puff * wrinkle;
      // Slightly squared ellipse reads as cloth rather than a pipe.
      const cos = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.85);
      const sin = Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 0.9);
      const p = centre.clone()
        .addScaledVector(side, cos * radius.x * k)
        .addScaledVector(front, sin * radius.y * k);
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let s = 0; s < SEG; s++) {
      const a = i * (SEG + 1) + s;
      const b = a + SEG + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  return mesh;
}

function tube(points: V[], radius: number, material: THREE.Material) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 48, radius, 10, false), material);
}

function ball(at: V, r: number, material: THREE.Material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), material);
  m.position.set(...at);
  return m;
}

export function createMaterials(color: string) {
  const cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide });
  const trim = new THREE.MeshStandardMaterial({ color, roughness: 1, side: THREE.DoubleSide });
  const line = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const metal = new THREE.MeshStandardMaterial({ color: "#b9b6ad", roughness: 0.35, metalness: 0.8 });
  const form = new THREE.MeshStandardMaterial({ color: "#b49a80", roughness: 0.75 });
  const base = new THREE.MeshStandardMaterial({ color: "#3a3936", roughness: 0.6 });
  const under = new THREE.MeshStandardMaterial({ color: "#55534e", roughness: 0.95 });
  const skin = new THREE.MeshStandardMaterial({ color: "#bd8460", roughness: 0.65 });
  const hair = new THREE.MeshStandardMaterial({ color: "#1e1511", roughness: 0.85 });
  const jeans = new THREE.MeshStandardMaterial({ color: "#46474a", roughness: 0.95, side: THREE.DoubleSide });
  const white = new THREE.MeshStandardMaterial({ color: "#eeece6", roughness: 0.85, side: THREE.DoubleSide });
  const lip = new THREE.MeshStandardMaterial({ color: "#9e5a4c", roughness: 0.55 });
  const iris = new THREE.MeshStandardMaterial({ color: "#3a2113", roughness: 0.3 });
  const scalp = new THREE.MeshStandardMaterial({ color: "#bd8460", roughness: 0.65, vertexColors: true });
  const shoes = new THREE.MeshStandardMaterial({ color: "#26272b", roughness: 0.8 });
  const sole = new THREE.MeshStandardMaterial({ color: "#d9ccb2", roughness: 0.8 });
  const accent = new THREE.MeshStandardMaterial({ color: "#6b4a32", roughness: 1, side: THREE.DoubleSide });
  const cream = new THREE.MeshStandardMaterial({ color: "#e4dfd2", roughness: 0.95, side: THREE.DoubleSide });

  /** Recolour the garment; trims stay a shade apart so seams remain readable. */
  const paint = (target: THREE.Color) => {
    cloth.color.copy(target);
    const dark = target.getHSL({ h: 0, s: 0, l: 0 }).l < 0.3;
    trim.color.copy(target).lerp(new THREE.Color(dark ? "#ffffff" : "#000000"), 0.07);
    line.color.copy(target).lerp(new THREE.Color(dark ? "#ffffff" : "#000000"), 0.2);
  };
  paint(new THREE.Color(color));
  return { cloth, trim, line, metal, form, base, under, skin, hair, jeans, white, accent, cream, lip, iris, scalp, shoes, sole, paint };
}
type Mats = ReturnType<typeof createMaterials>;

/** Wraps meshes authored in body space so they swing around a joint. */
function joint(parent: THREE.Group, at: V) {
  const pivot = new THREE.Group();
  pivot.position.set(...at);
  const inner = new THREE.Group();
  inner.position.set(-at[0], -at[1], -at[2]);
  pivot.add(inner);
  parent.add(pivot);
  return { pivot, inner };
}
type Joint = ReturnType<typeof joint>;
type Rig = { arms: Joint[]; legs: Joint[]; head: Joint };

function egg(at: V, scale: V, material: THREE.Material) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), material);
  m.position.set(...at);
  m.scale.set(...scale);
  return m;
}

/** Head modelled on the store owner's reference sheet: curly top, skin-fade sides, heavy brows. */
function head(rig: Rig, m: Mats) {
  const h = rig.head.inner;
  h.add(tube([[0, 1.15, 0], [0, 1.52, 0.01]], 0.103, m.skin));

  // Skull and jaw as one smooth surface, narrowing to the chin.
  const face = new THREE.SphereGeometry(1, 128, 96);
  const pos = face.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const jaw = y < 0 ? 1 - 0.34 * Math.pow(-y, 1.8) : 1;
    pos.setX(i, pos.getX(i) * jaw);
    if (y < 0 && pos.getZ(i) < 0) pos.setZ(i, pos.getZ(i) * (1 + 0.35 * y));
  }
  // Skin-fade painted straight onto the skull: [depth, lowest point with hair].
  const hairline = [[-1, -0.5], [-0.45, -0.3], [-0.05, 0.05], [0.15, 0.2], [0.3, 0.14], [0.46, 0.42], [0.75, 0.62], [1, 0.68]];
  const unit = (face.attributes.uv as THREE.BufferAttribute).count;
  const colours = new Float32Array(unit * 3);
  const skinTone = m.skin.color, hairTone = m.hair.color;
  const source = new THREE.SphereGeometry(1, 128, 96).attributes.position;
  for (let i = 0; i < unit; i++) {
    const y = source.getY(i), z = source.getZ(i);
    const k = Math.max(1, hairline.findIndex(([d]) => d >= z));
    const low = THREE.MathUtils.mapLinear(z, hairline[k - 1][0], hairline[k][0], hairline[k - 1][1], hairline[k][1]);
    const amount = THREE.MathUtils.smoothstep(y, low - 0.04, low + 0.03) * THREE.MathUtils.clamp(0.5 + (y - low) * 0.8, 0, 0.96);
    colours.set([
      THREE.MathUtils.lerp(1, hairTone.r / skinTone.r, amount),
      THREE.MathUtils.lerp(1, hairTone.g / skinTone.g, amount),
      THREE.MathUtils.lerp(1, hairTone.b / skinTone.b, amount),
    ], i * 3);
  }
  face.setAttribute("color", new THREE.BufferAttribute(colours, 3));
  face.computeVertexNormals();
  const skull = new THREE.Mesh(face, m.scalp);
  skull.position.set(0, 1.69, 0.015);
  skull.scale.set(0.198, 0.272, 0.218);
  h.add(skull);

  // Curls piled on top, highest at the front. Seeded so every render matches.
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const curl = new THREE.TorusGeometry(0.027, 0.014, 8, 14);
  for (let i = 0; i < 240; i++) {
    const around = rnd() * Math.PI * 2;
    const out = Math.sqrt(rnd());
    const x = Math.cos(around) * out * 0.168;
    const z = Math.sin(around) * out * 0.19 - 0.015;
    const dome = Math.sqrt(Math.max(0, 1 - (x / 0.2) ** 2 - (z / 0.225) ** 2));
    const lift = 0.018 + 0.05 * Math.max(0, z / 0.19) + rnd() * 0.035 * (1 - out * 0.5);
    const y = 1.72 + 0.235 * dome + lift * dome;
    if (z > 0.12 && y < 1.88) continue;
    const c = new THREE.Mesh(curl.clone(), m.hair);
    c.position.set(x, y, z);
    c.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3);
    h.add(c);
  }
  h.add(egg([0, 1.9, -0.02], [0.158, 0.075, 0.18], m.hair));

  for (const s of [-1, 1]) {
    h.add(egg([s * 0.074, 1.713, 0.212], [0.034, 0.0165, 0.012], m.white));
    h.add(egg([s * 0.072, 1.713, 0.222], [0.0145, 0.0145, 0.006], m.iris));
    h.add(tube([[s * 0.037, 1.726, 0.222], [s * 0.074, 1.735, 0.228], [s * 0.113, 1.724, 0.21]], 0.006, m.hair));
    h.add(tube([[s * 0.028, 1.762, 0.228], [s * 0.078, 1.778, 0.226], [s * 0.132, 1.763, 0.192]], 0.0135, m.hair));
    h.add(egg([s * 0.2, 1.68, -0.005], [0.024, 0.068, 0.045], m.skin));
  }
  h.add(tube([[0, 1.72, 0.222], [0, 1.65, 0.252], [0, 1.622, 0.262]], 0.017, m.skin));
  h.add(egg([0, 1.62, 0.246], [0.036, 0.024, 0.026], m.skin));
  h.add(tube([[-0.062, 1.562, 0.198], [-0.022, 1.552, 0.22], [0, 1.555, 0.221], [0.022, 1.552, 0.22], [0.062, 1.562, 0.198]], 0.008, m.lip));
  h.add(egg([0, 1.538, 0.205], [0.042, 0.012, 0.016], m.lip));
}

function shoe(leg: Joint, s: number, y: number, m: Mats) {
  leg.inner.add(egg([s * 0.29, y, 0.08], [0.135, 0.105, 0.25], m.shoes));
  leg.inner.add(egg([s * 0.29, y - 0.07, 0.08], [0.147, 0.052, 0.265], m.sole));
}

function person(g: THREE.Group, m: Mats, lower: boolean): Rig {
  const rig: Rig = {
    arms: [-1, 1].map((s) => joint(g, [s * 0.44, 1.02, 0])),
    legs: [-1, 1].map((s) => joint(g, [s * 0.2, lower ? 0.72 : -0.25, 0])),
    head: joint(g, [0, 1.35, 0]),
  };
  head(rig, m);
  const foot = lower ? -1.68 : -1.82;
  if (lower) {
    g.add(loft([
      { c: [0, 1.05, 0], rx: 0.37, rz: 0.235 },
      { c: [0, 1.25, 0], rx: 0.39, rz: 0.24 },
      { c: [0, 1.46, 0], rx: 0.34, rz: 0.2 },
      { c: [0, 1.55, 0], rx: 0.13, rz: 0.12 },
    ], m.white, { folds: 0.005 }));
    rig.head.pivot.position.y += 0.22;
    for (const [i, s] of [-1, 1].entries()) {
      rig.arms[i].inner.add(tube([[s * 0.32, 1.38, 0], [s * 0.56, 1.14, 0]], 0.11, m.white));
      rig.arms[i].inner.add(tube([[s * 0.54, 1.18, 0], [s * 0.66, 0.65, 0.02], [s * 0.68, 0.22, 0.06]], 0.07, m.skin));
      rig.arms[i].inner.add(egg([s * 0.685, 0.14, 0.07], [0.065, 0.12, 0.05], m.skin));
      rig.legs[i].inner.add(tube([[s * 0.24, 0.1, 0], [s * 0.29, foot, 0]], 0.075, m.skin));
    }
  } else {
    g.add(loft([
      { c: [0, -0.52, 0], rx: 0.36, rz: 0.22 },
      { c: [0, -0.32, 0], rx: 0.47, rz: 0.265 },
      { c: [0, -0.05, 0], rx: 0.46, rz: 0.25 },
    ], m.jeans));
    for (const [i, s] of [-1, 1].entries()) {
      rig.legs[i].inner.add(loft([
        { c: [s * 0.2, -0.25, 0], rx: 0.25, rz: 0.25 },
        { c: [s * 0.25, -0.75, 0], rx: 0.21, rz: 0.21 },
        { c: [s * 0.28, -1.25, 0], rx: 0.18, rz: 0.18 },
        { c: [s * 0.29, -1.74, 0], rx: 0.17, rz: 0.165 },
      ], m.jeans, { folds: 0.025 }));
    }
  }
  [-1, 1].forEach((s, i) => shoe(rig.legs[i], s, foot, m));
  return rig;
}

/** Relaxed walk-on-the-spot: arms and legs swing, body bobs, head looks around. */
function motion(g: THREE.Group, rig: Rig, lower: boolean) {
  return (t: number) => {
    const step = Math.sin(t * 2.6);
    rig.arms.forEach((arm, i) => {
      arm.pivot.rotation.x = (i ? 1 : -1) * step * 0.2;
      arm.pivot.rotation.z = (i ? 1 : -1) * (0.025 + 0.02 * Math.sin(t * 1.3));
    });
    rig.legs.forEach((leg, i) => { leg.pivot.rotation.x = (i ? -1 : 1) * step * 0.13; });
    rig.head.pivot.rotation.y = Math.sin(t * 0.8) * 0.28;
    g.position.y = (lower ? -0.36 : 0) + Math.abs(Math.cos(t * 2.6)) * 0.025;
  };
}

function upperBody(g: THREE.Group, m: Mats, kind: GarmentKind, rig: Rig) {
  const puffer = kind === "puffer";
  const short = kind === "tee" || kind === "polo" || kind === "zip-polo";
  const collared = kind === "collar-sweat" || kind === "collar-jacket" || kind === "zip-polo";
  const hoodie = kind === "hoodie" || kind === "zip-hoodie";
  const jacket = kind === "collar-jacket" || kind === "bomber" || kind === "denim" || kind === "zip-jacket" || puffer;
  const ribbed = hoodie || kind === "crewneck" || kind === "collar-sweat" || kind === "bomber";
  const bulk = puffer ? 1.14 : hoodie || jacket ? 1.06 : 1;
  const hem = kind === "bomber" || kind === "denim" || kind === "collar-jacket" ? -0.18 : -0.34;

  g.add(loft([
    { c: [0, hem, 0], rx: 0.57 * bulk, rz: 0.31 * bulk },
    { c: [0, 0.2, 0], rx: 0.53 * bulk, rz: 0.29 * bulk },
    { c: [0, 0.65, 0], rx: 0.58 * bulk, rz: 0.33 * bulk },
    { c: [0, 0.96, 0], rx: 0.63 * bulk, rz: 0.3 * bulk },
    { c: [0, 1.15, 0], rx: 0.5 * bulk, rz: 0.24 * bulk },
    { c: [0, 1.27, 0], rx: 0.2, rz: 0.17 },
  ], m.cloth, { quilt: puffer ? 6 : 0, steps: puffer ? 96 : 48 }));

  for (const [i, s] of [-1, 1].entries()) {
    const arm = rig.arms[i].inner;
    if (short) arm.add(tube([[s * 0.8, 0.64, 0], [s * 0.88, 0.2, 0.02], [s * 0.93, -0.3, 0.06]], 0.082, m.skin));
    arm.add(egg([s * (short ? 0.94 : 0.99), short ? -0.42 : -0.53, short ? 0.07 : 0.065], [0.068, 0.125, 0.055], m.skin));
    const sleeve: Ring[] = short
      ? [
          { c: [s * 0.4, 1.0, 0], rx: 0.17, rz: 0.19 },
          { c: [s * 0.66, 0.9, 0], rx: 0.18, rz: 0.17 },
          { c: [s * 0.86, 0.52, 0.01], rx: 0.14, rz: 0.13 },
        ]
      : [
          { c: [s * 0.4, 1.01, 0], rx: 0.17 * bulk, rz: 0.2 * bulk },
          { c: [s * 0.68, 0.86, 0], rx: 0.18 * bulk, rz: 0.18 * bulk },
          { c: [s * 0.85, 0.36, 0], rx: 0.15 * bulk, rz: 0.15 * bulk },
          { c: [s * 0.94, -0.1, 0.03], rx: 0.13 * bulk, rz: 0.13 * bulk },
          { c: [s * 0.97, -0.34, 0.05], rx: 0.085, rz: 0.085 },
        ];
    arm.add(loft(sleeve, kind === "zip-polo" ? m.cream : m.cloth, { quilt: puffer ? 5 : 0, steps: puffer ? 80 : 48, folds: 0.025 }));
    if (!short && (ribbed || puffer)) {
      arm.add(loft([
        { c: [s * 0.968, -0.32, 0.048], rx: 0.092, rz: 0.092 },
        { c: [s * 0.985, -0.46, 0.06], rx: 0.084, rz: 0.084 },
      ], m.trim, { steps: 8, folds: 0 }));
    }
  }

  if (ribbed) {
    g.add(loft([
      { c: [0, hem - 0.13, 0], rx: 0.54 * bulk, rz: 0.295 * bulk },
      { c: [0, hem + 0.01, 0], rx: 0.575 * bulk, rz: 0.315 * bulk },
    ], m.trim, { steps: 6, folds: 0 }));
  }

  /** Depth of the cloth surface at (x, y), so seams and pockets sit on it from every angle. */
  const on = (x: number, y: number, lift = 0.008): V => {
    const ys = [-0.34, 0.2, 0.65, 0.96, 1.15, 1.27];
    const xs = [0.57, 0.53, 0.58, 0.63, 0.5, 0.2].map((v, i) => (i === 5 ? v : v * bulk));
    const zs = [0.31, 0.29, 0.33, 0.3, 0.24, 0.17].map((v, i) => (i === 5 ? v : v * bulk));
    ys[0] = hem;
    const cy = Math.min(Math.max(y, hem), 1.27);
    const i = Math.max(1, ys.findIndex((v) => v >= cy));
    const t = (cy - ys[i - 1]) / (ys[i] - ys[i - 1]);
    const rx = THREE.MathUtils.lerp(xs[i - 1], xs[i], t);
    const rz = THREE.MathUtils.lerp(zs[i - 1], zs[i], t);
    const c = Math.min(Math.pow(Math.min(Math.abs(x) / rx, 1), 1 / 0.85), 1);
    const puff = puffer ? 0.025 : 0;
    return [x, y, rz * Math.pow(Math.sqrt(1 - c * c), 0.9) + lift + puff];
  };
  const z = on(0, 0.5, 0)[2];
  // Neck finish.
  if (hoodie) {
    // Hood resting on the back, with its opening rolled round the neck.
    g.add(loft([
      { c: [0, 1.3, -0.12], rx: 0.25, rz: 0.1 },
      { c: [0, 1.17, -0.27], rx: 0.37, rz: 0.17 },
      { c: [0, 0.87, -0.35], rx: 0.3, rz: 0.12 },
      { c: [0, 0.62, -0.34], rx: 0.02, rz: 0.02 },
    ], m.cloth, { folds: 0.02 }));
    g.add(tube([[0, 0.98, 0.3], [-0.2, 1.17, 0.22], [-0.27, 1.32, -0.02], [0, 1.4, -0.22], [0.27, 1.32, -0.02], [0.2, 1.17, 0.22], [0, 0.98, 0.3]], 0.062, m.trim));
    for (const s of [-1, 1]) {
      g.add(tube([[s * 0.07, 1.02, 0.33], on(s * 0.1, 0.78, 0.04), on(s * 0.11, 0.5, 0.035)], 0.012, m.line));
      g.add(ball(on(s * 0.11, 0.48, 0.035), 0.022, m.metal));
    }
  } else if (kind === "polo" || kind === "shirt" || kind === "denim" || collared) {
    const flapMaterial = kind === "collar-jacket" ? m.accent : kind === "zip-polo" ? m.cream : m.trim;
    for (const s of [-1, 1]) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0); shape.lineTo(s * 0.2, 0.07); shape.lineTo(s * 0.25, -0.14); shape.lineTo(s * 0.06, -0.09); shape.closePath();
      const flap = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: false }), flapMaterial);
      flap.position.set(s * 0.015, 1.23, 0.19);
      flap.rotation.x = -0.38;
      g.add(flap);
    }
    g.add(loft([{ c: [0, 1.22, 0], rx: 0.205, rz: 0.175 }, { c: [0, 1.33, 0], rx: 0.17, rz: 0.15 }], flapMaterial, { steps: 4, folds: 0 }));
  } else {
    const high = jacket ? 1.4 : 1.3;
    g.add(loft([{ c: [0, 1.23, 0], rx: 0.215, rz: 0.185 }, { c: [0, high, 0], rx: 0.185, rz: 0.16 }], m.trim, { steps: 4, folds: 0 }));
  }

  // Closure down the front.
  const bottom = ribbed ? hem - 0.1 : hem + 0.01;
  const front: V[] = [bottom, 0.2, 0.65, 0.96, 1.15].map((y) => on(0, y, 0.01));
  if (kind === "zip-hoodie" || kind === "collar-jacket" || kind === "zip-jacket" || kind === "bomber" || puffer) {
    g.add(tube(front, 0.017, m.metal));
    g.add(ball(on(0, 1.0, 0.025), 0.032, m.metal));
  }
  if (kind === "shirt" || kind === "denim" || kind === "polo") {
    g.add(tube(kind === "polo" ? front.slice(3) : front, 0.022, m.trim));
    const buttons = kind === "polo" ? [1.1, 0.98] : [1.02, 0.78, 0.52, 0.26, 0];
    for (const y of buttons) g.add(ball(on(0, y, 0.03), 0.025, m.metal));
  }

  if (kind === "zip-polo") g.add(tube(front.slice(3), 0.02, m.metal));
  if (kind === "collar-sweat") {
    g.add(tube(front.slice(3), 0.03, m.trim));
    for (const y of [1.1, 0.98]) g.add(ball(on(0, y, 0.045), 0.027, m.line));
  }

  // Pockets.
  const seam = (points: [number, number][], r = 0.012) => g.add(tube(points.map(([x, y]) => on(x, y)), r, m.line));
  if (kind === "hoodie") {
    seam([[-0.24, 0.3], [0, 0.31], [0.24, 0.3]]);
    for (const s of [-1, 1]) seam([[s * 0.24, 0.3], [s * 0.31, 0.16], [s * 0.37, 0.02], [s * 0.38, -0.2]]);
  } else if (hoodie || jacket) {
    for (const s of [-1, 1]) seam([[s * 0.24, 0.28], [s * 0.29, 0.15], [s * 0.34, 0.02]], 0.015);
  }
  if (kind === "denim") {
    for (const s of [-1, 1]) seam([[s * 0.13, 0.75], [s * 0.27, 0.755], [s * 0.4, 0.76]], 0.013);
  }
  if (kind === "tee" || kind === "crewneck") seam([[0.16, 0.74], [0.25, 0.74], [0.34, 0.74]]);
}

function lowerBody(g: THREE.Group, m: Mats, kind: GarmentKind, rig: Rig) {
  const shorts = kind === "shorts";
  const joggers = kind === "joggers";
  g.add(loft([
    { c: [0, 0.48, 0], rx: 0.34, rz: 0.2 },
    { c: [0, 0.68, 0], rx: 0.47, rz: 0.27 },
    { c: [0, 1.0, 0], rx: 0.4, rz: 0.26 },
    { c: [0, 1.1, 0], rx: 0.385, rz: 0.255 },
  ], m.cloth));
  g.add(loft([{ c: [0, 1.07, 0], rx: 0.4, rz: 0.268 }, { c: [0, 1.2, 0], rx: 0.385, rz: 0.258 }], m.trim, { steps: 4, folds: 0 }));

  for (const [i, s] of [-1, 1].entries()) {
    const limb = rig.legs[i].inner;
    const leg: Ring[] = shorts
      ? [
          { c: [s * 0.2, 0.72, 0], rx: 0.25, rz: 0.26 },
          { c: [s * 0.25, 0.3, 0], rx: 0.23, rz: 0.23 },
          { c: [s * 0.28, -0.12, 0], rx: 0.21, rz: 0.21 },
        ]
      : [
          { c: [s * 0.2, 0.72, 0], rx: 0.25, rz: 0.26 },
          { c: [s * 0.24, 0.15, 0], rx: 0.22, rz: 0.22 },
          { c: [s * 0.27, -0.6, 0], rx: joggers ? 0.17 : 0.2, rz: joggers ? 0.17 : 0.19 },
          { c: [s * 0.29, -1.45, 0], rx: joggers ? 0.1 : 0.185, rz: joggers ? 0.1 : 0.17 },
        ];
    limb.add(loft(leg, m.cloth, { folds: 0.025 }));
    if (joggers) limb.add(loft([{ c: [s * 0.289, -1.43, 0], rx: 0.108, rz: 0.108 }, { c: [s * 0.292, -1.6, 0], rx: 0.098, rz: 0.098 }], m.trim, { steps: 4, folds: 0 }));
    g.add(tube([[s * 0.17, 1.02, 0.25], [s * 0.34, 0.8, 0.22]], 0.012, m.line));
    if (kind === "pants") limb.add(tube([[s * 0.47, 0.28, 0.06], [s * 0.48, -0.05, 0.07]], 0.04, m.trim));
  }
  g.add(tube([[0, 1.1, 0.268], [0, 0.85, 0.275], [0, 0.6, 0.24]], 0.012, m.line));
  if (joggers || shorts) {
    for (const s of [-1, 1]) g.add(tube([[s * 0.03, 1.13, 0.27], [s * 0.07, 0.85, 0.3]], 0.012, m.line));
  } else {
    g.add(ball([0, 1.135, 0.265], 0.028, m.metal));
  }
}

export function buildGarment(kind: GarmentKind, m: Mats) {
  const group = new THREE.Group();
  const lower = kind === "pants" || kind === "joggers" || kind === "shorts";
  const rig = person(group, m, lower);
  if (lower) lowerBody(group, m, kind, rig);
  else upperBody(group, m, kind, rig);
  const animate = motion(group, rig, lower);
  group.scale.set(0.87, 1, 0.88);
  rig.head.pivot.scale.set(1.08, 1, 1.08);
  animate(0.35);
  group.userData.animate = animate;
  return group;
}

/** Scene, camera and lights shared by the live viewer and the catalogue renders. */
export const CAMERA_DISTANCE = 8.4;
export function createStudio() {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.35, CAMERA_DISTANCE);
  camera.lookAt(0, 0.04, 0);
  scene.add(new THREE.HemisphereLight("#ffffff", "#77736a", 1.5));
  const key = new THREE.DirectionalLight("#fff4e6", 1.9);
  key.position.set(2.5, 3.5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight("#dfe8ff", 1.4);
  rim.position.set(-3.5, 2, -3);
  scene.add(rim);
  return { scene, camera };
}

export function disposeGroup(group: THREE.Object3D) {
  group.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
}
