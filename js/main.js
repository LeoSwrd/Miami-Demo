import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DebugPanel } from './debug.js';
import { createEnvironment } from './environment.js';
import { createMap } from './map.js';
import { createBuildings } from './buildings.js';
import { ModelLoader } from './modelLoader.js';

// 1. Önce Debug Paneli başlat (olası başlangıç hatalarını yakalamak için)
let controls;
let camera;

const debug = new DebugPanel((preset) => setCameraPreset(preset));

// 2. Renderer (iPhone 60 FPS & keskin renk tonlaması)
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

// 3. Sahne & Kamera
const scene = new THREE.Scene();
camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.5, 600);

// 4. Dokunmatik Serbest Kamera (OrbitControls)
controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI / 2 - 0.03; // Yerin altına inmesini engelle
controls.minDistance = 8;
controls.maxDistance = 155;
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN
};

function setCameraPreset(mode) {
  if (mode === 'street') {
    camera.position.set(-8, 4.5, 52);
    controls.target.set(-14, 5, -15);
  } else if (mode === 'aerial') {
    camera.position.set(48, 52, 68);
    controls.target.set(-8, 2, 0);
  } else {
    // Varsayılan ikonik sahil açısı
    camera.position.set(28, 15, 48);
    controls.target.set(-12, 5, -5);
  }
  controls.update();
}

setCameraPreset('default');

// İlk dokunuşta alt ipucunu gizle
const touchHint = document.getElementById('touch-hint');
window.addEventListener('pointerdown', () => {
  touchHint?.classList.add('fade-out');
}, { once: true });

// 5. Harita ve Atmosfer Modüllerini Yükle
const env = createEnvironment(scene);
createMap(scene);
createBuildings(scene);

// Faz 2'de kullanılacak harici .glb yükleyici hazır örnek
window.modelLoader = new ModelLoader(debug);
debug.log('Miami sahil şeridi ve Art Deco binalar yüklendi.', 'info');

// 6. Ekran Döndürme (Dikey / Yatay Mod) Desteği
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// 7. Ana Oyun Döngüsü
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  env.update(elapsed);
  controls.update();

  renderer.render(scene, camera);
  debug.update(renderer, camera);
}

animate();