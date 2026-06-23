const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0808);
scene.fog = new THREE.Fog(0x0a0808, 20, 80);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 1.7, -2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const ambient = new THREE.AmbientLight(0xffffff, 0.08);
scene.add(ambient);

buildAllRooms(scene);

const controls = new THREE.PointerLockControls(camera, document.body);
scene.add(controls.getObject());

const blocker = document.getElementById('blocker');
const crosshair = document.getElementById('crosshair');
const roomLabel = document.getElementById('room-label');

blocker.addEventListener('click', () => {
  controls.lock();
});

controls.addEventListener('lock', () => {
  blocker.style.display = 'none';
  crosshair.style.display = 'block';
  roomLabel.style.display = 'block';
});

controls.addEventListener('unlock', () => {
  blocker.style.display = 'flex';
  crosshair.style.display = 'none';
});

const keys = { w: false, a: false, s: false, d: false };
const velocity = new THREE.Vector3();
const direction = new THREE.Vector3();
const SPEED = 6.0;

document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyW') keys.w = true;
  if (e.code === 'KeyA') keys.a = true;
  if (e.code === 'KeyS') keys.s = true;
  if (e.code === 'KeyD') keys.d = true;
  if (e.code === 'Escape') closeInfoPanel();
});

document.addEventListener('keyup', (e) => {
  if (e.code === 'KeyW') keys.w = false;
  if (e.code === 'KeyA') keys.a = false;
  if (e.code === 'KeyS') keys.s = false;
  if (e.code === 'KeyD') keys.d = false;
});

const COLLISION_ZONES = [
  { xMin: -9.5, xMax: 9.5, zMin: -24.5, zMax: -0.5 },
  { xMin: -2.2, xMax: 2.2, zMin: -30.5, zMax: -25.5 },
  { xMin: -10.5, xMax: 10.5, zMin: -52.5, zMax: -31.5 },
  { xMin: -2.2, xMax: 2.2, zMin: -58.5, zMax: -53.5 },
  { xMin: -9.5, xMax: 9.5, zMin: -78.5, zMax: -59.5 },
  { xMin: -2.2, xMax: 2.2, zMin: -84.5, zMax: -79.5 },
  { xMin: -13.5, xMax: 13.5, zMin: -112.5, zMax: -85.5 },
];

function clampToMuseum(pos) {
  let bestZone = null;
  let bestDist = Infinity;

  for (const zone of COLLISION_ZONES) {
    const cx = Math.max(zone.xMin, Math.min(zone.xMax, pos.x));
    const cz = Math.max(zone.zMin, Math.min(zone.zMax, pos.z));
    const dx = pos.x - cx;
    const dz = pos.z - cz;
    const dist = dx * dx + dz * dz;
    if (dist < bestDist) {
      bestDist = dist;
      bestZone = zone;
    }
  }

  if (bestZone) {
    pos.x = Math.max(bestZone.xMin + 0.5, Math.min(bestZone.xMax - 0.5, pos.x));
    pos.z = Math.max(bestZone.zMin + 0.5, Math.min(bestZone.zMax - 0.5, pos.z));
  }
}

function updateMovement(delta) {
  direction.z = Number(keys.w) - Number(keys.s);
  direction.x = Number(keys.d) - Number(keys.a);
  direction.normalize();

  velocity.set(0, 0, 0);
  if (keys.w || keys.s) velocity.z -= direction.z * SPEED * delta;
  if (keys.a || keys.d) velocity.x -= direction.x * SPEED * delta;

  controls.moveRight(-velocity.x);
  controls.moveForward(-velocity.z);

  controls.getObject().position.y = 1.7;
  clampToMuseum(controls.getObject().position);
}

