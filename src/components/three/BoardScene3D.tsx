import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { BOARD_TILES } from '../../data/boardData';
import { getCharacterById, type PawnArchetype } from '../../data/characters';
import { getThemeById } from '../../data/themes';
import type { GameState } from '../../engine/gameEngine';

interface BoardScene3DProps {
  gameState: GameState;
  diceAnimKey: number;
  selectedTile: number | null;
  followActivePawn: boolean;
  zoomLevel: number;
  onSelectTile: (tileIndex: number) => void;
}

function createPawnMesh(archetype: PawnArchetype, primary: string, secondary: string): THREE.Group {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: primary, flatShading: true, roughness: 0.45 });
  const secMat = new THREE.MeshStandardMaterial({ color: secondary, flatShading: true, roughness: 0.35, metalness: 0.2 });

  // Pedestal ring
  const pedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.38, 0.12, 8),
    new THREE.MeshStandardMaterial({ color: '#142224', flatShading: true }),
  );
  pedestal.position.y = 0.06;
  pedestal.castShadow = true;
  group.add(pedestal);

  if (archetype === 'kancil') {
    // Si Cili Mascot Low-Poly Pawn: emerald vest body, warm tan head, pointy ears, gold batik udeng
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.56, 6), baseMat);
    body.position.y = 0.36;
    const head = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.2, 0),
      new THREE.MeshStandardMaterial({ color: '#D99B62', flatShading: true }),
    );
    head.position.y = 0.72;
    const udeng = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.055, 5, 8), secMat);
    udeng.rotation.x = Math.PI / 2;
    udeng.position.y = 0.82;
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), new THREE.MeshStandardMaterial({ color: '#D99B62', flatShading: true }));
    earL.position.set(-0.11, 0.96, 0);
    earL.rotation.z = 0.25;
    const earR = earL.clone();
    earR.position.x = 0.11;
    earR.rotation.z = -0.25;
    group.add(body, head, udeng, earL, earR);
  } else if (archetype === 'pocong') {
    // Cute Low-Poly Bang Poci wrapped silhouette + jade ribbon & knotted crown
    const wrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.42, 4, 7), baseMat);
    wrap.position.y = 0.46;
    const tieMid = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 5, 8), secMat);
    tieMid.rotation.x = Math.PI / 2;
    tieMid.position.y = 0.44;
    const topKnot = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.24, 5), baseMat);
    topKnot.position.y = 0.9;
    group.add(wrap, tieMid, topKnot);
  } else if (archetype === 'kunti') {
    // Graceful floating Neng Melati + crimson jasmine halo
    const gown = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 7), baseMat);
    gown.position.y = 0.48;
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), new THREE.MeshStandardMaterial({ color: '#FDE8D8', flatShading: true }));
    head.position.y = 0.86;
    const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), secMat);
    flower.position.set(0.14, 0.96, 0.06);
    group.add(gown, head, flower);
  } else if (archetype === 'garuda') {
    // Winged Garuda Saka
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.62, 6), baseMat);
    body.position.y = 0.42;
    const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), secMat);
    head.position.y = 0.8;
    const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.24), secMat);
    wingL.position.set(-0.26, 0.56, -0.05);
    wingL.rotation.z = 0.4;
    const wingR = wingL.clone();
    wingR.position.x = 0.26;
    wingR.rotation.z = -0.4;
    group.add(body, head, wingL, wingR);
  } else if (archetype === 'tuyul') {
    // Yul Juragan with oversized faceted gold coin hat
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.45, 6), baseMat);
    body.position.y = 0.34;
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.19, 0), baseMat);
    head.position.y = 0.68;
    const coinCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 8), secMat);
    coinCrown.position.y = 0.9;
    coinCrown.rotation.z = 0.2;
    group.add(body, head, coinCrown);
  } else if (archetype === 'genderuwo') {
    // Sturdy Mbah Gendru with banyan horns
    const body = new THREE.Mesh(new THREE.DodecahedronGeometry(0.29, 0), baseMat);
    body.position.y = 0.44;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.26), baseMat);
    head.position.y = 0.78;
    const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 4), secMat);
    hornL.position.set(-0.14, 0.98, 0);
    hornL.rotation.z = 0.3;
    const hornR = hornL.clone();
    hornR.position.x = 0.14;
    hornR.rotation.z = -0.3;
    group.add(body, head, hornL, hornR);
  } else {
    // Classic Nusantara Hero Figurine (Aji, Laras, Daeng, Kirana, Lutung, Timun)
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 0.52, 6), baseMat);
    body.position.y = 0.38;
    const head = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.18, 0),
      new THREE.MeshStandardMaterial({ color: '#E8B892', flatShading: true }),
    );
    head.position.y = 0.76;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), secMat);
    hat.position.y = 0.95;
    group.add(body, head, hat);
  }

  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
    }
  });
  return group;
}

