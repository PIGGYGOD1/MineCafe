/* =====================================================
   MINECAFE — Contact Page JS
   Three.js End Dimension Particle Scene
   ===================================================== */

(function () {
  'use strict';

  const canvas = document.getElementById('end-canvas');
  if (!canvas || !window.THREE) return;

  /* ── Renderer ────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    alpha: true
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1));
  renderer.setClearColor(0x000000, 0);

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /* ── Scene & Camera ──────────────────────────────── */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0, 50);
  resize();
  window.addEventListener('resize', resize, { passive: true });

  /* ── Stars ───────────────────────────────────────── */
  const starCount = 800;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const starAlpha = new Float32Array(starCount);

  for (let i = 0; i < starCount; i++) {
    starPos[i * 3]     = (Math.random() - 0.5) * 300;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 200;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 200 - 50;
    starAlpha[i] = Math.random();
  }

  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('alpha',    new THREE.BufferAttribute(starAlpha, 1));

  const starMat = new THREE.PointsMaterial({
    color: 0xFFFFFF,
    size: 0.6,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
  });

  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* ── End Portal Particles ────────────────────────── */
  const particleCount = 400;
  const partGeo = new THREE.BufferGeometry();
  const partPos = new Float32Array(particleCount * 3);
  const partVel = [];

  for (let i = 0; i < particleCount; i++) {
    const r     = 5 + Math.random() * 40;
    const theta = Math.random() * Math.PI * 2;
    const phi   = (Math.random() - 0.5) * Math.PI;
    partPos[i * 3]     = r * Math.cos(theta) * Math.cos(phi);
    partPos[i * 3 + 1] = r * Math.sin(phi) * 0.6;
    partPos[i * 3 + 2] = r * Math.sin(theta) * Math.cos(phi) - 20;
    partVel.push({
      vx: (Math.random() - 0.5) * 0.012,
      vy: (Math.random() - 0.5) * 0.008 + 0.004,
      vz: (Math.random() - 0.5) * 0.008,
      life: Math.random(),
    });
  }

  partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));

  // Purple gradient particles
  const purpleMat = new THREE.PointsMaterial({
    color: 0x9B59B6,
    size: 0.9,
    transparent: true,
    opacity: 0.8,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const purpleParticles = new THREE.Points(partGeo, purpleMat);
  scene.add(purpleParticles);

  // White/cyan accent particles
  const accentCount  = 200;
  const accentGeo    = new THREE.BufferGeometry();
  const accentPos    = new Float32Array(accentCount * 3);

  for (let i = 0; i < accentCount; i++) {
    accentPos[i * 3]     = (Math.random() - 0.5) * 120;
    accentPos[i * 3 + 1] = (Math.random() - 0.5) * 80;
    accentPos[i * 3 + 2] = (Math.random() - 0.5) * 60 - 30;
  }

  accentGeo.setAttribute('position', new THREE.BufferAttribute(accentPos, 3));

  const accentMat = new THREE.PointsMaterial({
    color: 0xC39BD3,
    size: 0.35,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const accentParticles = new THREE.Points(accentGeo, accentMat);
  scene.add(accentParticles);

  /* ── Floating End-Stone Shards ───────────────────── */
  const shards = [];
  const shardMat = new THREE.MeshBasicMaterial({ color: 0x3D1A6E, transparent: true, opacity: 0.4 });

  for (let i = 0; i < 8; i++) {
    const size = 0.8 + Math.random() * 2;
    const geo  = new THREE.BoxGeometry(size, size, size * 0.3);
    const mesh = new THREE.Mesh(geo, shardMat);
    mesh.position.set(
      (Math.random() - 0.5) * 80,
      (Math.random() - 0.5) * 40,
      -10 - Math.random() * 30
    );
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    scene.add(mesh);
    shards.push({
      mesh,
      rotSpeed: { x: (Math.random() - 0.5) * 0.003, y: (Math.random() - 0.5) * 0.005 },
      floatSpeed: 0.003 + Math.random() * 0.004,
      floatOffset: Math.random() * Math.PI * 2,
    });
  }

  /* ── Mouse Parallax ──────────────────────────────── */
  let mx = 0, my = 0;
  window.addEventListener('mousemove', (e) => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ── Animation ───────────────────────────────────── */
  let t = 0;

  function animate() {
    requestAnimationFrame(animate);
    t += 0.01;

    // Slowly rotate star field
    stars.rotation.y = t * 0.0005;
    stars.rotation.x = t * 0.0003;

    // Animate purple particles
    const pp = partGeo.attributes.position.array;
    for (let i = 0; i < particleCount; i++) {
      const v = partVel[i];
      pp[i * 3]     += v.vx;
      pp[i * 3 + 1] += v.vy;
      pp[i * 3 + 2] += v.vz;
      v.life += 0.003;

      // Reset if out of bounds
      if (Math.abs(pp[i * 3]) > 50 || pp[i * 3 + 1] > 30 || v.life > 1) {
        const r     = 5 + Math.random() * 30;
        const theta = Math.random() * Math.PI * 2;
        pp[i * 3]     = r * Math.cos(theta);
        pp[i * 3 + 1] = -15 + Math.random() * 5;
        pp[i * 3 + 2] = r * Math.sin(theta) - 20;
        v.life = 0;
      }
    }
    partGeo.attributes.position.needsUpdate = true;

    // Pulse opacity
    purpleMat.opacity = 0.5 + Math.sin(t * 1.5) * 0.15;
    accentMat.opacity = 0.3 + Math.sin(t * 2.1 + 1) * 0.15;

    // Float shards
    shards.forEach(({ mesh, rotSpeed, floatSpeed, floatOffset }) => {
      mesh.rotation.x += rotSpeed.x;
      mesh.rotation.y += rotSpeed.y;
      mesh.position.y  += Math.sin(t * floatSpeed + floatOffset) * 0.01;
    });

    // Camera mouse parallax
    camera.position.x += (mx * 3 - camera.position.x) * 0.03;
    camera.position.y += (-my * 2 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  animate();

  /* ── Form submit ─────────────────────────────────── */
  const form = document.querySelector('.contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      if (btn) {
        btn.textContent = '✓ Message Sent!';
        btn.disabled = true;
        btn.style.background = 'linear-gradient(135deg, #2ecc71, #27ae60)';
        setTimeout(() => {
          btn.textContent = '✦ Send Message';
          btn.disabled = false;
          btn.style.background = '';
          form.reset();
        }, 3000);
      }
    });
  }

  window.addEventListener('beforeunload', () => renderer.dispose());

})();
