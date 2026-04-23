/* =====================================================
   MINECAFE — Home Page (Three.js Overworld Scene)
   ===================================================== */

(function () {
  'use strict';

  const canvas = document.getElementById('home-canvas');
  if (!canvas) return;

  /* ── Renderer Setup ──────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  /* ── Scene & Camera ──────────────────────────────── */
  const scene  = new THREE.Scene();
  const W = canvas.clientWidth, H = canvas.clientHeight;
  const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 500);
  camera.position.set(10, 7, 16);
  camera.lookAt(0, 2, 0);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* ── Shared Geometry ─────────────────────────────── */
  const BOX = new THREE.BoxGeometry(1, 1, 1);

  /* ── Materials ───────────────────────────────────── */
  const MAT = {
    grass:   new THREE.MeshLambertMaterial({ color: 0x5D8A3C }),
    grassTop:new THREE.MeshLambertMaterial({ color: 0x7CB95A }),
    dirt:    new THREE.MeshLambertMaterial({ color: 0x8B6340 }),
    stone:   new THREE.MeshLambertMaterial({ color: 0x7D7D7D }),
    wood:    new THREE.MeshLambertMaterial({ color: 0xA0714F }),
    darkWood:new THREE.MeshLambertMaterial({ color: 0x6B4A2D }),
    leaf:    new THREE.MeshLambertMaterial({ color: 0x2D5A1B }),
    cloud:   new THREE.MeshLambertMaterial({ color: 0xF0F8FF, transparent: true, opacity: 0.92 }),
    glass:   new THREE.MeshLambertMaterial({ color: 0x88CCFF, transparent: true, opacity: 0.4 }),
    planks:  new THREE.MeshLambertMaterial({ color: 0xBC8A5F }),
    cobble:  new THREE.MeshLambertMaterial({ color: 0x696969 }),
    sign:    new THREE.MeshLambertMaterial({ color: 0xF0E68C }),
    roofTile:new THREE.MeshLambertMaterial({ color: 0x5C3D11 }),
  };

  /* ── Block Helper ────────────────────────────────── */
  function block(x, y, z, mat, sx = 1, sy = 1, sz = 1) {
    const geo = (sx === 1 && sy === 1 && sz === 1)
      ? BOX
      : new THREE.BoxGeometry(sx, sy, sz);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow    = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }

  /* ── Terrain ─────────────────────────────────────── */
  // Simple height map for a gentle hill
  const GRID = 18;
  const heights = {};
  function height(x, z) {
    const key = `${x},${z}`;
    if (heights[key] !== undefined) return heights[key];
    // Simple sine-based hills
    const h = Math.round(Math.sin(x * 0.35) * Math.cos(z * 0.35) * 1.3);
    heights[key] = h;
    return h;
  }

  for (let x = -GRID/2; x <= GRID/2; x++) {
    for (let z = -GRID/2; z <= GRID/2; z++) {
      const h = height(x, z);
      // Top grass block
      block(x, h, z, MAT.grass);
      // 2 layers of dirt below
      block(x, h - 1, z, MAT.dirt);
      block(x, h - 2, z, MAT.stone);
    }
  }

  /* ── Trees ───────────────────────────────────────── */
  function tree(x, z) {
    const h = height(x, z);
    const trunkH = 3 + Math.floor(Math.random() * 2);
    for (let y = 1; y <= trunkH; y++) block(x, h + y, z, MAT.wood);
    // leaf cluster
    const lTop = h + trunkH;
    for (let lx = -1; lx <= 1; lx++) {
      for (let lz = -1; lz <= 1; lz++) {
        block(x + lx, lTop, z + lz, MAT.leaf);
        if (Math.abs(lx) + Math.abs(lz) <= 1) block(x + lx, lTop + 1, z + lz, MAT.leaf);
      }
    }
    block(x, lTop + 2, z, MAT.leaf);
  }

  tree(-6, -5); tree(-5, 3); tree(5, -6); tree(6, 4); tree(-7, 0);

  /* ── Café Building ───────────────────────────────── */
  function buildCafe() {
    const BX = 0, BZ = -2;
    const base = height(BX, BZ);

    // Foundation slab
    for (let x = BX-3; x <= BX+3; x++)
      for (let z = BZ-3; z <= BZ+3; z++)
        block(x, base, z, MAT.cobble);

    // Walls — planks, 3 high
    for (let y = 1; y <= 3; y++) {
      for (let x = BX-3; x <= BX+3; x++) {
        block(x, base+y, BZ-3, MAT.planks); // back
        block(x, base+y, BZ+3, MAT.planks); // front
      }
      for (let z = BZ-3; z <= BZ+3; z++) {
        block(BX-3, base+y, z, MAT.planks); // left
        block(BX+3, base+y, z, MAT.planks); // right
      }
    }

    // Door opening (front center, y 1-2)
    for (let y = 1; y <= 2; y++) {
      const front = scene.getObjectByProperty; // can't remove, so make door dark
      block(BX, base+y, BZ+3, MAT.darkWood);
    }

    // Windows (glass each side, y=2)
    block(BX-2, base+2, BZ+3, MAT.glass);
    block(BX+2, base+2, BZ+3, MAT.glass);
    block(BX-2, base+2, BZ-3, MAT.glass);
    block(BX+2, base+2, BZ-3, MAT.glass);

    // Roof — overhanging gable
    for (let x = BX-4; x <= BX+4; x++) {
      block(x, base+4, BZ-3, MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ-2, MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ-1, MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ,   MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ+1, MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ+2, MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ+3, MAT.roofTile, 1, 0.4, 1);
      block(x, base+4, BZ+4, MAT.roofTile, 1, 0.4, 1);
    }

    // Ridge
    for (let x = BX-4; x <= BX+4; x++) {
      block(x, base+4.7, BZ+0.5, MAT.darkWood, 1, 0.5, 1);
    }

    // Chimney
    for (let y = 3; y <= 6; y++) block(BX+2, base+y, BZ-2, MAT.cobble);

    // Outdoor sign post
    block(BX, base+1, BZ+5, MAT.wood, 0.2, 2, 0.2);
    block(BX, base+3, BZ+5, MAT.sign, 2, 0.8, 0.1);
  }

  buildCafe();

  /* ── Clouds ──────────────────────────────────────── */
  const clouds = [];
  function makeCloud(startX, y, z) {
    const group = new THREE.Group();
    const parts = [
      [0, 0, 0, 2.5, 1, 1.5],
      [1.5, 0.3, 0, 1.8, 0.8, 1.2],
      [-1.2, 0.2, 0, 1.6, 0.7, 1.2],
      [0.3, 0.5, 0, 1.4, 0.6, 1],
    ];
    parts.forEach(([px, py, pz, sx, sy, sz]) => {
      const geo  = new THREE.BoxGeometry(sx, sy, sz);
      const mesh = new THREE.Mesh(geo, MAT.cloud);
      mesh.position.set(px, py, pz);
      group.add(mesh);
    });
    group.position.set(startX, y, z);
    scene.add(group);
    clouds.push({ group, speed: 0.005 + Math.random() * 0.006 });
  }

  makeCloud(-8, 12, -3);
  makeCloud(2, 14, -6);
  makeCloud(12, 11, -1);
  makeCloud(-14, 13, 2);
  makeCloud(6, 15, -8);

  /* ── Lighting ────────────────────────────────────── */
  const ambientLight = new THREE.AmbientLight(0x404060, 0.8);
  scene.add(ambientLight);

  const sunLight = new THREE.DirectionalLight(0xFFF5E0, 1.6);
  sunLight.position.set(15, 30, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.far = 60;
  sunLight.shadow.camera.left = sunLight.shadow.camera.bottom = -30;
  sunLight.shadow.camera.right = sunLight.shadow.camera.top = 30;
  scene.add(sunLight);

  // Fill light (simulate sky GI)
  const fillLight = new THREE.HemisphereLight(0x87CEEB, 0x5D8A3C, 0.4);
  scene.add(fillLight);

  /* ── Sky Colors ──────────────────────────────────── */
  const skyDay   = new THREE.Color(0x87CEEB);
  const skyDusk  = new THREE.Color(0xFF7043);
  const skyNight = new THREE.Color(0x0C1445);
  const fogDay   = new THREE.Color(0xB0D8F0);
  const fogNight = new THREE.Color(0x080820);

  scene.fog = new THREE.Fog(fogDay, 20, 60);

  // Time badge DOM elements
  const timeBadge    = document.querySelector('.time-badge .time-indicator');
  const timeBadgeText = document.querySelector('.time-badge #time-text');

  /* ── Animation Loop ──────────────────────────────── */
  let t = 0;
  let camAngle = 0;

  function animate() {
    requestAnimationFrame(animate);
    t += 0.003;

    // Day/night cycle — full cycle every ~2100 frames (~35s)
    const dayFactor = (Math.sin(t) + 1) / 2; // 0=night, 1=day

    // Sky color
    if (dayFactor > 0.5) {
      const blend = (dayFactor - 0.5) * 2;
      scene.background = new THREE.Color().lerpColors(skyDusk, skyDay, blend);
      scene.fog.color.lerpColors(fogNight, fogDay, blend);
    } else {
      const blend = dayFactor * 2;
      scene.background = new THREE.Color().lerpColors(skyNight, skyDusk, blend);
      scene.fog.color.lerpColors(fogNight, fogNight, blend);
    }

    // Lighting
    ambientLight.intensity = 0.15 + dayFactor * 0.8;
    sunLight.intensity = dayFactor * 1.8;
    fillLight.intensity = dayFactor * 0.4;

    // Update time badge
    if (timeBadge) {
      const isNight = dayFactor < 0.35;
      timeBadge.classList.toggle('night', isNight);
    }
    if (timeBadgeText) {
      const phase = dayFactor > 0.7 ? '☀ DAY' : dayFactor > 0.35 ? '🌇 DUSK' : '🌙 NIGHT';
      timeBadgeText.textContent = phase;
    }

    // Clouds drift
    clouds.forEach(({ group, speed }) => {
      group.position.x += speed;
      if (group.position.x > 20) group.position.x = -20;
    });

    // Gentle camera pan
    camAngle += 0.0005;
    camera.position.x = Math.sin(camAngle) * 3 + 10;
    camera.position.z = Math.cos(camAngle * 0.5) * 2 + 16;
    camera.lookAt(0, 2, 0);

    renderer.render(scene, camera);
  }

  animate();

  /* ── Dispose on page leave ───────────────────────── */
  window.addEventListener('beforeunload', () => {
    renderer.dispose();
  });

})();