function createBuildingMesh(level: number, ownerColor: string, festival: boolean): THREE.Group {
  const g = new THREE.Group();
  const accentMat = new THREE.MeshStandardMaterial({ color: ownerColor, flatShading: true, roughness: 0.45 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#FBF7EE', flatShading: true, roughness: 0.7 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#F3C45B',
    emissive: '#D99B26',
    emissiveIntensity: 0.35,
    flatShading: true,
    metalness: 0.65,
    roughness: 0.22,
  });

  if (level === 0) {
    // Tanah dimiliki: patok bendera
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 5), creamMat);
    pole.position.y = 0.22;
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.04), accentMat);
    flag.position.set(0.11, 0.38, 0);
    g.add(pole, flag);
  } else if (level === 1) {
    // Level 1: Warung Nusantara
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.42), creamMat);
    wall.position.y = 0.15;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.24, 4), accentMat);
    roof.position.y = 0.42;
    roof.rotation.y = Math.PI / 4;
    g.add(wall, roof);
  } else if (level === 2) {
    // Level 2: Rumah Adat Nusantara
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 0.46), creamMat);
    wall.position.y = 0.21;
    const leftPeak = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 4), accentMat);
    leftPeak.position.set(-0.2, 0.56, 0);
    leftPeak.rotation.z = 0.32;
    const rightPeak = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 4), accentMat);
    rightPeak.position.set(0.2, 0.56, 0);
    rightPeak.rotation.z = -0.32;
    g.add(wall, leftPeak, rightPeak);
  } else if (level === 3) {
    // Level 3: Vila Bertingkat
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.4, 0.56), creamMat);
    lower.position.y = 0.2;
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.35, 0.42), creamMat);
    upper.position.y = 0.55;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.32, 4), accentMat);
    roof.position.y = 0.88;
    roof.rotation.y = Math.PI / 4;
    g.add(lower, upper, roof);
  } else {
    // Level 4: Landmark Monumen Emas Nusantara
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.24, 6), accentMat);
    base.position.y = 0.12;
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.98, 6), creamMat);
    tower.position.y = 0.72;
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), goldMat);
    crown.position.y = 1.38;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 16), goldMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.15;
    halo.name = 'landmarkHalo';
    g.add(base, tower, crown, halo);
  }

  if (festival) {
    const beacon = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.56, 16),
      new THREE.MeshBasicMaterial({ color: '#F3C45B', side: THREE.DoubleSide }),
    );
    beacon.rotation.x = -Math.PI / 2;
    beacon.position.y = 0.03;
    beacon.name = 'festivalRing';
    g.add(beacon);
  }

  g.traverse((obj) => {
    if (obj instanceof THREE.Mesh) obj.castShadow = true;
  });
  return g;
}

