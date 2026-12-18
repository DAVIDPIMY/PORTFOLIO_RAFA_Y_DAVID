import * as T from "./three.js";
import { RoomEnvironment } from "./room.js";
const rand = Math.random,
  signed = () => 2 * rand() - 1,
  tau = 2 * Math.PI;
export function build(scene) {
  const doll = new T.Group(),
    parts = [],
    strip = new T.Object3D(),
    items = [];
  scene.add(doll);
  const silver = new T.MeshStandardMaterial({
    color: 0xeeeeff,
    metalness: 0.92,
    roughness: 0.24,
  });
  const rose = new T.MeshStandardMaterial({
    color: 0xff799a,
    metalness: 0.52,
    roughness: 0.32,
  });
  const ink = new T.MeshStandardMaterial({ color: 0x191426, roughness: 0.28 });
  const sphere = new T.SphereGeometry(1, 24, 16);
  function ball(x, y, z, w, h, d, mat = silver, angle = 0) {
    const m = new T.Mesh(sphere, mat);
    m.position.set(x, y, z);
    m.rotation.z = angle;
    m.scale.set(w, h, d);
    doll.add(m);
    parts.push(m);
    return m;
  }
  function fur(x, y, z, w, h, d, angle = 0) {
    const b = ball(x, y, z, w, h, d, silver, angle);
    b.updateMatrix();
    const orient = new T.Quaternion().setFromAxisAngle(
      new T.Vector3(0, 0, 1),
      angle,
    );
    let rows = Math.ceil(h * 15);
    for (let j = 0; j < rows; j++) {
      let v = 1 - (2 * (j + 0.5)) / rows,
        r = Math.sqrt(1 - v * v),
        n = Math.ceil((tau * r * Math.max(w, d)) / 0.076);
      for (let i = 0; i < n; i++) {
        let a = (tau * (i + j * 0.38)) / n;
        strip.position
          .set((r + 0.04) * Math.sin(a), v, (r + 0.04) * Math.cos(a))
          .applyMatrix4(b.matrix);
        strip.rotation.set(-0.22 + signed() * 0.18, a, signed() * 0.12, "YXZ");
        strip.quaternion.premultiply(orient);
        strip.scale.set(0.075 + rand() * 0.028, 0.16 + rand() * 0.095, 1);
        items.push([
          strip.position.clone(),
          strip.quaternion.clone(),
          strip.scale.clone(),
        ]);
      }
    }
  }
  fur(-0.19, 0, 0, 1.13, 0.56, 0.52);
  for (let side of [-1, 1]) {
    for (let x of [-0.92, 0.51]) {
      let dx = x < 0 ? -0.09 : 0.08;
      fur(x + dx, -0.72, 0.28 * side, 0.195, 0.56, 0.19, dx);
      ball(x + 1.5 * dx, -1.23, 0.28 * side, 0.21, 0.14, 0.21, ink);
    }
  }
  fur(0.77, 0.58, 0, 0.37, 0.8, 0.37, -0.37);
  fur(1.18, 1.14, 0, 0.53, 0.43, 0.42, -0.15);
  ball(1.61, 1.02, 0, 0.35, 0.28, 0.36, rose, -0.16);
  for (let s of [-1, 1]) {
    let ear = ball(0.97, 1.72, s * 0.235, 0.139, 0.443, 0.128, silver, 0.34);
    ear.rotation.x = s * 0.28;
    let inner = ball(1.055, 1.74, s * 0.268, 0.072, 0.33, 0.089, rose, 0.34);
    inner.rotation.x = s * 0.28;
    ball(1.29, 1.25, s * 0.423, 0.117, 0.138, 0.058, ink);
    ball(
      1.33,
      1.3,
      s * 0.477,
      0.033,
      0.033,
      0.02,
      new T.MeshBasicMaterial({ color: 0xffffff }),
    );
    ball(1.918, 1.066, s * 0.136, 0.032, 0.053, 0.05, ink);
  }
  for (let i = 0; i < 7; i++)
    ball(0.44 + 0.056 * i, 0.47 + i * 0.16, 0, 0.155, 0.157, 0.121, rose);
  for (let i = 0; i < 10; i++)
    ball(
      -1.16 - 0.063 * i,
      0.22 + 0.095 * i - 0.018 * i * i,
      0,
      0.091,
      0.14,
      0.09,
      silver,
      -0.25,
    );
  fur(-1.75, -0.63, 0, 0.135, 0.31, 0.14);
  const foil = silver.clone();
  foil.side = T.DoubleSide;
  const strips = new T.InstancedMesh(new T.PlaneGeometry(), foil, items.length);
  strips.frustumCulled = false;
  doll.add(strips);
  items.forEach(([p, q, s], i) => {
    strips.setMatrixAt(i, new T.Matrix4().compose(p, q, s));
    strips.setColorAt(i, new T.Color().setScalar(0.6 + rand() * 0.65));
  });
  const debris = items.map(
    ([p]) =>
      new T.Vector3(
        p.x * 2 + signed() * 3,
        p.y * 2 + signed() * 3 + 2,
        signed() * 4,
      ),
  );
  function scatter(t) {
    items.forEach(([p, q, s], i) => {
      obj3.position.copy(p).addScaledVector(debris[i], t);
      obj3.position.y -= 6 * t * t;
      obj3.quaternion.copy(q);
      obj3.rotateX(t * (6 + (i % 14)));
      obj3.rotateZ(t * ((i % 13) - 6));
      obj3.scale.copy(s).multiplyScalar(Math.max(0, 1 - t));
      obj3.updateMatrix();
      strips.setMatrixAt(i, obj3.matrix);
    });
    strips.instanceMatrix.needsUpdate = true;
  }
  const obj3 = new T.Object3D();
  return { doll, parts, strips, scatter };
}
export function mount(host, done) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 40);
  cam.position.z = 10;
  let pm = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment(renderer);
  scene.environment = pm.fromScene(room, 0.025).texture;
  pm.dispose();
  room.dispose();
  const key = new T.DirectionalLight(0xfff2ea, 2.1);
  key.position.set(4, 6, 3);
  scene.add(key);
  const rim = new T.DirectionalLight(0xb2cfff, 2.5);
  rim.position.set(-4, 1, -1);
  scene.add(rim);
  const { doll, parts, strips, scatter } = build(scene),
    pivot = new T.Group();
  scene.add(pivot);
  pivot.add(doll);
  pivot.position.y = 3.55;
  doll.position.y = -3.93;
  const rope = new T.Mesh(
    new T.CylinderGeometry(0.018, 0.018, 3.47),
    new T.MeshBasicMaterial({ color: 0x7b6652 }),
  );
  pivot.add(rope);
  rope.position.y = -1.7;
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    let a = (tau * i) / 10,
      r = i % 2 ? 0.44 : 1;
    shape[i ? "lineTo" : "moveTo"](r * Math.sin(a), r * Math.cos(a));
  }
  shape.closePath();
  const stars = new T.InstancedMesh(
    new T.ShapeGeometry(shape),
    new T.MeshBasicMaterial({ side: T.DoubleSide }),
    160,
  );
  stars.frustumCulled = false;
  stars.visible = false;
  scene.add(stars);
  const obj = new T.Object3D(),
    particles = Array.from({ length: 160 }, (_, i) => {
      stars.setColorAt(
        i,
        new T.Color(
          [0xff2669, 0xffb900, 0x172cce, 0x32bd93, 0xe5341f, 0xb19beb][i % 6],
        ),
      );
      let a = rand() * tau,
        v = 2 + rand() * 6;
      return [Math.cos(a) * v, Math.sin(a) * v + 3, rand() * 0.14 + 0.045];
    });
  let start = 0,
    hit = 0,
    frame = 0,
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!h || !w) return;
    renderer.setSize(w, h, false);
    let r = w / h,
      y = Math.max(2.55, 2.53 / r);
    cam.top = y;
    cam.bottom = -y;
    cam.right = y * r;
    cam.left = -cam.right;
    cam.updateProjectionMatrix();
    pivot.position.y = y + 0.7;
    doll.position.y = -y - 1.04;
    rope.scale.y = (y + 0.6) / 3.47;
    rope.position.y = -(y + 0.55) / 2;
  }
  new ResizeObserver(resize).observe(host);
  function tick(now) {
    let t = reduce ? 0 : (now - start) / 1000;
    pivot.rotation.z = 0.145 * Math.sin(2.38 * t);
    doll.rotation.y = -0.53 + 0.28 * Math.sin(t * 1.8);
    doll.rotation.x = 0.08 * Math.cos(t * 2);
    if (hit) {
      let u = Math.max(0, (now - hit) / 1000);
      doll.scale.setScalar(
        1 + Math.sin(Math.min(1, u / 0.13) * Math.PI) * 0.14,
      );
      if (u > 0.12) {
        parts.forEach((m) => (m.visible = false));
        rope.visible = false;
        stars.visible = true;
        u -= 0.12;
        scatter(u);
        particles.forEach(([x, y, r], i) => {
          obj.position.set(x * u, y * u - 6 * u * u, 0);
          obj.rotation.set(i + 4 * u, 0.8 * Math.sin(i + u * 6), i + u * x);
          obj.scale.setScalar(r * Math.max(0, 1 - u * 0.84));
          obj.updateMatrix();
          stars.setMatrixAt(i, obj.matrix);
        });
        stars.instanceMatrix.needsUpdate = true;
        if (u > 1.12) {
          done();
          return;
        }
      }
    }
    renderer.render(scene, cam);
    if (!reduce) frame = requestAnimationFrame(tick);
  }
  const stop = () => cancelAnimationFrame(frame);
  host.replaceChildren(renderer.domElement);
  return {
    stop,
    start() {
      stop();
      hit = 0;
      start = performance.now();
      scatter(0);
      parts.forEach((m) => (m.visible = true));
      rope.visible = true;
      stars.visible = false;
      doll.scale.setScalar(1);
      resize();
      tick(start);
    },
    burst() {
      if (reduce) return done();
      if (!hit) hit = performance.now();
    },
  };
}
