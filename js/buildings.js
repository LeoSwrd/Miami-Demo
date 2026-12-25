import * as THREE from 'three';

// Mobil 60 FPS için tek draw-call ile parlak otel pencere dokusu üretir
function createArtDecoWindowTexture(wallHex, glowHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  // Yatay Art Deco mimari çizgiler
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  for (let y = 0; y < 256; y += 64) {
    ctx.fillRect(0, y, 256, 5);
  }

  // Pencere ızgarası
  const cols = 4;
  const rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = 18 + c * 60;
      const y = 16 + r * 64;
      const isLit = (r * 3 + c * 7) % 3 !== 0;

      ctx.fillStyle = isLit ? glowHex : '#1b1d36';
      ctx.fillRect(x, y, 36, 38);

      // Pencere çerçevesi
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 36, 38);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createBuildings(scene) {
  const group = new THREE.Group();

  // Ocean Drive Art Deco Otel ve Kulüp Dizilimi
  const specs = [
    { z: -112, w: 18, h: 17, d: 15, wall: '#f8d5d0', trim: '#ffffff', neon: 0xff2a85, win: '#ffe4a3' },
    { z: -88,  w: 20, h: 24, d: 16, wall: '#c6f6eb', trim: '#f8fafc', neon: 0x00f0ff, win: '#b5f8ff' },
    { z: -62,  w: 17, h: 15, d: 14, wall: '#fef0c7', trim: '#ffffff', neon: 0xffbe0b, win: '#ffe599' },
    { z: -38,  w: 22, h: 29, d: 17, wall: '#f3d1f4', trim: '#ffffff', neon: 0xff2a85, win: '#ffd6f6' },
    { z: -11,  w: 19, h: 20, d: 16, wall: '#d8f3dc', trim: '#ffffff', neon: 0x00f5d4, win: '#fff1b8' },
    { z: 15,   w: 21, h: 26, d: 16, wall: '#ffd6ba', trim: '#ffffff', neon: 0xff5400, win: '#ffe4a3' },
    { z: 42,   w: 18, h: 18, d: 15, wall: '#e0e7ff', trim: '#ffffff', neon: 0x38bdf8, win: '#bae6fd' },
    { z: 68,   w: 22, h: 31, d: 17, wall: '#fce7f3', trim: '#ffffff', neon: 0xff2a85, win: '#fef08a' },
    { z: 95,   w: 19, h: 16, d: 15, wall: '#ccfbf1', trim: '#ffffff', neon: 0x00f0ff, win: '#fde68a' },
    { z: 118,  w: 18, h: 22, d: 15, wall: '#fef3c7', trim: '#ffffff', neon: 0xd946ef, win: '#fbcfe8' }
  ];

  specs.forEach((b) => {
    const building = buildArtDecoHotel(b);
    // Binaların ön cephesi X = -22 hizasında, okyanusa (+X) bakıyor
    building.position.set(-22 - b.d / 2, 0, b.z);
    group.add(building);
  });

  // Ocean Drive Sokak Lambaları (Doğu ve Batı kaldırımları)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 });
  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffb703,
    emissiveIntensity: 2.2
  });
  const glowConeMat = new THREE.MeshBasicMaterial({
    color: 0xff9e64,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  for (let z = -120; z <= 120; z += 24) {
    group.add(createStreetLamp(-3.1, z, -1, poleMat, bulbMat, glowConeMat));
    group.add(createStreetLamp(-16.9, z + 12, 1, poleMat, bulbMat, glowConeMat));
  }

  scene.add(group);
  return group;
}

function buildArtDecoHotel({ w, h, d, wall, trim, neon, win }) {
  const bGroup = new THREE.Group();

  const facadeTex = createArtDecoWindowTexture(wall, win);
  facadeTex.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 9)));

  const wallMat = new THREE.MeshStandardMaterial({
    color: wall,
    roughness: 0.72
  });

  const facadeMat = new THREE.MeshStandardMaterial({
    map: facadeTex,
    emissiveMap: facadeTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.28,
    roughness: 0.6
  });

  // Ana Gövde (Ön cephe +X olduğu için material array'de index 0 ön cephedir)
  const mainBody = new THREE.Mesh(
    new THREE.BoxGeometry(d, h, w),
    [facadeMat, wallMat, wallMat, wallMat, facadeMat, facadeMat]
  );
  mainBody.position.y = h / 2;
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  bGroup.add(mainBody);

  // Basamaklı Art Deco Çatı Tacı
  const crownMat = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.55 });
  const crown1 = new THREE.Mesh(new THREE.BoxGeometry(d * 0.75, 2.2, w * 0.65), crownMat);
  crown1.position.set(d * 0.08, h + 1.1, 0);
  crown1.castShadow = true;
  bGroup.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.BoxGeometry(d * 0.45, 2.0, w * 0.35), crownMat);
  crown2.position.set(d * 0.14, h + 3.0, 0);
  bGroup.add(crown2);

  // Parlayan Neon Şeritler (Çatı kenarı + dikey Art Deco kule şeridi)
  const neonMat = new THREE.MeshStandardMaterial({
    color: neon,
    emissive: neon,
    emissiveIntensity: 2.0,
    roughness: 0.2
  });

  const topNeon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, w + 0.3), neonMat);
  topNeon.position.set(d / 2 + 0.12, h - 0.5, 0);
  bGroup.add(topNeon);

  const midNeon = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, w + 0.2), neonMat);
  midNeon.position.set(d / 2 + 0.12, 4.4, 0);
  bGroup.add(midNeon);

  // Dikey neon otel tabelası (Blade Sign)
  const verticalNeon = new THREE.Mesh(new THREE.BoxGeometry(1.1, h * 0.48, 0.38), neonMat);
  verticalNeon.position.set(d / 2 + 0.55, h * 0.62, 0);
  bGroup.add(verticalNeon);

  // Giriş Tentesi (Art Deco Canopy)
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, w * 0.42), crownMat);
  awning.position.set(d / 2 + 1.2, 3.8, 0);
  awning.castShadow = true;
  bGroup.add(awning);

  // Sıcak Parlayan Otel Girişi
  const lobbyGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.2, 3.3, w * 0.34),
    new THREE.MeshStandardMaterial({
      color: 0xffedd5,
      emissive: 0xffb703,
      emissiveIntensity: 1.1
    })
  );
  lobbyGlow.position.set(d / 2 + 0.05, 1.65, 0);
  bGroup.add(lobbyGlow);

  return bGroup;
}

function createStreetLamp(x, z, armDirX, poleMat, bulbMat, glowConeMat) {
  const lamp = new THREE.Group();

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 6.2, 6), poleMat);
  pole.position.y = 3.1;
  pole.castShadow = true;
  lamp.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), poleMat);
  arm.position.set(armDirX * 0.65, 6.1, 0);
  lamp.add(arm);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), bulbMat);
  bulb.position.set(armDirX * 1.25, 5.95, 0);
  lamp.add(bulb);

  // Performans dostu sahte ışık huzmesi (PointLight yerine sıfır FPS kaybı)
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.3, 5.8, 10, 1, true), glowConeMat);
  cone.position.set(armDirX * 1.25, 3.0, 0);
  lamp.add(cone);

  lamp.position.set(x, 0.12, z);
  return lamp;
}