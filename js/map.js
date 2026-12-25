import * as THREE from 'three';

export function createMap(scene) {
  const mapGroup = new THREE.Group();
  const roadLength = 280;

  // 1. Şehir Alt Zemini (Binaların altı ve arkası)
  const cityGround = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 340),
    new THREE.MeshStandardMaterial({ color: 0x222030, roughness: 0.95 })
  );
  cityGround.rotation.x = -Math.PI / 2;
  cityGround.position.set(-40, -0.02, 0);
  cityGround.receiveShadow = true;
  mapGroup.add(cityGround);

  // 2. Eğimli Altın Miami Kumsalı (Okyanusa doğru doğal eğim)
  const beachGeo = new THREE.PlaneGeometry(42, 340, 12, 18);
  beachGeo.rotateX(-Math.PI / 2);
  const bPos = beachGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const lx = bPos.getX(i); // -21 .. +21
    const lz = bPos.getZ(i);
    const t = (lx + 21) / 42;
    const height = 0.08 - t * 1.35 + Math.sin(lz * 0.06) * 0.04;
    bPos.setY(i, height);
  }
  beachGeo.computeVertexNormals();

  const beach = new THREE.Mesh(
    beachGeo,
    new THREE.MeshStandardMaterial({
      color: 0xe6c38d,
      roughness: 0.92,
      flatShading: true
    })
  );
  beach.position.set(25, 0, 0);
  beach.receiveShadow = true;
  mapGroup.add(beach);

  // 3. Sahil Yürüyüş Yolu (Boardwalk) ve Lummus Park Çim Şeridi
  const grassStrip = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.14, roadLength),
    new THREE.MeshStandardMaterial({ color: 0x2f7d4c, roughness: 0.9 })
  );
  grassStrip.position.set(2.4, 0.07, 0);
  grassStrip.receiveShadow = true;
  mapGroup.add(grassStrip);

  const seaWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.42, roadLength),
    new THREE.MeshStandardMaterial({ color: 0xd8cfc4, roughness: 0.8 })
  );
  seaWall.position.set(4.1, 0.18, 0);
  seaWall.castShadow = true;
  seaWall.receiveShadow = true;
  mapGroup.add(seaWall);

  const boardwalk = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.16, roadLength),
    new THREE.MeshStandardMaterial({ color: 0xcabca8, roughness: 0.85 })
  );
  boardwalk.position.set(-0.7, 0.08, 0);
  boardwalk.receiveShadow = true;
  mapGroup.add(boardwalk);

  // 4. Ocean Drive Ana Asfalt Caddesi (Merkez X = -10, Genişlik = 12m)
  const asphalt = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.04, roadLength),
    new THREE.MeshStandardMaterial({ color: 0x262833, roughness: 0.78 })
  );
  asphalt.position.set(-10, 0.0, 0);
  asphalt.receiveShadow = true;
  mapGroup.add(asphalt);

  // Doğu ve Batı Kaldırımları
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xbcb6c2, roughness: 0.82 });
  const eastSidewalk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.18, roadLength), sidewalkMat);
  eastSidewalk.position.set(-3.0, 0.09, 0);
  eastSidewalk.receiveShadow = true;

  const westSidewalk = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.18, roadLength), sidewalkMat);
  westSidewalk.position.set(-18.75, 0.09, 0);
  westSidewalk.receiveShadow = true;
  mapGroup.add(eastSidewalk, westSidewalk);

  // Şerit Çizgileri ve Yaya Geçitleri
  const yellowMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xf1f5f9 });

  // Kesikli sarı orta şerit
  const dashGeo = new THREE.PlaneGeometry(0.22, 3.6);
  dashGeo.rotateX(-Math.PI / 2);
  for (let z = -roadLength / 2 + 6; z < roadLength / 2 - 4; z += 7.5) {
    const dash = new THREE.Mesh(dashGeo, yellowMat);
    dash.position.set(-10, 0.032, z);
    mapGroup.add(dash);
  }

  // Beyaz kenar çizgileri
  const edgeLineGeo = new THREE.PlaneGeometry(0.18, roadLength);
  edgeLineGeo.rotateX(-Math.PI / 2);
  [-4.45, -15.55].forEach((x) => {
    const line = new THREE.Mesh(edgeLineGeo, whiteMat);
    line.position.set(x, 0.032, 0);
    mapGroup.add(line);
  });

  // Yaya geçitleri
  const zebraGeo = new THREE.PlaneGeometry(0.55, 3.4);
  zebraGeo.rotateX(-Math.PI / 2);
  [-85, 0, 85].forEach((z) => {
    for (let x = -14.8; x <= -5.2; x += 1.2) {
      const stripe = new THREE.Mesh(zebraGeo, whiteMat);
      stripe.position.set(x, 0.036, z);
      mapGroup.add(stripe);
    }
  });

  // 5. Stilize Palmiye Ağaçları (Paylaşımlı materyallerle yüksek FPS)
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c583c, roughness: 0.9, flatShading: true });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ea043, roughness: 0.7, flatShading: true });

  function createPalmTree(x, z, scale = 1, leanAngle = 0.08, rotY = 0) {
    const palm = new THREE.Group();
    const segments = 6;
    let curY = 0;
    let curX = 0;

    for (let i = 0; i < segments; i++) {
      const segH = 1.25;
      const rBottom = 0.24 - i * 0.022;
      const rTop = 0.22 - i * 0.022;
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, segH, 6), trunkMat);
      const tilt = i * leanAngle;
      seg.position.set(curX + Math.sin(tilt) * 0.3, curY + segH * 0.5, 0);
      seg.rotation.z = -tilt;
      seg.castShadow = true;
      palm.add(seg);

      curX += Math.sin(tilt) * segH * 0.72;
      curY += Math.cos(tilt) * segH * 0.94;
    }

    // Palmiye yaprak tacı
    const crown = new THREE.Group();
    crown.position.set(curX, curY, 0);
    const leafCount = 7;
    for (let i = 0; i < leafCount; i++) {
      const angle = (i / leafCount) * Math.PI * 2;
      const frondGroup = new THREE.Group();
      frondGroup.rotation.y = angle;

      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.2, 4), leafMat);
      frond.scale.set(1.0, 1.0, 0.22);
      frond.rotation.z = -Math.PI / 2.6;
      frond.position.set(1.35, 0.25, 0);
      frond.castShadow = true;
      frondGroup.add(frond);
      crown.add(frondGroup);
    }
    palm.add(crown);

    palm.position.set(x, 0.08, z);
    palm.rotation.y = rotY;
    palm.scale.setScalar(scale);
    return palm;
  }

  // Sahil şeridi ve cadde boyunca palmiyeler
  for (let z = -124; z <= 124; z += 15) {
    mapGroup.add(createPalmTree(2.3, z, 0.95 + (Math.abs(z) % 3) * 0.12, 0.09, z * 0.7));
    if (Math.abs(z) % 30 < 15) {
      mapGroup.add(createPalmTree(-17.0, z + 5, 0.88, 0.06, z * 1.3));
    }
  }

  // Kumsal üzerine birkaç dekoratif palmiye
  [
    [8.5, -55, 1.1],
    [10.2, -18, 0.95],
    [9.0, 42, 1.05],
    [11.5, 92, 0.9]
  ].forEach(([x, z, s]) => {
    mapGroup.add(createPalmTree(x, z, s, 0.11, x * 2.1));
  });

  // 6. İkonik Miami Beach Cankurtaran Kulesi ve Renkli Şemsiyeler
  mapGroup.add(createLifeguardTower(14.5, -28, 0x00e5ff, 0xff2a85));
  mapGroup.add(createLifeguardTower(14.5, 58, 0xffbe0b, 0x00f5d4));

  const umbrellaColors = [0xff2a85, 0x00e5ff, 0xffbe0b, 0xff6b4a];
  for (let i = 0; i < 10; i++) {
    const z = -95 + i * 21;
    const x = 10.5 + (i % 3) * 2.6;
    const umbrella = createBeachUmbrella(x, z, umbrellaColors[i % umbrellaColors.length]);
    mapGroup.add(umbrella);
  }

  scene.add(mapGroup);
  return mapGroup;
}

function createLifeguardTower(x, z, mainColor, accentColor) {
  const tower = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.7 });

  // 4 Ahşap ayak
  [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), legMat);
    leg.position.set(lx, 1.0, lz);
    leg.castShadow = true;
    tower.add(leg);
  });

  // Kabin
  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 2.1, 2.6),
    new THREE.MeshStandardMaterial({ color: mainColor, roughness: 0.55 })
  );
  cabin.position.y = 3.0;
  cabin.castShadow = true;
  tower.add(cabin);

  // Çatı
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(2.3, 1.0, 4),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 })
  );
  roof.position.y = 4.55;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  tower.add(roof);

  tower.position.set(x, -0.32, z);
  return tower;
}

function createBeachUmbrella(x, z, colorHex) {
  const group = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })
  );
  pole.position.y = 1.0;

  const top = new THREE.Mesh(
    new THREE.ConeGeometry(1.5, 0.55, 8),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.65, flatShading: true })
  );
  top.position.y = 2.1;
  top.castShadow = true;

  group.add(pole, top);
  group.position.set(x, -0.22, z);
  return group;
}