import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getThemeById } from '../../data/themes';

interface HeroDiorama3DProps {
  themeId: string;
}

export function HeroDiorama3D({ themeId }: HeroDiorama3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(getThemeById(themeId));
  themeRef.current = getThemeById(themeId);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = container.clientWidth || 520;
    const height = container.clientHeight || 420;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 5.4, 9.6);
    camera.lookAt(0, 0.4, 0);

    const theme = themeRef.current;

    // Lights
    const ambient = new THREE.AmbientLight(theme.ambientColor, 0.95);
    scene.add(ambient);

    const sun = new THREE.DirectionalLight(theme.sunColor, 1.85);
    sun.position.set(6, 11, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    scene.add(sun);

    const rimLight = new THREE.DirectionalLight(theme.accentGlow, 0.85);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    // Master diorama group
    const diorama = new THREE.Group();
    scene.add(diorama);

    // 1. Floating Low-Poly Water Disc + Bedrock Cone
    const waterGeo = new THREE.CylinderGeometry(4.2, 3.6, 0.42, 12, 1);
    const waterMat = new THREE.MeshStandardMaterial({
      color: theme.oceanColor,
      flatShading: true,
      roughness: 0.3,
      metalness: 0.15,
    });
    const waterDisc = new THREE.Mesh(waterGeo, waterMat);
    waterDisc.position.y = -0.35;
    waterDisc.receiveShadow = true;
    diorama.add(waterDisc);

    const bedrockGeo = new THREE.ConeGeometry(3.55, 2.2, 9);
    const bedrockMat = new THREE.MeshStandardMaterial({
      color: '#5C4433',
      flatShading: true,
      roughness: 0.9,
    });
    const bedrock = new THREE.Mesh(bedrockGeo, bedrockMat);
    bedrock.rotation.x = Math.PI;
    bedrock.position.y = -1.65;
    diorama.add(bedrock);

    // 2. Sculpted Nusantara Archipelago Island
    const sandGeo = new THREE.CylinderGeometry(3.05, 3.3, 0.35, 10);
    const sandMat = new THREE.MeshStandardMaterial({ color: '#E8CFA2', flatShading: true, roughness: 0.85 });
    const sand = new THREE.Mesh(sandGeo, sandMat);
    sand.position.y = -0.05;
    sand.receiveShadow = true;
    diorama.add(sand);

    const grassGeo = new THREE.CylinderGeometry(2.65, 2.95, 0.4, 9);
    const grassMat = new THREE.MeshStandardMaterial({
      color: theme.islandLandColor,
      flatShading: true,
      roughness: 0.78,
    });
    const grass = new THREE.Mesh(grassGeo, grassMat);
    grass.position.y = 0.25;
    grass.receiveShadow = true;
    grass.castShadow = true;
    diorama.add(grass);

    // Mini low-poly volcano mountain (Bromo / Rinjani)
    const mountainGeo = new THREE.ConeGeometry(1.1, 1.55, 6);
    const mountainMat = new THREE.MeshStandardMaterial({ color: '#2F6F54', flatShading: true, roughness: 0.85 });
    const mountain = new THREE.Mesh(mountainGeo, mountainMat);
    mountain.position.set(-1.1, 1.15, -0.8);
    mountain.castShadow = true;
    diorama.add(mountain);

    const snowPeakGeo = new THREE.ConeGeometry(0.38, 0.52, 6);
    const snowPeakMat = new THREE.MeshStandardMaterial({ color: '#F5EFE0', flatShading: true });
    const peak = new THREE.Mesh(snowPeakGeo, snowPeakMat);
    peak.position.set(-1.1, 1.72, -0.8);
    diorama.add(peak);

    // 3. Monas Landmark with Gleaming Gold Flame
    const monasGroup = new THREE.Group();
    monasGroup.position.set(0.15, 0.45, -0.15);
    const monasBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.25, 0.8),
      new THREE.MeshStandardMaterial({ color: '#F5EFE0', flatShading: true }),
    );
    monasBase.position.y = 0.12;
    const monasCup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.22, 0.28, 4),
      new THREE.MeshStandardMaterial({ color: '#EFE7D2', flatShading: true }),
    );
    monasCup.position.y = 0.42;
    monasCup.rotation.y = Math.PI / 4;
    const monasShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.18, 1.65, 4),
      new THREE.MeshStandardMaterial({ color: '#FBF7EE', flatShading: true }),
    );
    monasShaft.position.y = 1.25;
    monasShaft.rotation.y = Math.PI / 4;
    monasShaft.castShadow = true;
    const monasFlame = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshStandardMaterial({
        color: '#F3C45B',
        emissive: '#D99B26',
        emissiveIntensity: 0.55,
        flatShading: true,
        metalness: 0.65,
        roughness: 0.22,
      }),
    );
    monasFlame.position.y = 2.26;
    monasFlame.scale.set(0.75, 1.4, 0.75);
    monasGroup.add(monasBase, monasCup, monasShaft, monasFlame);
    diorama.add(monasGroup);

    // 4. Rumah Gadang (Sumatera) Mini Low-Poly
    const gadang = new THREE.Group();
    gadang.position.set(1.25, 0.45, 0.65);
    gadang.rotation.y = -0.5;
    const gBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.48, 0.52),
      new THREE.MeshStandardMaterial({ color: '#7A3E2C', flatShading: true }),
    );
    gBody.position.y = 0.24;
    gBody.castShadow = true;
    const roofMat = new THREE.MeshStandardMaterial({ color: '#C8432E', flatShading: true });
    const leftHorn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 4), roofMat);
    leftHorn.position.set(-0.32, 0.72, 0);
    leftHorn.rotation.z = 0.36;
    const rightHorn = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 4), roofMat);
    rightHorn.position.set(0.32, 0.72, 0);
    rightHorn.rotation.z = -0.36;
    const midRoof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 4), new THREE.MeshStandardMaterial({ color: '#D99B26', flatShading: true }));
    midRoof.position.set(0, 0.68, 0);
    gadang.add(gBody, leftHorn, rightHorn, midRoof);
    diorama.add(gadang);

    // 5. Pura Candi Bentar (Bali)
    const pura = new THREE.Group();
    pura.position.set(-1.15, 0.45, 1.05);
    pura.rotation.y = 0.55;
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#9E6240', flatShading: true });
    for (const side of [-0.34, 0.34]) {
      const pillar = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.05, 4), stoneMat);
      pillar.position.set(side, 0.52, 0);
      pillar.castShadow = true;
      pura.add(pillar);
    }
    diorama.add(pura);

    // 6. Low-Poly Trees
    const treePositions: Array<[number, number, number]> = [
      [1.55, 0.45, -0.75],
      [-0.2, 0.45, 1.65],
      [0.85, 0.45, -1.35],
      [-1.85, 0.45, 0.15],
    ];
    for (const [tx, ty, tz] of treePositions) {
      const tree = new THREE.Group();
      tree.position.set(tx, ty, tz);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.09, 0.48, 5),
        new THREE.MeshStandardMaterial({ color: '#6E4730', flatShading: true }),
      );
      trunk.position.y = 0.24;
      const crown = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.28, 0),
        new THREE.MeshStandardMaterial({ color: '#19A974', flatShading: true }),
      );
      crown.position.y = 0.58;
      crown.castShadow = true;
      tree.add(trunk, crown);
      diorama.add(tree);
    }

    // 7. Sailing Pinisi Ship orbiting the coast
    const pinisiPivot = new THREE.Group();
    diorama.add(pinisiPivot);
    const pinisi = new THREE.Group();
    pinisi.position.set(3.45, -0.05, 0);
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.18, 0.72),
      new THREE.MeshStandardMaterial({ color: '#783C26', flatShading: true }),
    );
    const sail = new THREE.Mesh(
      new THREE.ConeGeometry(0.28, 0.65, 3),
      new THREE.MeshStandardMaterial({ color: '#FBF7EE', flatShading: true }),
    );
    sail.position.set(0, 0.42, 0);
    pinisi.add(hull, sail);
    pinisiPivot.add(pinisi);

    // 8. Two Orbiting 3D Low-Poly Crimson & Gold Dice
    const diceGroup = new THREE.Group();
    diorama.add(diceGroup);
    const diceMat = new THREE.MeshStandardMaterial({
      color: '#C8432E',
      flatShading: true,
      roughness: 0.32,
      metalness: 0.2,
    });
    const die1 = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), diceMat);
    die1.position.set(-2.45, 2.35, 1.4);
    die1.castShadow = true;
    const die2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.5, 0.5),
      new THREE.MeshStandardMaterial({ color: '#D99B26', flatShading: true, roughness: 0.25, metalness: 0.45 }),
    );
    die2.position.set(2.55, 2.15, -0.8);
    die2.castShadow = true;
    diceGroup.add(die1, die2);

    // 9. Floating Low-Poly Clouds
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 3; i += 1) {
      const c = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.9 });
      const b1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.38, 0), mat);
      const b2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mat);
      b2.position.set(0.34, -0.05, 0.08);
      const b3 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), mat);
      b3.position.set(-0.32, -0.06, -0.04);
      c.add(b1, b2, b3);
      const angle = (i / 3) * Math.PI * 2;
      c.position.set(Math.cos(angle) * 3.4, 2.75 + i * 0.22, Math.sin(angle) * 2.8);
      diorama.add(c);
      clouds.push(c);
    }

    // 10. Shimmering Ambient Particles
    const particleCount = 64;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const r = 1.6 + Math.random() * 3.1;
      const a = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(a) * r;
      pPos[i * 3 + 1] = 0.2 + Math.random() * 3.2;
      pPos[i * 3 + 2] = Math.sin(a) * r;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: theme.particleColor,
      size: 0.13,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(pGeo, pMat);
    diorama.add(particles);

    // Interactive pointer tilt
    let targetRotY = 0;
    let targetRotX = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      targetRotY = nx * 0.42;
      targetRotX = ny * 0.16;
    };
    container.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Update live theme colors smoothly
      const activeTheme = themeRef.current;
      waterMat.color.set(activeTheme.oceanColor);
      grassMat.color.set(activeTheme.islandLandColor);
      sun.color.set(activeTheme.sunColor);
      ambient.color.set(activeTheme.ambientColor);
      rimLight.color.set(activeTheme.accentGlow);
      pMat.color.set(activeTheme.particleColor);

      if (!prefersReduced) {
        diorama.rotation.y += (targetRotY + Math.sin(t * 0.35) * 0.25 - diorama.rotation.y) * 0.04;
        diorama.rotation.x += (targetRotX - diorama.rotation.x) * 0.04;
        diorama.position.y = Math.sin(t * 1.15) * 0.14;
        pinisiPivot.rotation.y = t * 0.42;
        monasFlame.rotation.y = t * 1.8;
        die1.rotation.set(t * 0.8, t * 1.1, 0);
        die1.position.y = 2.25 + Math.sin(t * 1.9) * 0.22;
        die2.rotation.set(-t * 0.7, t * 0.9, t * 0.5);
        die2.position.y = 2.05 + Math.cos(t * 1.6) * 0.22;
        particles.rotation.y = t * 0.18;
        clouds.forEach((c, idx) => {
          c.position.y = 2.65 + idx * 0.2 + Math.sin(t * 0.9 + idx * 2) * 0.12;
        });
      }
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="w-full h-[340px] sm:h-[420px] lg:h-[470px] cursor-grab active:cursor-grabbing select-none"
      aria-label="Diorama 3D Low-Poly Kepulauan Nusantara Interaktif"
    />
  );
}
