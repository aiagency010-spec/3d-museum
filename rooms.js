function makeWall(scene, w, h, d, color, x, y, z, ry = 0, opts = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const matOpts = {
    color,
    roughness: opts.roughness !== undefined ? opts.roughness : 0.85,
    metalness: opts.metalness !== undefined ? opts.metalness : 0.0,
  };
  if (opts.map) matOpts.map = opts.map;
  if (opts.emissive) {
    matOpts.emissive = opts.emissive;
    matOpts.emissiveIntensity = opts.emissiveIntensity || 0.5;
  }
  const mat = new THREE.MeshStandardMaterial(matOpts);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.y = ry;
  mesh.receiveShadow = true;
  if (opts.castShadow) mesh.castShadow = true;
  scene.add(mesh);
  return mesh;
}

function makeCheckerTexture(colorA, colorB, tiles = 8) {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const tileSize = size / tiles;
  for (let row = 0; row < tiles; row++) {
    for (let col = 0; col < tiles; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? colorA : colorB;
      ctx.fillRect(col * tileSize, row * tileSize, tileSize, tileSize);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 5);
  return tex;
}

function makeCrackedFloorTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a1815';
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = '#3a3835';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(Math.random() * size, Math.random() * size);
    for (let j = 0; j < 4; j++) {
      ctx.lineTo(Math.random() * size, Math.random() * size);
    }
    ctx.closePath();
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function buildRenaissanceRoom(scene) {
  const centerZ = -12.5;
  const floorTex = makeCheckerTexture('#e8d8b0', '#c8b888');

  makeWall(scene, 20, 0.2, 25, 0xd8c8a0, 0, 0, centerZ, 0, { map: floorTex, roughness: 0.6 });
  makeWall(scene, 20, 0.2, 25, 0xc8b888, 0, 9, centerZ);
  makeWall(scene, 0.3, 9, 25, 0xc8b888, -10, 4.5, centerZ);
  makeWall(scene, 0.3, 9, 25, 0xc8b888, 10, 4.5, centerZ);
  makeWall(scene, 20, 9, 0.3, 0xc8b888, 0, 4.5, 0);
  makeWall(scene, 20, 9, 0.3, 0xa09060, 0, 4.5, -25);

  const columnMat = new THREE.MeshStandardMaterial({ color: 0xe8d8b0, roughness: 0.7 });
  const columnPositions = [
    [-6, 4, -6],
    [6, 4, -6],
    [-6, 4, -19],
    [6, 4, -19],
  ];
  columnPositions.forEach(([x, y, z]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.35, 8, 12), columnMat);
    col.position.set(x, y, z);
    col.castShadow = true;
    col.receiveShadow = true;
    scene.add(col);

    const capital = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.25, 0.9),
      new THREE.MeshStandardMaterial({ color: 0xc8a96e, roughness: 0.6 })
    );
    capital.position.set(x, 8.1, z);
    scene.add(capital);
  });

  const arch = new THREE.Mesh(
    new THREE.TorusGeometry(2.5, 0.2, 8, 20, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xc8b888, roughness: 0.8 })
  );
  arch.position.set(0, 4.5, -0.5);
  arch.rotation.x = Math.PI / 2;
  scene.add(arch);

  const oculus = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1.0, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff8e0,
      emissiveIntensity: 0.8,
      side: THREE.DoubleSide,
    })
  );
  oculus.position.set(0, 8.95, centerZ);
  oculus.rotation.x = -Math.PI / 2;
  scene.add(oculus);

  const cofferMat = new THREE.MeshStandardMaterial({ color: 0xb8a878, roughness: 0.9 });
  for (let i = -3; i <= 3; i++) {
    for (let j = -3; j <= 3; j++) {
      if (i === 0 && j === 0) continue;
      const coffer = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 2.2), cofferMat);
      coffer.position.set(i * 2.5, 8.85, centerZ + j * 3);
      scene.add(coffer);
    }
  }

  const lightPositions = [
    [-5, 8, -6],
    [5, 8, -6],
    [-5, 8, -19],
    [5, 8, -19],
  ];
  lightPositions.forEach(([x, y, z]) => {
    const light = new THREE.PointLight(0xffe8a0, 0.9, 18);
    light.position.set(x, y, z);
    light.castShadow = true;
    scene.add(light);
  });
}