function generatePaintingTexture(artwork) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size * 1.3;
  const ctx = c.getContext('2d');

  const palette = artwork.palette;

  if (artwork.style === 'renaissance') {
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = palette[1];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(c.width / 2, c.height * 0.45, 120, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = palette[3];
    ctx.lineWidth = 1;
    ctx.strokeRect(80, 60, c.width - 160, c.height - 120);
    ctx.beginPath();
    ctx.moveTo(c.width / 2, 60);
    ctx.lineTo(c.width / 2, c.height - 60);
    ctx.moveTo(80, c.height * 0.45);
    ctx.lineTo(c.width - 80, c.height * 0.45);
    ctx.stroke();
    ctx.fillStyle = palette[4];
    ctx.beginPath();
    ctx.ellipse(c.width / 2, c.height * 0.3, 40, 55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(c.width / 2 - 30, c.height * 0.45, 60, 140);
  }

  if (artwork.style === 'impressionism') {
    for (let y = 0; y < c.height; y += 6) {
      for (let x = 0; x < c.width; x += 8) {
        ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
        ctx.globalAlpha = 0.7 + Math.random() * 0.3;
        ctx.fillRect(x + Math.random() * 4 - 2, y + Math.random() * 4 - 2, 10 + Math.random() * 6, 5 + Math.random() * 4);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = palette[2];
    ctx.globalAlpha = 0.4;
    ctx.fillRect(0, c.height * 0.55, c.width, 3);
    ctx.globalAlpha = 1;
  }

  if (artwork.style === 'cubism') {
    ctx.fillStyle = palette[0];
    ctx.fillRect(0, 0, c.width, c.height);
    const planes = 18;
    for (let i = 0; i < planes; i++) {
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
      ctx.globalAlpha = 0.6 + Math.random() * 0.4;
      const x = Math.random() * c.width;
      const y = Math.random() * c.height;
      const w = 60 + Math.random() * 120;
      const h = 60 + Math.random() * 120;
      const angle = (Math.random() - 0.5) * 0.8;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = palette[1];
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * c.width, Math.random() * c.height);
      ctx.lineTo(Math.random() * c.width, Math.random() * c.height);
      ctx.stroke();
    }
  }

  if (artwork.style === 'abstract') {
    if (artwork.id === 'r4_1') {
      ctx.fillStyle = palette[3];
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = palette[0];
      ctx.fillRect(40, 40, c.width - 80, c.height * 0.4);
      ctx.fillStyle = palette[1];
      ctx.fillRect(40, c.height * 0.55, c.width - 80, c.height * 0.38);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = palette[3];
        ctx.globalAlpha = 0.05;
        ctx.fillRect(40, c.height * 0.4 - i * 2, c.width - 80, 4);
        ctx.fillRect(40, c.height * 0.55 - i * 2 + 40, c.width - 80, 4);
      }
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#f8f8f8';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.strokeStyle = '#080808';
      ctx.lineWidth = 40 + Math.random() * 30;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(60, 80);
      ctx.lineTo(c.width - 60, c.height * 0.5);
      ctx.stroke();
      ctx.lineWidth = 25;
      ctx.beginPath();
      ctx.moveTo(80, c.height - 80);
      ctx.lineTo(c.width * 0.6, 120);
      ctx.stroke();
    }
  }

  return new THREE.CanvasTexture(c);
}

const paintingMeshes = [];

function hangPainting(artwork, position, rotationY) {
  const texture = generatePaintingTexture(artwork);
  const aspectH = 1.3;
  const width = artwork.room === 'abstract' ? 3.2 : 2.2;
  const height = width * aspectH;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2010 });
  const frameGeo = new THREE.BoxGeometry(width + 0.12, height + 0.12, 0.05);
  const frame = new THREE.Mesh(frameGeo, frameMat);
  frame.position.copy(position);
  frame.rotation.y = rotationY;
  scene.add(frame);

  const canvasMat = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.9 });
  const canvasGeo = new THREE.PlaneGeometry(width, height);
  const canvas3d = new THREE.Mesh(canvasGeo, canvasMat);
  canvas3d.position.copy(position);

  const offset = 0.04;
  if (Math.abs(rotationY - Math.PI / 2) < 0.01) {
    canvas3d.position.x += offset;
  } else if (Math.abs(rotationY + Math.PI / 2) < 0.01) {
    canvas3d.position.x -= offset;
  } else if (Math.abs(rotationY) < 0.01) {
    canvas3d.position.z += offset;
  } else {
    canvas3d.position.z -= offset;
  }

  canvas3d.rotation.y = rotationY;
  canvas3d.userData = { artwork };
  scene.add(canvas3d);

  paintingMeshes.push(canvas3d);
}

hangPainting(ARTWORKS[0], new THREE.Vector3(-8.8, 2.5, -10), Math.PI / 2);
hangPainting(ARTWORKS[1], new THREE.Vector3(8.8, 2.5, -15), -Math.PI / 2);

hangPainting(ARTWORKS[2], new THREE.Vector3(-9.8, 2.5, -38), Math.PI / 2);
hangPainting(ARTWORKS[3], new THREE.Vector3(9.8, 2.5, -46), -Math.PI / 2);

hangPainting(ARTWORKS[4], new THREE.Vector3(-9.8, 2.5, -65), Math.PI / 2);
hangPainting(ARTWORKS[5], new THREE.Vector3(9.8, 2.5, -73), -Math.PI / 2);

hangPainting(ARTWORKS[6], new THREE.Vector3(-12, 4, -95), Math.PI / 2);
hangPainting(ARTWORKS[7], new THREE.Vector3(12, 4, -103), -Math.PI / 2);

let activePainting = null;

function checkProximity() {
  let closest = null;
  let closestDist = Infinity;

  for (const mesh of paintingMeshes) {
    const dist = camera.position.distanceTo(mesh.position);
    if (dist < 4 && dist < closestDist) {
      closestDist = dist;
      closest = mesh;
    }
  }

  if (closest && closest !== activePainting) {
    activePainting = closest;
    showInfoPanel(closest.userData.artwork);
  } else if (!closest && activePainting) {
    activePainting = null;
    closeInfoPanel();
  }
}

function showInfoPanel(artwork) {
  document.getElementById('info-movement').textContent = artwork.movement;
  document.getElementById('info-title').textContent = artwork.title;
  document.getElementById('info-artist').textContent = artwork.artist;
  document.getElementById('info-year').textContent = artwork.year;
  document.getElementById('info-description').textContent = artwork.description;
  document.getElementById('info-panel').classList.remove('hidden');
}

function closeInfoPanel() {
  document.getElementById('info-panel').classList.add('hidden');
  activePainting = null;
}

document.getElementById('close-panel').addEventListener('click', closeInfoPanel);

const ROOM_ZONES = [
  { zMin: -25, zMax: 0, label: 'I — Renaissance' },
  { zMin: -53, zMax: -31, label: 'II — Impressionism' },
  { zMin: -79, zMax: -59, label: 'III — Cubism' },
  { zMin: -113, zMax: -85, label: 'IV — Abstract Expressionism' },
];

function updateRoomLabel() {
  const z = camera.position.z;
  const zone = ROOM_ZONES.find(r => z >= r.zMin && z <= r.zMax);
  const el = document.getElementById('room-label');
  el.textContent = zone ? zone.label : '';
}

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();

  if (controls.isLocked) {
    updateMovement(delta);
    checkProximity();
    updateRoomLabel();
  }

  renderer.render(scene, camera);
}

animate();
