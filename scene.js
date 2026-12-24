/**
 * ============================================================================
 * MORPHING 3D FROSTED GLASS SCULPTURE (Three.js + Device Tiers + Visibility)
 * ============================================================================
 * Renders a continuous frosted-glass torus-knot sculpture behind story
 * sections. Respects device capability tiers (high / medium / low), pauses
 * automatically when the tab is hidden, caps pixel ratio <= 2 (or <= 1.5 on
 * medium), and degrades gracefully to CSS aurora + SVG monogram if WebGL is
 * unavailable or context is lost.
 */

import * as THREE from "three";

(function initSculptureScene() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const detectInitialTier = () => {
    if (prefersReducedMotion) return "low";
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    if (saveData || cores <= 2 || mem <= 2) return "low";
    if (cores <= 4 || mem <= 4 || window.innerWidth < 768) return "medium";
    return "high";
  };

  let tier = window.__DEVICE_TIER || detectInitialTier();
  if (tier === "low") {
    document.body.classList.add("no-webgl");
    canvas.style.display = "none";
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: tier === "high",
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (_) {
    document.body.classList.add("no-webgl");
    canvas.style.display = "none";
    return;
  }

  if (!renderer || !renderer.getContext()) {
    document.body.classList.add("no-webgl");
    canvas.style.display = "none";
    return;
  }

  let maxDpr = tier === "high" ? 2 : 1.5;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, 7.2);

  // --------------------------------------------------------------------------
  // Procedural Studio / Aurora Environment Map (prevents dark glass on iGPUs)
  // --------------------------------------------------------------------------
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x07070c);

  const createLightPanel = (color, intensity, pos, scale) => {
    const geo = new THREE.PlaneGeometry(1, 1);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.scale.set(...scale);
    mesh.lookAt(0, 0, 0);
    envScene.add(mesh);
  };

  createLightPanel(0x6366f1, 2.2, [-6, 4, 4], [8, 6, 1]);
  createLightPanel(0x22d3ee, 2.1, [6, -3, 4], [7, 5, 1]);
  createLightPanel(0xc7d2fe, 1.35, [0, 7, 2], [9, 3, 1]);
  createLightPanel(0x312e81, 1.6, [0, -6, -4], [10, 6, 1]);
  createLightPanel(0x67e8f9, 1.25, [-4, -2, -5], [6, 4, 1]);

  const envRT = pmremGenerator.fromScene(envScene, 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // Studio Lights
  const ambientLight = new THREE.AmbientLight(0x818cf8, 0.35);
  scene.add(ambientLight);

  const indigoLight = new THREE.PointLight(0x6366f1, 16, 24, 1.5);
  indigoLight.position.set(-3.8, 2.6, 4.2);
  scene.add(indigoLight);

  const cyanLight = new THREE.PointLight(0x22d3ee, 15, 24, 1.5);
  cyanLight.position.set(4.0, -2.4, 3.8);
  scene.add(cyanLight);

  const rimLight = new THREE.DirectionalLight(0xa5f3fc, 1.25);
  rimLight.position.set(1.5, 4.5, -3.5);
  scene.add(rimLight);

  // --------------------------------------------------------------------------
  // Morphing Frosted Glass Torus-Knot Sculpture
  // --------------------------------------------------------------------------
  const sculptureGroup = new THREE.Group();
  scene.add(sculptureGroup);

  const tubularSegments = tier === "high" ? 200 : 120;
  const radialSegments = tier === "high" ? 38 : 24;
  const geometry = new THREE.TorusKnotGeometry(
    1.48,
    0.41,
    tubularSegments,
    radialSegments,
    2,
    3
  );
  const posAttr = geometry.attributes.position;
  const normAttr = geometry.attributes.normal;
  const basePositions = new Float32Array(posAttr.array);
  const baseNormals = new Float32Array(normAttr.array);

  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x283058),
    emissive: new THREE.Color(0x090c1c),
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.14,
    transmission: tier === "high" ? 0.52 : 0.28,
    transparent: true,
    opacity: 0.85,
    thickness: 1.4,
    ior: 1.48,
    iridescence: tier === "high" ? 0.92 : 0.5,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [140, 540],
    clearcoat: 1.0,
    clearcoatRoughness: 0.14,
    specularIntensity: 0.95,
    specularColor: new THREE.Color(0x67e8f9),
    envMapIntensity: 1.35,
  });

  const glassMesh = new THREE.Mesh(geometry, glassMaterial);
  sculptureGroup.add(glassMesh);

  // Crisp Fresnel Rim Overlay Shell (guarantees clear silhouette on every GPU)
  const fresnelMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: new THREE.Color(0x6366f1) },
      uColorB: { value: new THREE.Color(0x22d3ee) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - worldPos.xyz);
        vPos = position;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uTime;
      varying vec3 vNormalW;
      varying vec3 vViewDir;
      varying vec3 vPos;
      void main() {
        float fresnel = pow(1.0 - max(dot(normalize(vNormalW), normalize(vViewDir)), 0.0), 2.5);
        float blend = 0.5 + 0.5 * sin(vPos.x * 1.1 + vPos.y * 0.9 + uTime * 0.45);
        vec3 col = mix(uColorA, uColorB, blend);
        float alpha = fresnel * 0.68;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const fresnelMesh = new THREE.Mesh(geometry, fresnelMaterial);
  fresnelMesh.scale.setScalar(1.006);
  sculptureGroup.add(fresnelMesh);

  // Subtle floating micro-particles around sculpture
  const particleCount = tier === "high" ? 64 : 28;
  const particleGeo = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 2.6 + Math.random() * 3.4;
    particlePositions[i * 3] = Math.cos(angle) * radius;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.2;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 3.2;
  }
  particleGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(particlePositions, 3)
  );
  const particleMat = new THREE.PointsMaterial({
    color: 0xa5f3fc,
    size: 0.032,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // --------------------------------------------------------------------------
  // Scroll & Pointer State
  // --------------------------------------------------------------------------
  const state = {
    scrollProgress: 0,
    targetScroll: 0,
    mouseX: 0,
    mouseY: 0,
    targetMouseX: 0,
    targetMouseY: 0,
    disposed: false,
    paused: false,
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || state.disposed) return;
      state.targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.targetMouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );

  const updateScrollTarget = () => {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    state.targetScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  };

  window.addEventListener("scroll", updateScrollTarget, { passive: true });
  updateScrollTarget();

  const handleResize = () => {
    if (state.disposed) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(w, h, false);
  };
  window.addEventListener("resize", handleResize);

  // Morph Geometry Helper
  let frameCounter = 0;
  const morphGeometry = (t, morphAmt) => {
    const arr = posAttr.array;
    const count = posAttr.count;
    const waveFreq = 2.0 + morphAmt * 1.2;
    const waveAmp = 0.035 + Math.sin(morphAmt * Math.PI) * 0.065;
    const stretchX = 1 + Math.sin(morphAmt * Math.PI) * 0.12;
    const stretchY = 1 - Math.sin(morphAmt * Math.PI) * 0.06;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const bx = basePositions[i3] * stretchX;
      const by = basePositions[i3 + 1] * stretchY;
      const bz = basePositions[i3 + 2];

      const nx = baseNormals[i3];
      const ny = baseNormals[i3 + 1];
      const nz = baseNormals[i3 + 2];

      const angle = Math.atan2(by, bx);
      const ripple =
        Math.sin(angle * waveFreq + t * 0.65 + bz * 0.9) * waveAmp;

      arr[i3] = bx + nx * ripple;
      arr[i3 + 1] = by + ny * ripple;
      arr[i3 + 2] = bz + nz * ripple;
    }
    posAttr.needsUpdate = true;
    // Compute normals every frame on high tier, every 2nd frame on medium tier
    if (tier === "high" || frameCounter % 2 === 0) {
      geometry.computeVertexNormals();
    }
  };

  const getScrollPose = (p, isRtl, isMobile) => {
    const dirSign = isRtl ? -1 : 1;
    const mobileScale = isMobile ? 0.62 : 1.0;

    const heroShift = (1 - Math.min(p * 2.2, 1)) * 1.18;
    const xOffset =
      (Math.sin(p * Math.PI * 2.0 + 0.65) * 1.32 + heroShift) *
      dirSign *
      (isMobile ? 0.45 : 1.0);
    const yOffset = Math.cos(p * Math.PI * 1.6) * 0.35 - 0.08;
    const zOffset = -0.35 - Math.sin(p * Math.PI) * 1.0 - (isMobile ? 0.75 : 0);

    const scale = (1.02 - Math.sin(p * Math.PI) * 0.14) * mobileScale;
    const rotX = 0.32 + p * Math.PI * 1.15;
    const rotY = -0.38 + p * Math.PI * 1.9;
    const rotZ = p * 0.75;

    return { xOffset, yOffset, zOffset, scale, rotX, rotY, rotZ };
  };

  // --------------------------------------------------------------------------
  // Animation Loop + Tab Visibility Pause
  // --------------------------------------------------------------------------
  const clock = new THREE.Clock();
  let rafId = null;

  const renderFrame = () => {
    if (state.disposed || state.paused) return;
    frameCounter++;
    const elapsed = clock.getElapsedTime();

    state.scrollProgress += (state.targetScroll - state.scrollProgress) * 0.075;
    state.mouseX += (state.targetMouseX - state.mouseX) * 0.06;
    state.mouseY += (state.targetMouseY - state.mouseY) * 0.06;

    const isRtl = document.documentElement.dir === "rtl";
    const isMobile = window.innerWidth < 768;
    const pose = getScrollPose(state.scrollProgress, isRtl, isMobile);

    morphGeometry(elapsed, state.scrollProgress);

    sculptureGroup.position.set(
      pose.xOffset + state.mouseX * 0.35,
      pose.yOffset + state.mouseY * 0.25,
      pose.zOffset
    );

    sculptureGroup.rotation.set(
      pose.rotX + state.mouseY * 0.22 + elapsed * 0.08,
      pose.rotY + state.mouseX * 0.28 + elapsed * 0.12,
      pose.rotZ + elapsed * 0.04
    );

    sculptureGroup.scale.setScalar(pose.scale);
    fresnelMaterial.uniforms.uTime.value = elapsed;

    particles.rotation.y = elapsed * 0.03 + state.scrollProgress * 0.6;
    particles.rotation.x = state.mouseY * 0.08;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(renderFrame);
  };

  const cleanup = () => {
    if (state.disposed) return;
    state.disposed = true;
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("scroll", updateScrollTarget);
    window.removeEventListener("resize", handleResize);
    geometry.dispose();
    glassMaterial.dispose();
    fresnelMaterial.dispose();
    particleGeo.dispose();
    particleMat.dispose();
    envRT.dispose();
    renderer.dispose();
  };

  // Pause rendering cleanly when tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (state.disposed) return;
    if (document.hidden) {
      state.paused = true;
      if (rafId) cancelAnimationFrame(rafId);
      clock.stop();
    } else {
      state.paused = false;
      clock.start();
      rafId = requestAnimationFrame(renderFrame);
    }
  });

  // WebGL context loss graceful degradation
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    document.body.classList.add("no-webgl");
    canvas.style.display = "none";
    cleanup();
  });

  // Expose hooks for RTL flips and dynamic tier downgrade
  window.__refreshSculptureLayout = () => {
    if (!state.disposed && !state.paused) {
      renderer.render(scene, camera);
    }
  };

  window.__setSculptureTierMedium = () => {
    if (state.disposed) return;
    tier = "medium";
    maxDpr = 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    glassMaterial.transmission = 0.0;
    glassMaterial.opacity = 0.78;
    glassMaterial.iridescence = 0.55;
    glassMaterial.needsUpdate = true;
  };

  window.__setSculptureTierLow = () => {
    document.body.classList.add("no-webgl");
    canvas.style.display = "none";
    cleanup();
  };

  window.addEventListener("beforeunload", cleanup);
  rafId = requestAnimationFrame(renderFrame);
})();
