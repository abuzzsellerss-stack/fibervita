'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HuskBackground3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const getWidth = () => window.innerWidth;
    const getHeight = () => window.innerHeight;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 85;

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 3. Ambient & Directional Lighting (No visible halo sprite on cursor)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xfff5d0, 2.0);
    dirLight.position.set(30, 45, 50);
    scene.add(dirLight);

    // Dynamic 3D tracking light to illuminate nearby flakes (Warm Amber/Purple)
    const trackingLight = new THREE.PointLight(0xf5a623, 4.5, 75, 1.4);
    trackingLight.position.set(0, 0, 20);
    scene.add(trackingLight);

    // 4. Refined Botanical Husk Geometries (Medium-delicate authentic scale)
    function createHuskGeometry(length, width, curl) {
      const geometry = new THREE.PlaneGeometry(width, length, 10, 14);
      const pos = geometry.attributes.position;
      
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        
        // Organic seed/husk taper
        const normalizedY = (y / (length / 2));
        const taper = Math.cos(normalizedY * (Math.PI / 2.2));
        pos.setX(i, x * Math.max(0.2, taper));

        // Boat-shaped curve + subtle wave
        const curveZ = curl * (1 - (x / (width / 2)) ** 2) * (1 - normalizedY ** 2);
        const wave = Math.sin(y * 2.4) * 0.15;
        pos.setZ(i, curveZ + wave);
      }
      
      geometry.computeVertexNormals();
      return geometry;
    }

    // Balanced medium-fine flake sizes: neither oversized nor invisible specks
    const geometries = [
      createHuskGeometry(1.2, 0.50, 0.35),
      createHuskGeometry(1.4, 0.60, 0.40),
      createHuskGeometry(0.95, 0.42, 0.28),
      createHuskGeometry(1.3, 0.55, 0.36)
    ];

    // 5. Flake Base Color Configurations (Route A: Vibrant Everyday Wellness)
    const flakeTypes = [
      { color: 0xf5a623, emissive: 0xf5a623, name: 'sun_orange' },
      { color: 0xf2d65c, emissive: 0xf5a623, name: 'warm_yellow' },
      { color: 0x657a4d, emissive: 0x829e61, name: 'natural_green' },
      { color: 0xeadcc7, emissive: 0xf2d65c, name: 'warm_cream' },
      { color: 0x35105b, emissive: 0x8139f5, name: 'deep_purple' }
    ];

    // 6. Spawn 260 Individual Flakes with Independent Emissive Glow
    const flakesGroup = new THREE.Group();
    const flakeCount = 260;
    const flakeObjects = [];

    const spreadX = 110;
    const spreadY = 80;

    for (let i = 0; i < flakeCount; i++) {
      const geom = geometries[Math.floor(Math.random() * geometries.length)];
      
      // Distributed mix of Route A wellness palette
      const type = flakeTypes[Math.floor(Math.random() * flakeTypes.length)];

      // Each mesh has its own material clone so its individual glow can be animated
      const mat = new THREE.MeshStandardMaterial({
        color: type.color,
        emissive: type.emissive,
        emissiveIntensity: 0.08, // Resting subtle glow
        roughness: 0.45,
        metalness: 0.1,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.92
      });

      const mesh = new THREE.Mesh(geom, mat);

      // Distribute across 3D coordinates safely behind camera
      const x = (Math.random() - 0.5) * spreadX;
      const y = (Math.random() - 0.5) * spreadY;
      const z = -55 + Math.random() * 65; // -55 to +10 (camera at 85)
      mesh.position.set(x, y, z);

      mesh.rotation.set(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2
      );

      // Refined scale: delicate, elegant, natural
      const baseScale = 0.65 + Math.random() * 0.35;
      mesh.scale.set(baseScale, baseScale, baseScale);

      const flakeData = {
        mesh,
        material: mat,
        baseX: x,
        baseY: y,
        baseZ: z,
        baseScale,
        currentGlow: 0.08,
        targetGlow: 0.08,
        rotSpeedX: (Math.random() - 0.5) * 0.010,
        rotSpeedY: (Math.random() - 0.5) * 0.014,
        rotSpeedZ: (Math.random() - 0.5) * 0.008,
        floatSpeed: 0.7 + Math.random() * 0.7,
        floatSeed: Math.random() * Math.PI * 2,
        parallaxWeight: 0.6 + ((z + 55) / 65) * 1.2
      };

      flakeObjects.push(flakeData);
      flakesGroup.add(mesh);
    }

    scene.add(flakesGroup);

    // 7. Interactive Mouse / Touch Tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    // Scroll Parallax Tracking
    let targetScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
    let currentScrollY = targetScrollY;
    let maxScroll = 1;

    const updateMaxScroll = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    updateMaxScroll();

    const handleScroll = () => {
      targetScrollY = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 8. Responsive Resize
    const handleResize = () => {
      if (!camera || !renderer || !container) return;
      const w = getWidth();
      const h = getHeight();
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateMaxScroll();
    };

    window.addEventListener('resize', handleResize);

    // 9. 60FPS Animation Loop
    let animationFrameId;
    const startTime = performance.now();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const elapsedTime = (performance.now() - startTime) * 0.001;

      // Smooth cursor lerp
      mouseX += (targetX - mouseX) * 0.06;
      mouseY += (targetY - mouseY) * 0.06;

      // Smooth scroll lerp
      currentScrollY += (targetScrollY - currentScrollY) * 0.08;
      const scrollProgress = Math.min(1, Math.max(0, currentScrollY / maxScroll));

      // Camera tilt & parallax with scroll depth
      camera.position.x = mouseX * 13;
      camera.position.y = -mouseY * 10 - scrollProgress * 32;
      camera.position.z = 85 - scrollProgress * 14;
      camera.lookAt(0, -scrollProgress * 25, 0);

      // Projected 3D cursor position
      const cursor3DX = mouseX * 35;
      const cursor3DY = -mouseY * 25 - scrollProgress * 25;

      trackingLight.position.set(cursor3DX, cursor3DY, 20);

      // Flake positions & Particle-specific Glow Calculation
      const cursorVec = new THREE.Vector3(cursor3DX, cursor3DY, 15);
      const glowRadius = 24; // Distance threshold for particles to glow

      for (let i = 0; i < flakeObjects.length; i++) {
        const flake = flakeObjects[i];
        const m = flake.mesh;
        const mat = flake.material;

        // Slow tumbling rotation
        m.rotation.x += flake.rotSpeedX;
        m.rotation.y += flake.rotSpeedY;
        m.rotation.z += flake.rotSpeedZ;

        // Wave floating
        const wave = Math.sin(elapsedTime * flake.floatSpeed + flake.floatSeed) * 0.65;
        const waveH = Math.cos(elapsedTime * flake.floatSpeed * 0.7 + flake.floatSeed) * 0.45;

        // Parallax offset from mouse & page scroll
        const parallaxX = -mouseX * 6.0 * flake.parallaxWeight;
        const parallaxY = mouseY * 5.0 * flake.parallaxWeight;
        const scrollParallaxY = scrollProgress * 26 * flake.parallaxWeight;

        m.position.x = flake.baseX + waveH + parallaxX;
        m.position.y = flake.baseY + wave + parallaxY + scrollParallaxY;

        // Calculate proximity to cursor: THE PARTICLES GLOW!
        const dist = m.position.distanceTo(cursorVec);
        if (dist < glowRadius) {
          const proximity = 1 - (dist / glowRadius);
          // Target intense emissive glow on the particle itself (up to 3.8 intensity)
          flake.targetGlow = 0.08 + Math.pow(proximity, 1.8) * 3.8;
          // Flake gently orients / flutters toward the cursor energy
          m.rotation.y += flake.rotSpeedY * (1 + proximity * 4);
        } else {
          // Cool back down to resting state
          flake.targetGlow = 0.08;
        }

        // Smooth glow fade-in / fade-out
        flake.currentGlow += (flake.targetGlow - flake.currentGlow) * 0.12;
        mat.emissiveIntensity = flake.currentGlow;
      }

      // Group breathing
      flakesGroup.rotation.y = Math.sin(elapsedTime * 0.12) * 0.06 + mouseX * 0.05;
      flakesGroup.rotation.x = Math.cos(elapsedTime * 0.1) * 0.04 - mouseY * 0.03;

      renderer.render(scene, camera);
    };

    animate();

    // 10. Cleanup
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);

      geometries.forEach(g => g.dispose());
      flakeObjects.forEach(f => f.material.dispose());
      renderer.dispose();

      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
        overflow: 'hidden'
      }}
      aria-hidden="true"
    />
  );
}