export function BoardScene3D({
  gameState,
  diceAnimKey,
  selectedTile,
  followActivePawn,
  zoomLevel,
  onSelectTile,
}: BoardScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(gameState);
  stateRef.current = gameState;
  const selectedTileRef = useRef(selectedTile);
  selectedTileRef.current = selectedTile;
  const followRef = useRef(followActivePawn);
  followRef.current = followActivePawn;
  const zoomRef = useRef(zoomLevel);
  zoomRef.current = zoomLevel;
  const onSelectTileRef = useRef(onSelectTile);
  onSelectTileRef.current = onSelectTile;
  const diceRollStartRef = useRef(0);

  useEffect(() => {
    diceRollStartRef.current = performance.now();
  }, [diceAnimKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initTheme = getThemeById(stateRef.current.themeId);
    scene.background = new THREE.Color(initTheme.skyColor);
    scene.fog = new THREE.FogExp2(initTheme.skyColor, 0.018);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);
    camera.position.set(0, 14.5, 14.5);
    camera.lookAt(0, 0, 0);

    // Lighting
    const ambient = new THREE.AmbientLight(initTheme.ambientColor, 1.0);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(initTheme.sunColor, 1.65);
    sun.position.set(10, 18, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -11;
    sun.shadow.camera.right = 11;
    sun.shadow.camera.top = 11;
    sun.shadow.camera.bottom = -11;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(initTheme.accentGlow, 0.65);
    fill.position.set(-10, 8, -9);
    scene.add(fill);

    // Low-poly animated ocean plane
    const oceanGeo = new THREE.PlaneGeometry(60, 60, 22, 22);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
    for (let i = 0; i < oceanBaseY.length; i += 1) {
      oceanBaseY[i] = (Math.random() - 0.5) * 0.25;
    }
    const oceanMat = new THREE.MeshStandardMaterial({
      color: initTheme.oceanColor,
      flatShading: true,
      roughness: 0.4,
      metalness: 0.12,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = -0.58;
    ocean.receiveShadow = true;
    scene.add(ocean);

    // Board pedestal frame
    const frameMat = new THREE.MeshStandardMaterial({
      color: initTheme.oceanDeepColor,
      flatShading: true,
      roughness: 0.65,
    });
    const boardBase = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.55, 13.6), frameMat);
    boardBase.position.y = -0.28;
    boardBase.receiveShadow = true;
    scene.add(boardBase);

    // Center Archipelago Relief Island
    const centerIslandGroup = new THREE.Group();
    scene.add(centerIslandGroup);
    const centerSea = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.14, 9.6),
      new THREE.MeshStandardMaterial({ color: initTheme.oceanColor, flatShading: true, roughness: 0.32 }),
    );
    centerSea.position.y = 0.04;
    centerSea.receiveShadow = true;
    centerIslandGroup.add(centerSea);

    const islandMat = new THREE.MeshStandardMaterial({
      color: initTheme.islandLandColor,
      flatShading: true,
      roughness: 0.8,
    });
    const islandCoords: Array<[number, number, number, number]> = [
      [-2.4, 0.2, 0.6, 1.3],
      [-0.4, 0.2, 1.4, 1.2],
      [0.6, 0.22, -1.2, 1.35],
      [2.1, 0.2, -0.3, 1.15],
      [2.8, 0.2, 1.6, 1.0],
      [-2.1, 0.18, -1.8, 0.95],
    ];
    islandCoords.forEach(([ix, iy, iz, r]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r, 0.34, 7), islandMat);
      m.position.set(ix, iy, iz);
      m.receiveShadow = true;
      m.castShadow = true;
      centerIslandGroup.add(m);
    });

    // Center Compass Emblem Ring
    const compassRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.06, 6, 24),
      new THREE.MeshStandardMaterial({ color: '#D99B26', flatShading: true, metalness: 0.55, roughness: 0.3 }),
    );
    compassRing.rotation.x = Math.PI / 2;
    compassRing.position.y = 0.14;
    centerIslandGroup.add(compassRing);

    // 32 Interactive Board Tiles
    const tileMeshes: THREE.Mesh[] = [];
    const tileBaseMaterials: THREE.MeshStandardMaterial[] = [];
    const selectionRing = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.76, 4),
      new THREE.MeshBasicMaterial({ color: '#F3C45B', side: THREE.DoubleSide }),
    );
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.rotation.z = Math.PI / 4;
    selectionRing.position.y = 0.24;
    selectionRing.visible = false;
    scene.add(selectionRing);

    BOARD_TILES.forEach((tile) => {
      const isCorner = tile.index % 8 === 0;
      const w = isCorner ? 1.42 : 1.32;
      const h = isCorner ? 0.32 : 0.24;
      const baseColor =
        tile.kind === 'start'
          ? '#19A974'
          : tile.kind === 'jail'
            ? '#64748B'
            : tile.kind === 'pot'
              ? '#D99B26'
              : tile.kind === 'tol_laut'
                ? '#0284C7'
                : tile.kind === 'rezeki'
                  ? '#10B981'
                  : tile.kind === 'takdir'
                    ? '#C8432E'
                    : tile.kind === 'festival'
                      ? '#EAB308'
                      : tile.kind === 'tax'
                        ? '#9F1239'
                        : tile.kind === 'hub'
                          ? '#1E40AF'
                          : initTheme.tileBaseColor;

      const mat = new THREE.MeshStandardMaterial({
        color: baseColor,
        flatShading: true,
        roughness: 0.65,
      });
      if (tile.kind === 'property') {
        tileBaseMaterials.push(mat);
      }

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
      mesh.position.set(tile.x, h / 2, tile.z);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      mesh.userData = { tileIndex: tile.index };
      scene.add(mesh);
      tileMeshes.push(mesh);

      // Colored island header bar on property tiles
      if (tile.kind === 'property' && tile.islandColor) {
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.92, 0.08, 0.28),
          new THREE.MeshStandardMaterial({ color: tile.islandColor, flatShading: true }),
        );
        const inset = tile.side === 'bottom' ? -0.45 : tile.side === 'top' ? 0.45 : 0;
        const insetX = tile.side === 'left' ? 0.45 : tile.side === 'right' ? -0.45 : 0;
        if (tile.side === 'left' || tile.side === 'right') {
          strip.rotation.y = Math.PI / 2;
        }
        strip.position.set(tile.x + insetX, h + 0.04, tile.z + inset);
        scene.add(strip);
      }

      // Corner 3D decorative pillars
      if (tile.kind === 'start') {
        const gateL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), new THREE.MeshStandardMaterial({ color: '#D99B26', flatShading: true }));
        gateL.position.set(tile.x - 0.38, 0.62, tile.z - 0.38);
        const gateR = gateL.clone();
        gateR.position.set(tile.x + 0.38, 0.62, tile.z - 0.38);
        const arch = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.2), new THREE.MeshStandardMaterial({ color: '#F3C45B', flatShading: true }));
        arch.position.set(tile.x, 1.0, tile.z - 0.38);
        scene.add(gateL, gateR, arch);
      }
    });

    // Dynamic Containers for Buildings and Pawns
    const buildingsGroup = new THREE.Group();
    scene.add(buildingsGroup);
    let lastBuildingSig = '';

    const pawnsMap = new Map<string, { group: THREE.Group; pos: THREE.Vector3; target: THREE.Vector3; hop: number }>();

    // Two 3D Animated Dice in Board Center
    const diceMat1 = new THREE.MeshStandardMaterial({ color: '#C8432E', flatShading: true, roughness: 0.3 });
    const diceMat2 = new THREE.MeshStandardMaterial({ color: '#FBF7EE', flatShading: true, roughness: 0.3 });
    const die1 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), diceMat1);
    die1.position.set(-0.7, 0.75, 0);
    die1.castShadow = true;
    const die2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), diceMat2);
    die2.position.set(0.7, 0.75, 0);
    die2.castShadow = true;
    scene.add(die1, die2);

    // Ambient Theme Particles
    const pCount = 90;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i += 1) {
      pPos[i * 3] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 1] = 0.6 + Math.random() * 6;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: initTheme.particleColor, size: 0.18, transparent: true, opacity: 0.82 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Orbit Drag + Tap Raycaster
    let orbitYaw = 0.0;
    let orbitPitch = 0.76;
    let isDragging = false;
    let dragDistance = 0;
    let prevX = 0;
    let prevY = 0;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      orbitYaw -= dx * 0.0065;
      orbitPitch = Math.max(0.45, Math.min(1.25, orbitPitch + dy * 0.005));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (dragDistance < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(tileMeshes, false);
        if (hits.length > 0) {
          const idx = hits[0].object.userData.tileIndex;
          if (typeof idx === 'number') {
            onSelectTileRef.current(idx);
          }
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const lookAtTarget = new THREE.Vector3(0, 0, 0);
    let rafId = 0;
    const clock = new THREE.Clock();

    const syncDynamicEntities = () => {
      const gs = stateRef.current;

      // Sync Theme Atmosphere
      const th = getThemeById(gs.themeId);
      (scene.background as THREE.Color).set(th.skyColor);
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.set(th.skyColor);
      oceanMat.color.set(th.oceanColor);
      (centerSea.material as THREE.MeshStandardMaterial).color.set(th.oceanColor);
      frameMat.color.set(th.oceanDeepColor);
      islandMat.color.set(th.islandLandColor);
      sun.color.set(th.sunColor);
      ambient.color.set(th.ambientColor);
      fill.color.set(th.accentGlow);
      pMat.color.set(th.particleColor);
      tileBaseMaterials.forEach((m) => m.color.set(th.tileBaseColor));

      // Sync Buildings only when properties state changes
      const sig = JSON.stringify(gs.properties);
      if (sig !== lastBuildingSig) {
        lastBuildingSig = sig;
        while (buildingsGroup.children.length > 0) {
          const c = buildingsGroup.children[0];
          buildingsGroup.remove(c);
        }
        for (const [idxStr, prop] of Object.entries(gs.properties)) {
          const idx = Number(idxStr);
          const tile = BOARD_TILES[idx];
          const owner = gs.players.find((p) => p.id === prop.ownerId);
          if (!tile || !owner) continue;
          const bMesh = createBuildingMesh(prop.level, owner.color, prop.festivalRounds > 0);
          // Offset building slightly toward inner edge so pawns stand clearly beside it
          const inwardX = tile.side === 'left' ? 0.28 : tile.side === 'right' ? -0.28 : 0;
          const inwardZ = tile.side === 'bottom' ? -0.28 : tile.side === 'top' ? 0.28 : 0;
          bMesh.position.set(tile.x + inwardX, 0.25, tile.z + inwardZ);
          buildingsGroup.add(bMesh);
        }
      }

      // Sync Pawns
      const activeIds = new Set(gs.players.map((p) => p.id));
      for (const [pid, entry] of pawnsMap.entries()) {
        if (!activeIds.has(pid)) {
          scene.remove(entry.group);
          pawnsMap.delete(pid);
        }
      }

      gs.players.forEach((p, idx) => {
        const tile = BOARD_TILES[p.position];
        const offsetAngle = (idx / Math.max(1, gs.players.length)) * Math.PI * 2;
        const offsetR = 0.28;
        const tx = tile.x + Math.cos(offsetAngle) * offsetR;
        const tz = tile.z + Math.sin(offsetAngle) * offsetR;

        let entry = pawnsMap.get(p.id);
        if (!entry) {
          const charDef = getCharacterById(p.characterId);
          const group = createPawnMesh(charDef.archetype, p.color, charDef.secondaryColor);
          group.position.set(tx, 0.26, tz);
          scene.add(group);
          entry = {
            group,
            pos: new THREE.Vector3(tx, 0.26, tz),
            target: new THREE.Vector3(tx, 0.26, tz),
            hop: 0,
          };
          pawnsMap.set(p.id, entry);
        }
        entry.group.visible = !p.bankrupt;
        if (entry.target.distanceTo(new THREE.Vector3(tx, 0.26, tz)) > 0.05) {
          entry.target.set(tx, 0.26, tz);
          entry.hop = 1.0;
        }
      });

      // Selection ring
      const sel = selectedTileRef.current;
      if (sel !== null && BOARD_TILES[sel]) {
        selectionRing.visible = true;
        selectionRing.position.set(BOARD_TILES[sel].x, 0.28, BOARD_TILES[sel].z);
      } else {
        selectionRing.visible = false;
      }
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      syncDynamicEntities();

      // Animate Ocean Waves
      if (!prefersReduced) {
        const posAttr = oceanGeo.attributes.position;
        for (let i = 0; i < posAttr.count; i += 1) {
          const x = posAttr.getX(i);
          const z = posAttr.getZ(i);
          posAttr.setY(i, oceanBaseY[i] + Math.sin(x * 0.35 + t * 1.4) * 0.14 + Math.cos(z * 0.35 + t * 1.1) * 0.12);
        }
        posAttr.needsUpdate = true;
      }

      // Animate Pawns hopping smoothly
      const activePlayer = stateRef.current.players[stateRef.current.turnIndex];
      for (const [pid, entry] of pawnsMap.entries()) {
        entry.pos.lerp(entry.target, prefersReduced ? 1 : 0.14);
        let bounceY = 0;
        if (!prefersReduced) {
          if (entry.hop > 0.02) {
            bounceY = Math.sin(entry.hop * Math.PI) * 0.85;
            entry.hop *= 0.88;
          } else if (activePlayer && pid === activePlayer.id) {
            bounceY = Math.abs(Math.sin(t * 4.2)) * 0.18;
          }
        }
        entry.group.position.set(entry.pos.x, 0.26 + bounceY, entry.pos.z);
        if (!prefersReduced && activePlayer && pid === activePlayer.id) {
          entry.group.rotation.y = Math.sin(t * 2.5) * 0.35;
        }
      }

      // Animate Landmarks & Festival rings
      if (!prefersReduced) {
        buildingsGroup.traverse((obj) => {
          if (obj.name === 'landmarkHalo') obj.rotation.z = t * 1.6;
          if (obj.name === 'festivalRing') {
            const s = 1 + Math.sin(t * 4) * 0.12;
            obj.scale.set(s, s, 1);
          }
        });
      }

      // Animate 3D Rolling Dice
      const elapsedSinceRoll = (performance.now() - diceRollStartRef.current) / 1000;
      if (!prefersReduced && elapsedSinceRoll < 0.75) {
        const prog = elapsedSinceRoll / 0.75;
        const arc = Math.sin(prog * Math.PI) * 2.1;
        die1.position.y = 0.75 + arc;
        die2.position.y = 0.75 + arc * 0.92;
        die1.rotation.set(t * 14, t * 11, t * 9);
        die2.rotation.set(-t * 12, t * 13, -t * 8);
      } else {
        const [d1, d2] = stateRef.current.lastDice;
        die1.position.y += (0.68 - die1.position.y) * 0.2;
        die2.position.y += (0.68 - die2.position.y) * 0.2;
        die1.rotation.set(d1 * 0.5, d1 * 0.8, 0);
        die2.rotation.set(d2 * 0.6, -d2 * 0.7, 0);
      }

      // Animate Ambient Theme Particles
      if (!prefersReduced) {
        const th = getThemeById(stateRef.current.themeId);
        const arr = pGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < pCount; i += 1) {
          if (th.particleKind === 'rain') {
            arr[i * 3 + 1] -= 0.12;
            if (arr[i * 3 + 1] < 0.2) arr[i * 3 + 1] = 6.5;
          } else if (th.particleKind === 'lanterns') {
            arr[i * 3 + 1] += 0.014;
            if (arr[i * 3 + 1] > 6.8) arr[i * 3 + 1] = 0.8;
          } else {
            arr[i * 3 + 1] += Math.sin(t * 1.4 + i) * 0.006;
          }
        }
        pGeo.attributes.position.needsUpdate = true;
        particles.rotation.y = t * 0.06;
      }

      // Camera positioning (Orbit + Zoom + optional follow active pawn)
      const desiredFocus = new THREE.Vector3(0, 0, 0);
      if (followRef.current && activePlayer) {
        const pEntry = pawnsMap.get(activePlayer.id);
        if (pEntry) {
          desiredFocus.set(pEntry.pos.x * 0.38, 0.2, pEntry.pos.z * 0.38);
        }
      }
      lookAtTarget.lerp(desiredFocus, 0.07);

      const radius = 18.5 / Math.max(0.65, Math.min(1.6, zoomRef.current));
      const camX = lookAtTarget.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * radius;
      const camY = Math.sin(orbitPitch) * radius + 1.5;
      const camZ = lookAtTarget.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * radius;
      camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.12);
      camera.lookAt(lookAtTarget);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[360px] cursor-grab active:cursor-grabbing touch-none select-none"
      aria-label="Papan Permainan 3D Low-Poly Juragan Nusantara"
    />
  );
}
