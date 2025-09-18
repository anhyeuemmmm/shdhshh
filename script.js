// === Setup scene, camera, renderer ===
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);
camera.position.set(0, 0, 400);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// === Light ===
const light = new THREE.PointLight(0xffffff, 1.2);
light.position.set(200, 200, 200);
scene.add(light);

// === 1. Heart Shape (particles) ===
function createHeartMesh() {
  // parametric heart shape
  const shape = new THREE.Shape();
  const x = t => 16 * Math.pow(Math.sin(t), 3);
  const y = t =>
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);

  const pts = [];
  for (let i = 0; i <= Math.PI * 2; i += 0.05) {
    pts.push(new THREE.Vector2(x(i), y(i)));
  }
  shape.setFromPoints(pts);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 8,
    bevelEnabled: false
  });

  const heartMesh = new THREE.Mesh(extrude, new THREE.MeshBasicMaterial());
  return heartMesh;
}

const baseHeart = createHeartMesh();

// Sample points on surface
const sampler = new THREE.MeshSurfaceSampler(baseHeart).build();
const particleCount = 3000;
const positions = new Float32Array(particleCount * 3);

const tempPosition = new THREE.Vector3();
for (let i = 0; i < particleCount; i++) {
  sampler.sample(tempPosition);
  positions.set([tempPosition.x, tempPosition.y, tempPosition.z], i * 3);
}

const heartGeo = new THREE.BufferGeometry();
heartGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const heartMat = new THREE.PointsMaterial({ color: 0xff4d6d, size: 1.8 });
const heartPoints = new THREE.Points(heartGeo, heartMat);
heartPoints.position.y = 60;
scene.add(heartPoints);

// === 2. Stars background ===
const starGeo = new THREE.BufferGeometry();
const starCount = 2000;
const starPos = [];
for (let i = 0; i < starCount; i++) {
  starPos.push(
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000
  );
}
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// === 3. Flying heart icons ===
const loaderTex = new THREE.TextureLoader();
const heartTexture = loaderTex.load(
  "https://cdn-icons-png.flaticon.com/512/833/833472.png"
);

const sprites = [];
for (let i = 0; i < 10; i++) {
  const mat = new THREE.SpriteMaterial({ map: heartTexture });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(25, 25, 1);
  scene.add(sprite);
  sprites.push({ sprite, angle: (i / 10) * Math.PI * 2 });
}

// === 4. Text circle ===
let textMesh;
const fontLoader = new THREE.FontLoader();
fontLoader.load(
  "https://threejs.org/examples/fonts/helvetiker_regular.typeface.json",
  font => {
    const textGeo = new THREE.TextGeometry("love you forever ♥ ", {
      font: font,
      size: 8,
      height: 1,
      curveSegments: 12
    });
    const textMat = new THREE.MeshBasicMaterial({ color: 0xffff66 });
    textMesh = new THREE.Mesh(textGeo, textMat);
    textGeo.center();
    textMesh.position.y = -120;
    scene.add(textMesh);
  }
);

// === Animate ===
function animate() {
  requestAnimationFrame(animate);

  heartPoints.rotation.y += 0.002;
  stars.rotation.y += 0.0005;

  // update sprite xoay quanh
  const time = Date.now() * 0.001;
  sprites.forEach((s, idx) => {
    const radius = 160;
    const angle = s.angle + time * 0.5;
    s.sprite.position.set(
      Math.cos(angle) * radius,
      50 + Math.sin(time * 2 + idx) * 20,
      Math.sin(angle) * radius
    );
  });

  if (textMesh) {
    textMesh.rotation.y += 0.01;
  }

  renderer.render(scene, camera);
}
animate();

// === Responsive ===
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
