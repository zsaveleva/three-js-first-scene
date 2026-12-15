import * as THREE from "three";

const canvas = document.querySelector("#scene");

// Создаём сцену.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x12101d);
scene.fog = new THREE.Fog(0x12101d, 9, 15);

// Настраиваем перспективную камеру.
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
camera.position.set(5.8, 4.1, 7.2);
camera.lookAt(0, 0.5, 0);

// Рендерер выводит сцену в canvas.
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

// Куб: ширина 2.4, высота 1.6, глубина 2.0.
const cubeGeometry = new THREE.BoxGeometry(2.4, 1.6, 2.0, 8, 8, 8);
const cubeMaterial = new THREE.MeshStandardMaterial({
  color: 0x6c63ff,
  roughness: 0.28,
  metalness: 0.18,
});
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
cube.position.y = 0.15;
cube.rotation.set(-0.08, 0.58, 0.04);
cube.castShadow = true;
cube.receiveShadow = true;
scene.add(cube);

// На плоскость падает тень от куба.
const floorGeometry = new THREE.CircleGeometry(5.2, 96);
const floorMaterial = new THREE.MeshStandardMaterial({
  color: 0x1b1828,
  roughness: 0.84,
  metalness: 0.02,
});
const floor = new THREE.Mesh(floorGeometry, floorMaterial);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.68;
floor.receiveShadow = true;
scene.add(floor);

// Добавляем общий и направленный свет.
const ambientLight = new THREE.HemisphereLight(0xcac7ff, 0x20182e, 1.6);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 4.2);
keyLight.position.set(4, 7, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 20;
keyLight.shadow.camera.left = -5;
keyLight.shadow.camera.right = 5;
keyLight.shadow.camera.top = 5;
keyLight.shadow.camera.bottom = -5;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x8c73ff, 3.2);
rimLight.position.set(-5, 3, -3);
scene.add(rimLight);

let targetRotationX = cube.rotation.x;
let targetRotationY = cube.rotation.y;
let isDragging = false;
let previousPointer = { x: 0, y: 0 };

canvas.addEventListener("pointerdown", (event) => {
  isDragging = true;
  previousPointer = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener("pointermove", (event) => {
  if (!isDragging) return;

  const deltaX = event.clientX - previousPointer.x;
  const deltaY = event.clientY - previousPointer.y;
  targetRotationY += deltaX * 0.008;
  targetRotationX += deltaY * 0.008;
  previousPointer = { x: event.clientX, y: event.clientY };
});

canvas.addEventListener("pointerup", (event) => {
  isDragging = false;
  canvas.releasePointerCapture(event.pointerId);
});

function resizeRenderer() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const pixelRatio = renderer.getPixelRatio();
  const needsResize =
    canvas.width !== Math.floor(width * pixelRatio) ||
    canvas.height !== Math.floor(height * pixelRatio);

  if (!needsResize) return;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

const clock = new THREE.Clock();

function animate() {
  const elapsed = clock.getElapsedTime();

  if (!isDragging) {
    targetRotationY += 0.0022;
  }

  cube.rotation.x = THREE.MathUtils.lerp(cube.rotation.x, targetRotationX, 0.08);
  cube.rotation.y = THREE.MathUtils.lerp(cube.rotation.y, targetRotationY, 0.08);
  cube.position.y = 0.15 + Math.sin(elapsed * 1.4) * 0.035;

  resizeRenderer();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

animate();
