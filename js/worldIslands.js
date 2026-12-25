import * as THREE from 'three';

function createCheckeredFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const even = ((x / step) + (y / step)) % 2 === 0;
      ctx.fillStyle = even ? '#f8e9ec' : '#3a2142';
      ctx.fillRect(x, y, step, step);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNeonSignTexture(text, subText, glowColor) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#140c24';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.font = 'bold 58px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 256, 68);

  ctx.font = 'bold 24px -apple-system, sans-serif';
  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#8ef9ff';
  ctx.fillText(subText, 256, 122);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createInteriors(scene, worldStream) {
  const root = new THREE.Group();

  // =========================================================
  // İLK GİRİLEBİLİR MEKAN: OCEAN NEON CAFÉ (X = -30, Z = -11)
  // Ocean Drive kaldırımına açılan geniş kapı + cam cephe
  // =========================================================
  const cafe = new THREE.Group();
  cafe.position.set(-30, 0.18, -11);

  const W = 16; // X derinlik (-8 .. +8 -> dünya X: -38 .. -22)
  const D = 18; // Z genişlik (-9 .. +9 -> dünya Z: -20 .. -2)
  const H = 6.2;

  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf7dce8, roughness: 0.65 });
  const innerWallMat = new THREE.MeshStandardMaterial({ color: 0x261838, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const pinkNeonMat = new THREE.MeshStandardMaterial({
    color: 0xff2a85,
    emissive: 0xff2a85,
    emissiveIntensity: 2.3
  });
  const cyanNeonMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x00f0ff,
    emissiveIntensity: 2.2
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x8be9fd,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.24
  });

  // Zemin (Art Deco kareli seramik)
  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.16, D),
    new THREE.MeshStandardMaterial({ map: createCheckeredFloorTexture(), roughness: 0.55 })
  );
  floor.position.y = 0.02;
  floor.receiveShadow = true;
  cafe.add(floor);

  // Tavan & Çatı Art Deco Parapeti
  const roof = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, 0.5, D + 0.6), wallMat);
  roof.position.y = H + 0.25;
  roof.castShadow = true;
  cafe.add(roof);

  const roofCrown = new THREE.Mesh(new THREE.BoxGeometry(W * 0.72, 1.4, D * 0.65), trimMat);
  roofCrown.position.set(0.8, H + 1.15, 0);
  cafe.add(roofCrown);

  // Arka Duvar (-X), Kuzey Duvarı (-Z), Güney Duvarı (+Z)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, H, D), [innerWallMat, wallMat, wallMat, wallMat, wallMat, wallMat]);
  backWall.position.set(-W / 2 + 0.22, H / 2, 0);
  backWall.castShadow = true;
  cafe.add(backWall);

  const northWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.45), [wallMat, wallMat, wallMat, wallMat, innerWallMat, wallMat]);
  northWall.position.set(0, H / 2, -D / 2 + 0.22);
  northWall.castShadow = true;
  cafe.add(northWall);

  const southWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.45), [wallMat, wallMat, wallMat, wallMat, wallMat, innerWallMat]);
  southWall.position.set(0, H / 2, D / 2 - 0.22);
  southWall.castShadow = true;
  cafe.add(southWall);

  // Ön Cephe (+X = +8): Ortada 6m genişliğinde AÇIK KAPI, iki yanda büyük cam vitrin
  const frontTopBeam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.8, D), wallMat);
  frontTopBeam.position.set(W / 2 - 0.25, H - 0.9, 0);
  cafe.add(frontTopBeam);

  // Sol ve sağ köşe kolonları + vitrin altı duvarı
  [-8.6, -3.2, 3.2, 8.6].forEach((zPos) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, H, 0.65), trimMat);
    pillar.position.set(W / 2 - 0.25, H / 2, zPos);
    cafe.add(pillar);
  });

  [-5.9, 5.9].forEach((zPos) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, 5.2), wallMat);
    lowWall.position.set(W / 2 - 0.25, 0.48, zPos);
    cafe.add(lowWall);

    const windowPane = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.45, 5.0), glassMat);
    windowPane.position.set(W / 2 - 0.25, 2.7, zPos);
    cafe.add(windowPane);
  });

  // Giriş Tentesi & Neon Şeritler
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, D + 0.4), trimMat);
  canopy.position.set(W / 2 + 1.2, 4.55, 0);
  canopy.castShadow = true;
  cafe.add(canopy);

  const canopyNeon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, D + 0.45), cyanNeonMat);
  canopyNeon.position.set(W / 2 + 2.5, 4.55, 0);
  cafe.add(canopyNeon);

  const roofNeon = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, D + 0.7), pinkNeonMat);
  roofNeon.position.set(W / 2 + 0.32, H + 0.35, 0);
  cafe.add(roofNeon);

  // Büyük Parlayan "OCEAN CAFÉ" Çatı Tabelası
  const signTex = createNeonSignTexture('OCEAN CAFÉ', 'OPEN 24H • MIAMI', '#ff2a85');
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.35, 2.1, 7.4),
    [
      new THREE.MeshBasicMaterial({ map: signTex }),
      trimMat, trimMat, trimMat, trimMat, trimMat
    ]
  );
  signBoard.position.set(W / 2 + 0.15, H + 1.4, 0);
  cafe.add(signBoard);

  // Dış Kaldırım Terası (2 masa + şemsiye)
  [-6.2, 6.2].forEach((zPos) => {
    const patioTable = createCafeTable(0xff2a85);
    patioTable.position.set(W / 2 + 2.0, 0, zPos);
    cafe.add(patioTable);
  });

  // =========================================================
  // İÇ MEKAN DETAYLARI (Sadece 115m yaklaşınca yüklenir - 60 FPS)
  // =========================================================
  const interiorDetails = new THREE.Group();

  // Sıcak iç mekan ışığı (uzaklaşınca otomatik kapanır!)
  const interiorLight = new THREE.PointLight(0xffb4e1, 3.2, 24, 1.4);
  interiorLight.position.set(0, 4.8, 0);
  interiorDetails.add(interiorLight);

  // Tavan neon ışık şeritleri
  [-4.2, 4.2].forEach((zPos) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 0.28), cyanNeonMat);
    strip.position.set(0, H - 0.15, zPos);
    interiorDetails.add(strip);
  });

  // Arka Bar Tezgahı + Pembe Alt Neon
  const barMat = new THREE.MeshStandardMaterial({ color: 0x1e1633, roughness: 0.35, metalness: 0.25 });
  const barTopMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.25 });

  const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 10.5), barMat);
  barBase.position.set(-4.3, 0.65, 0);
  interiorDetails.add(barBase);

  const barCounterTop = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 10.8), barTopMat);
  barCounterTop.position.set(-4.2, 1.28, 0);
  interiorDetails.add(barCounterTop);

  const barNeon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 10.4), pinkNeonMat);
  barNeon.position.set(-3.5, 0.28, 0);
  interiorDetails.add(barNeon);

  // Espresso Makinesi & Arka Raf
  const espresso = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.68, 1.2),
    new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.75, roughness: 0.2 })
  );
  espresso.position.set(-4.3, 1.68, -1.8);
  interiorDetails.add(espresso);

  const backShelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 8.6), barMat);
  backShelf.position.set(-7.1, 2.5, 0);
  interiorDetails.add(backShelf);

  const shelfNeon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 8.2), cyanNeonMat);
  shelfNeon.position.set(-6.8, 3.55, 0);
  interiorDetails.add(shelfNeon);

  // Bar Tabureleri (5 adet)
  const stoolSeatMat = new THREE.MeshStandardMaterial({ color: 0xff2a85, roughness: 0.4 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 });
  for (let i = -2; i <= 2; i++) {
    const stool = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 8), chromeMat);
    leg.position.y = 0.42;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 10), stoolSeatMat);
    seat.position.y = 0.84;
    stool.add(leg, seat);
    stool.position.set(-2.55, 0.05, i * 1.9);
    interiorDetails.add(stool);
  }

  // İç Salon Masaları & Localar (4 adet)
  [
    [1.6, -5.6],
    [1.6, 5.6],
    [4.8, -5.6],
    [4.8, 5.6]
  ].forEach(([tx, tz]) => {
    const tbl = createCafeTable(0x00f0ff);
    tbl.position.set(tx, 0.06, tz);
    interiorDetails.add(tbl);
  });

  // İç Arka Duvarda Parlayan Dekoratif Tabela
  const innerSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.1, 4.2),
    [new THREE.MeshBasicMaterial({ map: createNeonSignTexture('VICE COFFEE', 'EST. 1986', '#00f0ff') }), barMat, barMat, barMat, barMat, barMat]
  );
  innerSign.position.set(-7.45, 4.5, 0);
  interiorDetails.add(innerSign);

  cafe.add(interiorDetails);
  root.add(cafe);
  scene.add(root);

  // Akış yöneticisine kaydet (115 metre içine girince mobilyalar/ışık otomatik açılır)
  worldStream.register({
    name: 'Ocean Café',
    center: new THREE.Vector3(-30, 0, -11),
    radius: 115,
    object: interiorDetails,
    isInterior: true
  });

  return root;
}

function createCafeTable(chairHex) {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.3 });
  const topMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
  const chairMat = new THREE.MeshStandardMaterial({ color: chairHex, roughness: 0.55 });

  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 0.78, 8), legMat);
  stand.position.y = 0.4;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 12), topMat);
  top.position.y = 0.82;
  g.add(stand, top);

  // Masa üstü mini sıcak abajur
  const lamp = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.14, 0.24, 8),
    new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xffb703, emissiveIntensity: 1.8 })
  );
  lamp.position.y = 0.98;
  g.add(lamp);

  // Karşılıklı 2 sandalye
  [-1.05, 1.05].forEach((offset) => {
    const chair = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.46, 0.52), chairMat);
    base.position.y = 0.24;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.52, 0.1), chairMat);
    back.position.set(0, 0.68, offset > 0 ? 0.22 : -0.22);
    chair.add(base, back);
    chair.position.z = offset;
    g.add(chair);
  });

  return g;
}