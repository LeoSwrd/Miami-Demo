import * as THREE from 'three';

export function createEnvironment(scene) {
  // 1. Gün Batımı / Neon Mor Sis
  scene.fog = new THREE.FogExp2(0x3a1c4a, 0.0026);

  // 2. Özel Shader ile Pembe-Turuncu Miami Gökyüzü Kubbesi
  const skyGeo = new THREE.SphereGeometry(420, 28, 18);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x0d0b28) },      // Gece laciverti
      midColor: { value: new THREE.Color(0x6e2369) },      // Neon mor-pembe
      horizonColor: { value: new THREE.Color(0xff6b4a) },  // Gün batımı turuncu
      bottomColor: { value: new THREE.Color(0x281338) }
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 midColor;
      uniform vec3 horizonColor;
      uniform vec3 bottomColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        vec3 col;
        if (h < 0.0) {
          col = mix(horizonColor, bottomColor, clamp(-h * 4.0, 0.0, 1.0));
        } else if (h < 0.22) {
          col = mix(horizonColor, midColor, smoothstep(0.0, 0.22, h));
        } else {
          col = mix(midColor, topColor, smoothstep(0.22, 0.78, h));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // 3. Ufukta Parlayan Retro Miami Güneşi
  const sunGroup = new THREE.Group();
  const sunCore = new THREE.Mesh(
    new THREE.CircleGeometry(28, 32),
    new THREE.MeshBasicMaterial({ color: 0xffae42, fog: false })
  );
  const sunGlow = new THREE.Mesh(
    new THREE.CircleGeometry(46, 32),
    new THREE.MeshBasicMaterial({
      color: 0xff2a85,
      transparent: true,
      opacity: 0.25,
      fog: false
    })
  );
  sunGlow.position.z = -0.5;
  sunGroup.add(sunCore, sunGlow);
  sunGroup.position.set(240, 38, -160);
  sunGroup.lookAt(0, 10, 0);
  scene.add(sunGroup);

  // 4. Işıklandırma (60 FPS mobil dengeli)
  const hemiLight = new THREE.HemisphereLight(0xff8ec4, 0x1b1738, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xff9458, 1.9);
  sunLight.position.set(110, 48, -75);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 1024;
  sunLight.shadow.mapSize.height = 1024;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 260;
  const d = 110;
  sunLight.shadow.camera.left = -d;
  sunLight.shadow.camera.right = d;
  sunLight.shadow.camera.top = d;
  sunLight.shadow.camera.bottom = -d;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Binaların gölge yüzlerine hafif turkuaz-mor neon dolgu ışığı
  const fillLight = new THREE.DirectionalLight(0x00d9ff, 0.45);
  fillLight.position.set(-70, 25, 60);
  scene.add(fillLight);

  // 5. Stilize Dalgalı ve Parlayan Okyanus
  const oceanGeo = new THREE.PlaneGeometry(320, 360, 34, 34);
  oceanGeo.rotateX(-Math.PI / 2);

  const oceanMat = new THREE.MeshPhongMaterial({
    color: 0x0b6e8f,
    emissive: 0x071f36,
    specular: 0xff7b6b,
    shininess: 95,
    flatShading: true,
    transparent: true,
    opacity: 0.92
  });

  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.set(180, -0.55, 0);
  ocean.receiveShadow = true;
  scene.add(ocean);

  const oceanPos = oceanGeo.attributes.position;

  function update(time) {
    for (let i = 0; i < oceanPos.count; i++) {
      const x = oceanPos.getX(i);
      const z = oceanPos.getZ(i);
      const wave =
        Math.sin(x * 0.09 + time * 1.6) * 0.16 +
        Math.cos(z * 0.07 + time * 1.2) * 0.11;
      oceanPos.setY(i, wave);
    }
    oceanPos.needsUpdate = true;
    oceanGeo.computeVertexNormals();
  }

  return { update, sunLight };
}