function buildImpressionismRoom(scene) {
  const centerZ = -42;
  const wallColor = 0xd4cfe0;

  makeWall(scene, 22, 0.1, 22, 0x8b6914, 0, 0, centerZ, 0, { roughness: 0.9 });

  for (let i = 0; i < 55; i++) {
    const plankColor = i % 2 === 0 ? 0xa07840 : 0x8b6830;
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.08, 0.38),
      new THREE.MeshStandardMaterial({ color: plankColor, roughness: 0.95 })
    );
    plank.position.set(0, 0.06, centerZ - 10.5 + i * 0.4);
    plank.receiveShadow = true;
    scene.add(plank);
  }

  const panelMat = new THREE.MeshStandardMaterial({
    color: 0xf0f4ff,
    emissive: 0xe8f0ff,
    emissiveIntensity: 0.6,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const panelPositions = [
    [-5, 6.95, centerZ - 4],
    [5, 6.95, centerZ - 4],
    [-5, 6.95, centerZ + 4],
    [5, 6.95, centerZ + 4],
  ];
  panelPositions.forEach(([x, y, z]) => {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), panelMat);
    panel.rotation.x = Math.PI / 2;
    panel.position.set(x, y, z);
    scene.add(panel);
  });

  makeWall(scene, 22, 0.15, 22, wallColor, 0, 7, centerZ);

  const segments = 16;
  const radius = 11;
  for (let i = 0; i < segments; i++) {
    const angle = (i / segments) * Math.PI * 2;
    const x = Math.cos(angle) * radius;
    const z = centerZ + Math.sin(angle) * radius;
    makeWall(scene, 0.3, 7, 1.5, wallColor, x, 3.5, z, -angle + Math.PI / 2, { roughness: 0.95 });
  }

  const garden = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.3, 32),
    new THREE.MeshStandardMaterial({ color: 0x4a8a3a, roughness: 0.9 })
  );
  garden.position.set(0, 0.15, centerZ);
  garden.receiveShadow = true;
  scene.add(garden);

  const gardenRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.08, 8, 32),
    new THREE.MeshStandardMaterial({ color: 0x7a6040, roughness: 0.85 })
  );
  gardenRim.position.set(0, 0.2, centerZ);
  gardenRim.rotation.x = Math.PI / 2;
  scene.add(gardenRim);

  const skylightPositions = [
    [-5, 6.5, centerZ - 4],
    [5, 6.5, centerZ - 4],
    [-5, 6.5, centerZ + 4],
    [5, 6.5, centerZ + 4],
  ];
  skylightPositions.forEach(([x, y, z]) => {
    const spot = new THREE.SpotLight(0xe8f0ff, 0.6, 20, Math.PI / 3, 0.5);
    spot.position.set(x, y, z);
    spot.target.position.set(x, 0, z);
    scene.add(spot);
    scene.add(spot.target);
  });
}

