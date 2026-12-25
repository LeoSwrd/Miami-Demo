import * as THREE from 'three';

function createSkyscraperTexture(baseHex, litHex) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 256);

  for (let y = 10; y < 250; y += 16) {
    for (let x = 8; x < 120; x += 22) {
      const lit = ((x * 7 + y * 13) % 5) !== 0;
      ctx.fillStyle = lit ? litHex : '#0f172a';
      ctx.fillRect(x, y, 14, 9);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWorldIslands(scene, worldStream) {
  const world = new THREE.Group();

  // Paylaşılan materyaller (Yüksek FPS)
  const sandMat = new THREE.MeshStandardMaterial({ color: 0xe8c793, roughness: 0.92 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x2f7e4e, roughness: 0.9 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x3b3d4e, roughness: 0.85 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x242632, roughness: 0.8 });
  const seawallMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78 });
  const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const yellowLineMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const pinkNeonMat = new THREE.MeshStandardMaterial({ color: 0xff2a85, emissive: 0xff2a85, emissiveIntensity: 2.0 });
  const cyanNeonMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 2.0 });

  // Tüm adalardaki palmiyeleri tek seferde çizmek için koordinat listesi (2 Draw Call!)
  const palmSpots = [];

  // =========================================================================
  // BÖLGE 1: KUZEY SAHİL & BARİYER ADACIĞI (Z: -145 .. -420)
  // =========================================================================
  const northCoastBase = new THREE.Mesh(new THREE.BoxGeometry(88, 1.4, 275), grassMat);
  northCoastBase.position.set(-22, -0.72, -285);
  northCoastBase.receiveShadow = true;
  world.add(northCoastBase);

  const northSand = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 275), sandMat);
  northSand.position.set(24, -0.55, -285);
  world.add(northSand);

  const northRoad = new THREE.Mesh(new THREE.BoxGeometry(12, 0.06, 270), asphaltMat);
  northRoad.position.set(-10, 0.01, -275);
  world.add(northRoad);

  // Kuzeydoğu Bariyer Adacığı (İşaretli üst yuvarlak içindeki küçük sahil adası)
  const barrierIslet = new THREE.Mesh(new THREE.CylinderGeometry(28, 34, 1.2, 10), sandMat);
  barrierIslet.scale.set(0.65, 1, 2.8);
  barrierIslet.position.set(68, -0.5, -310);
  world.add(barrierIslet);

  const northDetail = new THREE.Group();
  const northColors = [0xfde2e4, 0xd8f3dc, 0xcaf0f8, 0xfff1c9, 0xf3d1f4];
  for (let i = 0; i < 8; i++) {
    const z = -170 - i * 30;
    const h = 16 + (i % 3) * 9;
    const condo = new THREE.Mesh(
      new THREE.BoxGeometry(16, h, 20),
      new THREE.MeshStandardMaterial({ color: northColors[i % northColors.length], roughness: 0.7 })
    );
    condo.position.set(-30, h / 2, z);
    condo.castShadow = true;
    northDetail.add(condo);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.35, 20.3), i % 2 === 0 ? cyanNeonMat : pinkNeonMat);
    trim.position.set(-21.9, h - 0.6, z);
    northDetail.add(trim);

    palmSpots.push([6, z, 1.05], [64, z - 45, 0.9]);
  }
  world.add(northDetail);

  worldStream.register({
    name: 'Kuzey Sahil',
    center: new THREE.Vector3(-15, 0, -285),
    radius: 340,
    object: northDetail
  });

  // =========================================================================
  // BÖLGE 2: KÖRFEZ ADALARI (STARFISH VİLLALARI, MARİNA & NEON KÖPRÜLER)
  // =========================================================================
  // Orta Lüks Ada (Starfish Tarzı: X = -155, Z = 0)
  const starfishBase = new THREE.Mesh(new THREE.CylinderGeometry(52, 56, 1.6, 14), grassMat);
  starfishBase.scale.set(0.92, 1, 1.38);
  starfishBase.position.set(-155, -0.75, 0);
  starfishBase.receiveShadow = true;
  world.add(starfishBase);

  const starfishWall = new THREE.Mesh(new THREE.CylinderGeometry(53, 54, 0.7, 14), seawallMat);
  starfishWall.scale.set(0.92, 1, 1.38);
  starfishWall.position.set(-155, -0.32, 0);
  world.add(starfishWall);

  // Merkez Neon Köprü (Doğu Adası X=-58 -> Starfish -> Downtown X=-250, Z=0)
  world.add(buildBridge(-155, 0, 198, 12, 0, asphaltMat, seawallMat, pinkNeonMat, cyanNeonMat, yellowLineMat));
  // Kuzey Köprü (Kuzey Sahil -> Kuzey Downtown, Z = -215)
  world.add(buildBridge(-155, -215, 198, 12, 0, asphaltMat, seawallMat, cyanNeonMat, pinkNeonMat, yellowLineMat));

  // Güney Marina Adacığı (X = -135, Z = 152)
  const marinaIsland = new THREE.Mesh(new THREE.CylinderGeometry(32, 36, 1.4, 12), concreteMat);
  marinaIsland.position.set(-135, -0.65, 152);
  world.add(marinaIsland);
  world.add(buildBridge(-92, 148, 72, 9, 0.08, asphaltMat, seawallMat, cyanNeonMat, pinkNeonMat, yellowLineMat));

  const bayDetail = new THREE.Group();
  const villaColors = [0xfff0f5, 0xfef3c7, 0xdcfce7, 0xe0f2fe];
  const poolMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x0099cc, emissiveIntensity: 0.75, roughness: 0.2 });

  // Starfish Adası Villaları ve Havuzları
  [
    [-155, -42, 0], [-132, -26, 0.4], [-178, -26, -0.4],
    [-155, 42, Math.PI], [-132, 26, -0.4], [-178, 26, 0.4]
  ].forEach(([vx, vz, rot], idx) => {
    const villa = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(14, 6.5, 12),
      new THREE.MeshStandardMaterial({ color: villaColors[idx % villaColors.length], roughness: 0.65 })
    );
    body.position.y = 3.25;
    body.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(10.5, 2.8, 4),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.75 })
    );
    roof.position.y = 7.9;
    roof.rotation.y = Math.PI / 4;

    const pool = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.16, 4.5), poolMat);
    pool.position.set(0, 0.15, 9.5);

    villa.add(body, roof, pool);
    villa.position.set(vx, 0.05, vz);
    villa.rotation.y = rot;
    bayDetail.add(villa);
    palmSpots.push([vx + 10, vz, 1.0], [vx - 10, vz, 0.95]);
  });

  // Marina Yatları
  const yachtWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const yachtTrim = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.4 });
  for (let i = 0; i < 4; i++) {
    const yacht = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 10.5), yachtWhite);
    hull.position.y = 0.2;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.4, 5.2), yachtTrim);
    cabin.position.set(0, 1.4, -0.6);
    yacht.add(hull, cabin);
    yacht.position.set(-150 + i * 11, -0.4, 192);
    bayDetail.add(yacht);
  }
  world.add(bayDetail);

  worldStream.register({
    name: 'Körfez Adaları',
    center: new THREE.Vector3(-150, 0, 35),
    radius: 320,
    object: bayDetail
  });

  // =========================================================================
  // BÖLGE 3: DOWNTOWN (GÖKDELENLER) & LİMAN (X: -245 .. -455, Z: -275 .. +235)
  // =========================================================================
  const mainland = new THREE.Mesh(new THREE.BoxGeometry(215, 1.6, 515), concreteMat);
  mainland.position.set(-352, -0.78, -20);
  mainland.receiveShadow = true;
  world.add(mainland);

  // Downtown Ana Bulvarları
  [-265, -345, -420].forEach((x) => {
    const ave = new THREE.Mesh(new THREE.BoxGeometry(14, 0.06, 470), asphaltMat);
    ave.position.set(x, 0.04, -20);
    world.add(ave);
  });
  [-215, 0, 130].forEach((z) => {
    const st = new THREE.Mesh(new THREE.BoxGeometry(205, 0.06, 14), asphaltMat);
    st.position.set(-350, 0.05, z);
    world.add(st);
  });

  // Downtown Uzak Siluet (Her zaman görünür) ve Yakın Detay (LOD)
  const downtownFar = new THREE.Group();
  const downtownDetail = new THREE.Group();

  const glassTex1 = createSkyscraperTexture('#162447', '#7dd3fc');
  const glassTex2 = createSkyscraperTexture('#1e1b4b', '#f9a8d4');
  const glassTex3 = createSkyscraperTexture('#0f293a', '#fde68a');
  const towerMats = [
    new THREE.MeshStandardMaterial({ map: glassTex1, emissiveMap: glassTex1, emissive: 0xffffff, emissiveIntensity: 0.35, metalness: 0.45, roughness: 0.25 }),
    new THREE.MeshStandardMaterial({ map: glassTex2, emissiveMap: glassTex2, emissive: 0xffffff, emissiveIntensity: 0.35, metalness: 0.45, roughness: 0.25 }),
    new THREE.MeshStandardMaterial({ map: glassTex3, emissiveMap: glassTex3, emissive: 0xffffff, emissiveIntensity: 0.35, metalness: 0.45, roughness: 0.25 })
  ];
  const farMat = new THREE.MeshStandardMaterial({ color: 0x252242, roughness: 0.9 });

  const towerCoords = [
    [-295, -165, 24, 52, 24], [-305, -105, 28, 76, 26], [-300, -45, 26, 62, 24],
    [-305, 45, 30, 88, 28],   [-295, 95, 24, 48, 22],
    [-380, -160, 26, 58, 26], [-382, -88, 30, 94, 28],  [-385, -35, 25, 68, 24],
    [-382, 48, 28, 72, 26],   [-380, 95, 24, 44, 24]
  ];

  towerCoords.forEach(([x, z, w, h, d], idx) => {
    // Uzak düşük detaylı siluet
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), farMat);
    proxy.position.set(x, h / 2, z);
    downtownFar.add(proxy);

    // Yakın detaylı cam + neon gökdelen
    const tMat = towerMats[idx % towerMats.length];
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tMat);
    tower.position.set(x, h / 2, z);
    tower.castShadow = true;
    downtownDetail.add(tower);

    // Çatı neon çerçevesi
    const crownNeon = new THREE.Mesh(
      new THREE.BoxGeometry(w + 0.6, 0.7, d + 0.6),
      idx % 2 === 0 ? cyanNeonMat : pinkNeonMat
    );
    crownNeon.position.set(x, h - 0.8, z);
    downtownDetail.add(crownNeon);

    // En yüksek kuleye anten
    if (h > 80) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.9, 18, 6), seawallMat);
      spire.position.set(x, h + 9, z);
      downtownDetail.add(spire);
    }
  });

  // Güney Limanı: Konteynerler ve Liman Vinçleri (Z = 165 .. 225)
  const containerColors = [0xef4444, 0x3b82f6, 0xf59e0b, 0x10b981, 0xec4899];
  for (let i = 0; i < 12; i++) {
    const cx = -275 - (i % 4) * 18;
    const cz = 170 + Math.floor(i / 4) * 16;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(12, 3.8, 4.2),
      new THREE.MeshStandardMaterial({ color: containerColors[i % containerColors.length], roughness: 0.75 })
    );
    box.position.set(cx, 1.9, cz);
    downtownDetail.add(box);
  }

  // 3 İkonik Liman Vinci
  const craneMat = new THREE.MeshStandardMaterial({ color: 0xff6b35, roughness: 0.6 });
  [-265, -310, -355].forEach((cx) => {
    const crane = new THREE.Group();
    const leg1 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 22, 1.6), craneMat);
    leg1.position.set(-4, 11, 0);
    const leg2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 22, 1.6), craneMat);
    leg2.position.set(4, 11, 0);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 30), craneMat);
    boom.position.set(0, 21, 9);
    crane.add(leg1, leg2, boom);
    crane.position.set(cx, 0, 224);
    downtownDetail.add(crane);
  });

  world.add(downtownFar, downtownDetail);

  worldStream.register({
    name: 'Downtown & Liman',
    center: new THREE.Vector3(-340, 0, 10),
    radius: 390,
    object: downtownDetail,
    farProxy: downtownFar
  });

  // =========================================================================
  // BÖLGE 4: ULUSLARARASI HAVALİMANI (X: -455 .. -745, Z: -155 .. +195)
  // =========================================================================
  const airportGround = new THREE.Mesh(new THREE.BoxGeometry(290, 1.6, 350), grassMat);
  airportGround.position.set(-600, -0.78, 20);
  airportGround.receiveShadow = true;
  world.add(airportGround);

  // Ana Doğu-Batı Pisti
  const runway1 = new THREE.Mesh(new THREE.BoxGeometry(240, 0.08, 24), asphaltMat);
  runway1.position.set(-600, 0.04, 30);
  world.add(runway1);

  // Çapraz Kuzey-Güney Pisti
  const runway2 = new THREE.Mesh(new THREE.BoxGeometry(20, 0.08, 265), asphaltMat);
  runway2.position.set(-635, 0.03, 20);
  world.add(runway2);

  // Pist orta çizgileri
  for (let rx = -705; rx <= -495; rx += 18) {
    const dash = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.7), whiteLineMat);
    dash.rotation.x = -Math.PI / 2;
    dash.position.set(rx, 0.095, 30);
    world.add(dash);
  }

  const airportDetail = new THREE.Group();

  // Terminal Binası
  const terminal = new THREE.Mesh(
    new THREE.BoxGeometry(92, 11, 28),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 })
  );
  terminal.position.set(-540, 5.5, -88);
  terminal.castShadow = true;
  airportDetail.add(terminal);

  const termNeon = new THREE.Mesh(new THREE.BoxGeometry(92.4, 0.5, 0.4), cyanNeonMat);
  termNeon.position.set(-540, 10.2, -73.8);
  airportDetail.add(termNeon);

  // Kontrol Kulesi (ATC)
  const atcStem = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.5, 28, 8), seawallMat);
  atcStem.position.set(-525, 14, -40);
  const atcGlass = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 4.2, 5.2, 8), cyanNeonMat);
  atcGlass.position.set(-525, 30, -40);
  airportDetail.add(atcStem, atcGlass);

  // 3 Uçak Hangarı
  const hangarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
  [-510, -555, -600].forEach((hx) => {
    const hangar = new THREE.Mesh(new THREE.CylinderGeometry(12, 12, 26, 10, 1, false, 0, Math.PI), hangarMat);
    hangar.rotation.z = Math.PI / 2;
    hangar.rotation.y = Math.PI / 2;
    hangar.position.set(hx, 0, 125);
    airportDetail.add(hangar);
  });

  // 2 Park Halinde Yolcu Uçağı
  [-555, -510].forEach((px) => {
    const jet = createStylizedPlane();
    jet.position.set(px, 1.5, -52);
    airportDetail.add(jet);
  });

  // Pist kenar ışıkları
  const lightBulbGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
  for (let rx = -710; rx <= -490; rx += 26) {
    const l1 = new THREE.Mesh(lightBulbGeo, cyanNeonMat);
    l1.position.set(rx, 0.35, 17);
    const l2 = new THREE.Mesh(lightBulbGeo, cyanNeonMat);
    l2.position.set(rx, 0.35, 43);
    airportDetail.add(l1, l2);
  }

  world.add(airportDetail);

  worldStream.register({
    name: 'Havalimanı',
    center: new THREE.Vector3(-590, 0, 15),
    radius: 420,
    object: airportDetail
  });

  // =========================================================================
  // BÖLGE 5: GÜNEY KEYS ADALARI, UZUN KÖPRÜ ZİNCİRİ & PİSTLİ ADA
  // =========================================================================
  const keyCoords = [
    { x: -315, z: 345, r: 34 },
    { x: -415, z: 455, r: 38 },
    { x: -530, z: 525, r: 34 }
  ];

  // Overseas Highway Köprü Bağlantıları (Liman -> Key 1 -> Key 2 -> Key 3 -> Keys Pisti)
  const bridgePath = [
    [-305, 232],
    [-315, 345],
    [-415, 455],
    [-530, 525],
    [-640, 555]
  ];

  for (let i = 0; i < bridgePath.length - 1; i++) {
    const [x1, z1] = bridgePath[i];
    const [x2, z2] = bridgePath[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(-dz, dx);
    world.add(buildBridge((x1 + x2) / 2, (z1 + z2) / 2, len, 9.5, angle, asphaltMat, seawallMat, cyanNeonMat, pinkNeonMat, yellowLineMat));
  }

  keyCoords.forEach((k) => {
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(k.r, k.r + 5, 1.3, 10), sandMat);
    sand.position.set(k.x, -0.62, k.z);
    const green = new THREE.Mesh(new THREE.CylinderGeometry(k.r * 0.72, k.r * 0.78, 1.45, 9), grassMat);
    green.position.set(k.x, -0.58, k.z);
    world.add(sand, green);

    palmSpots.push([k.x + 12, k.z - 10, 1.0], [k.x - 14, k.z + 12, 1.1], [k.x + 16, k.z + 10, 0.9]);
  });

  // En Güneybatıdaki Pistli Ada (Keys Airstrip Island: X = -690, Z = 565)
  const keysAirstripSand = new THREE.Mesh(new THREE.CylinderGeometry(86, 94, 1.5, 14), sandMat);
  keysAirstripSand.scale.set(1.15, 1, 0.88);
  keysAirstripSand.position.set(-690, -0.72, 565);
  world.add(keysAirstripSand);

  const keysAirstripGrass = new THREE.Mesh(new THREE.CylinderGeometry(68, 74, 1.65, 12), grassMat);
  keysAirstripGrass.scale.set(1.12, 1, 0.82);
  keysAirstripGrass.position.set(-690, -0.7, 565);
  world.add(keysAirstripGrass);

  // Keys Küçük Uçak Pisti
  const keysRunway = new THREE.Mesh(new THREE.BoxGeometry(118, 0.08, 15), asphaltMat);
  keysRunway.position.set(-695, 0.14, 570);
  keysRunway.rotation.y = 0.25;
  world.add(keysRunway);

  const keysDetail = new THREE.Group();
  const smallHangar = new THREE.Mesh(
    new THREE.BoxGeometry(16, 7.5, 14),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.75 })
  );
  smallHangar.position.set(-668, 3.8, 535);
  keysDetail.add(smallHangar);

  const radioTower = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 1.4, 24, 6), seawallMat);
  radioTower.position.set(-745, 12, 530);
  const radioBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.9, 8, 8), pinkNeonMat);
  radioBeacon.position.set(-745, 24.4, 530);
  keysDetail.add(radioTower, radioBeacon);

  const keyPlane = createStylizedPlane(0.55);
  keyPlane.position.set(-695, 1.0, 568);
  keyPlane.rotation.y = 0.25;
  keysDetail.add(keyPlane);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    palmSpots.push([-690 + Math.cos(a) * 74, 565 + Math.sin(a) * 56, 1.0]);
  }
  world.add(keysDetail);

  worldStream.register({
    name: 'Güney Keys & Pist',
    center: new THREE.Vector3(-560, 0, 520),
    radius: 440,
    object: keysDetail
  });

  // =========================================================================
  // TÜM ADALAR İÇİN TEK SEFERDE ÇİZİLEN PALMİYELER (InstancedMesh = 2 Draw Call)
  // =========================================================================
  addInstancedPalms(world, palmSpots);

  scene.add(world);
  return world;
}

function buildBridge(cx, cz, length, width, rotY, roadMat, railMat, neon1, neon2, lineMat) {
  const bridge = new THREE.Group();

  const deck = new THREE.Mesh(new THREE.BoxGeometry(length, 0.8, width), roadMat);
  deck.position.y = 1.8;
  bridge.add(deck);

  // Korkuluklar ve Neon Şeritler
  [-width / 2 + 0.25, width / 2 - 0.25].forEach((zOff, i) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.85, 0.45), railMat);
    rail.position.set(0, 2.55, zOff);
    bridge.add(rail);

    const neon = new THREE.Mesh(new THREE.BoxGeometry(length, 0.2, 0.22), i === 0 ? neon1 : neon2);
    neon.position.set(0, 3.05, zOff);
    bridge.add(neon);
  });

  // Köprü ayakları
  const pierCount = Math.max(2, Math.floor(length / 36));
  for (let i = 0; i <= pierCount; i++) {
    const px = -length / 2 + (i / pierCount) * length;
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, width * 0.72), railMat);
    pier.position.set(px, -0.4, 0);
    bridge.add(pier);
  }

  // Orta şerit
  const midLine = new THREE.Mesh(new THREE.PlaneGeometry(length - 4, 0.28), lineMat);
  midLine.rotation.x = -Math.PI / 2;
  midLine.position.y = 2.23;
  bridge.add(midLine);

  bridge.position.set(cx, 0, cz);
  bridge.rotation.y = rotY;
  return bridge;
}

function createStylizedPlane(scale = 1) {
  const p = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xff2a85, roughness: 0.4 });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.4, 24, 10), bodyMat);
  fuselage.rotation.z = Math.PI / 2;
  const wings = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.45, 24), bodyMat);
  wings.position.set(-1, -0.3, 0);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5.2, 0.55), accentMat);
  tail.position.set(-10.5, 2.6, 0);

  p.add(fuselage, wings, tail);
  p.scale.setScalar(scale);
  return p;
}

function addInstancedPalms(parent, spots) {
  if (!spots.length) return;
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 7.2, 5);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c583c, roughness: 0.9, flatShading: true });
  const crownGeo = new THREE.ConeGeometry(2.6, 2.2, 6);
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x2ea043, roughness: 0.75, flatShading: true });

  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, spots.length);
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, spots.length);
  const dummy = new THREE.Object3D();

  spots.forEach(([x, z, s], i) => {
    dummy.position.set(x, 3.6 * s, z);
    dummy.rotation.set(0.06, i * 1.1, 0.08);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.3 * s, 7.3 * s, z);
    dummy.rotation.set(0, i * 0.7, 0);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  });

  parent.add(trunks, crowns);
}