function buildCubismRoom(scene) {
  const centerZ = -69;
  const floorTex = makeCrackedFloorTexture();
  const wallColors = [0x2a2520, 0x3a3530, 0x4a4540, 0x3a3530, 0x2a2520, 0x4a4540];
  const radius = 10;
  const wallHeight = 8;

  makeWall(scene, 22, 0.2, 22, 0x1a1815, 0, 0, centerZ, 0, { map: floorTex, roughness: 1.0 });

  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const nextAngle = ((i + 1) / 6) * Math.PI * 2 + Math.PI / 6;
    const midAngle = (angle + nextAngle) / 2;
    const x = Math.cos(midAngle) * radius;
    const z = centerZ + Math.sin(midAngle) * radius;
    const segAngle = -midAngle + Math.PI / 2;
    const segLen = radius * 1.05;
    makeWall(scene, segLen, wallHeight, 0.35, wallColors[i], x, wallHeight / 2, z, segAngle, { roughness: 1.0 });
  }

  const facetHeights = [6, 7, 8, 7, 6, 8];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const x = Math.cos(angle) * (radius * 0.6);
    const z = centerZ + Math.sin(angle) * (radius * 0.6);
    const h = facetHeights[i];
    const facet = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 8),
      new THREE.MeshStandardMaterial({ color: wallColors[i], roughness: 1.0, side: THREE.DoubleSide })
    );
    facet.position.set(x, h, z);
    facet.rotation.y = -angle + Math.PI / 2;
    facet.rotation.x = (i % 2 === 0 ? 0.15 : -0.12);
    facet.receiveShadow = true;
    scene.add(facet);
  }

  const jutAngles = [0, Math.PI / 3, (2 * Math.PI) / 3];
  jutAngles.forEach((angle, idx) => {
    const x = Math.cos(angle) * 4;
    const z = centerZ + Math.sin(angle) * 4;
    makeWall(scene, 2, 5, 0.4, wallColors[idx + 1], x, 2.5, z, angle, { roughness: 1.0, castShadow: true });
  });

  const spot = new THREE.SpotLight(0xd0c8b8, 1.2, 35, Math.PI / 5, 0.3);
  spot.position.set(12, 10, centerZ - 5);
  spot.target.position.set(0, 0, centerZ);
  spot.castShadow = true;
  spot.shadow.mapSize.width = 1024;
  spot.shadow.mapSize.height = 1024;
  scene.add(spot);
  scene.add(spot.target);
}

function buildAbstractRoom(scene) {
  const centerZ = -99;
  const wallColor = 0x1a1818;
  const featureWallColor = 0x252222;

  makeWall(scene, 28, 0.2, 28, 0x0a0808, 0, 0, centerZ, 0, { roughness: 0.1, metalness: 0.3 });
  makeWall(scene, 28, 0.2, 28, wallColor, 0, 14, centerZ);
  makeWall(scene, 0.4, 14, 28, featureWallColor, -14, 7, centerZ);
  makeWall(scene, 0.4, 14, 28, featureWallColor, 14, 7, centerZ);
  makeWall(scene, 28, 14, 0.4, wallColor, 0, 7, centerZ - 14);
  makeWall(scene, 28, 14, 0.4, wallColor, 0, 7, centerZ + 14);

  const spotLeft = new THREE.SpotLight(0xffffff, 2.0, 30, Math.PI / 12, 0.2);
  spotLeft.position.set(-12, 13, -95);
  spotLeft.target.position.set(-12, 0, -95);
  spotLeft.castShadow = true;
  scene.add(spotLeft);
  scene.add(spotLeft.target);

  const spotRight = new THREE.SpotLight(0xffffff, 2.0, 30, Math.PI / 12, 0.2);
  spotRight.position.set(12, 13, -103);
  spotRight.target.position.set(12, 0, -103);
  spotRight.castShadow = true;
  scene.add(spotRight);
  scene.add(spotRight.target);
}

function buildCorridor(scene, centerZ) {
  const wallColor = 0x1a1818;

  makeWall(scene, 5, 0.15, 6, 0x141210, 0, 0, centerZ);
  makeWall(scene, 5, 0.15, 6, wallColor, 0, 5, centerZ);
  makeWall(scene, 0.2, 5, 6, wallColor, -2.5, 2.5, centerZ);
  makeWall(scene, 0.2, 5, 6, wallColor, 2.5, 2.5, centerZ);

  for (let i = 0; i < 5; i++) {
    const lightStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.02, 0.3),
      new THREE.MeshStandardMaterial({
        color: 0xff9060,
        emissive: 0xff9060,
        emissiveIntensity: 0.8,
      })
    );
    lightStrip.position.set(0, 0.02, centerZ - 2.5 + i * 1.2);
    scene.add(lightStrip);
  }

  const corridorLight = new THREE.PointLight(0xff9060, 0.3, 10);
  corridorLight.position.set(0, 4, centerZ);
  scene.add(corridorLight);
}

function buildAllRooms(scene) {
  buildRenaissanceRoom(scene);
  buildCorridor(scene, -28);
  buildImpressionismRoom(scene);
  buildCorridor(scene, -56);
  buildCubismRoom(scene);
  buildCorridor(scene, -82);
  buildAbstractRoom(scene);
}
