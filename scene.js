/**
 * ============================================================================
 * MORPHING 3D FROSTED GLASS SCULPTURE (GPU Shader Morph + Lazy Dynamic Import)
 * ============================================================================
 * Checks device tier, network hints, reduced-motion, and WebGL capability
 * BEFORE downloading Three.js (~680 KB). Defers boot until after initial
 * paint, moves wave-morph displacement into GLSL vertex shaders (zero per-frame
 * JS vertex loops or computeVertexNormals overhead), and pauses automatically
 * when the tab is hidden or a fullscreen modal covers the viewport.
 */

(function scheduleSculptureScene() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

  const detectInitialTier = () => {
    if (prefersReducedMotion) return "low";
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (conn) {
      if (conn.saveData) return "low";
      if (conn.effectiveType === "slow-2g" || conn.effectiveType === "2g") return "low";
      if (conn.effectiveType === "3g") return "medium";
    }
    const cores = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    if (cores <= 2 || mem <= 2) return "low";
    if (cores <= 4 || mem <= 4 || window.innerWidth < 768 || isCoarsePointer) return "medium";
    return "high";
  };

  const hasWebGLSupport = () => {
    try {
      const testCanvas = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (testCanvas.getContext("webgl2") ||
            testCanvas.getContext("webgl") ||
            testCanvas.getContext("experimental-webgl"))
      );
    } catch (_) {
      return false;
    }
  };

  const fallbackToStatic = () => {
    document.body.classList.add("no-webgl");
    canvas.style.display = "none";
  };

  let tier = window.__DEVICE_TIER || detectInitialTier();
  if (tier === "low" || !hasWebGLSupport()) {
    fallbackToStatic();
    return;
  }

  const boot = async () => {
    if (document.body.classList.contains("tier-low") || window.__DEVICE_TIER === "low") {
      fallbackToStatic();
      return;
    }

    let THREE;
    try {
      THREE = await import("three");
    } catch (_) {
      fallbackToStatic();
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: tier === "high",
        alpha: true,
        powerPreference: tier === "high" ? "high-performance" : "default",
      });
    } catch (_) {
      fallbackToStatic();
      return;
    }

    if (!renderer || !renderer.getContext()) {
      fallbackToStatic();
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

    // ------------------------------------------------------------------------
    // Procedural Aurora Studio EnvMap (prevents dark glass on integrated GPUs)
    // ------------------------------------------------------------------------
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x07070c);

    const envPanelGeo = new THREE.PlaneGeometry(1, 1);
    const envPanels = [];
    const createLightPanel = (color, intensity, pos, scale) => {
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(envPanelGeo, mat);
      mesh.position.set(...pos);
      mesh.scale.set(...scale);
      mesh.lookAt(0, 0, 0);
      envScene.add(mesh);
      envPanels.push(mat);
    };

    createLightPanel(0x6366f1, 2.2, [-6, 4, 4], [8, 6, 1]);
    createLightPanel(0x22d3ee, 2.1, [6, -3, 4], [7, 5, 1]);
    createLightPanel(0xc7d2fe, 1.35, [0, 7, 2], [9, 3, 1]);
    createLightPanel(0x312e81, 1.6, [0, -6, -4], [10, 6, 1]);
    createLightPanel(0x67e8f9, 1.25, [-4, -2, -5], [6, 4, 1]);

    const envRT = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;
    envPanelGeo.dispose();
    envPanels.forEach((m) => m.dispose());
    pmremGenerator.dispose();

    // Studio Lights
    scene.add(new THREE.AmbientLight(0x818cf8, 0.38));

    const indigoLight = new THREE.PointLight(0x6366f1, 16, 24, 1.5);
    indigoLight.position.set(-3.8, 2.6, 4.2);
    scene.add(indigoLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 15, 24, 1.5);
    cyanLight.position.set(4.0, -2.4, 3.8);
    scene.add(cyanLight);

    const rimLight = new THREE.DirectionalLight(0xa5f3fc, 1.25);
    rimLight.position.set(1.5, 4.5, -3.5);
    scene.add(rimLight);

    // ------------------------------------------------------------------------
    // GPU-Morphed Frosted Glass Torus-Knot Sculpture
    // ------------------------------------------------------------------------
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const tubularSegments = tier === "high" ? 180 : 112;
    const radialSegments = tier === "high" ? 32 : 20;
    const geometry = new THREE.TorusKnotGeometry(
      1.48,
      0.41,
      tubularSegments,
      radialSegments,
      2,
      3
    );

    const shaderUniforms = {
      uTime: { value: 0 },
      uMorph: { value: 0 },
    };

    // Only use double-pass transmission FBO on desktop high tier >= 1024px
    const allowTransmission =
      tier === "high" && !isCoarsePointer && window.innerWidth >= 1024;

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x283058),
      emissive: new THREE.Color(0x090c1c),
      emissiveIntensity: 0.44,
      roughness: 0.22,
      metalness: 0.14,
      transmission: allowTransmission ? 0.44 : 0.0,
      transparent: true,
      opacity: allowTransmission ? 0.86 : 0.78,
      thickness: 1.35,
      ior: 1.48,
      iridescence: tier === "high" ? 0.9 : 0.55,
      iridescenceIOR: 1.38,
      iridescenceThicknessRange: [140, 540],
      clearcoat: 1.0,
      clearcoatRoughness: 0.14,
      specularIntensity: 0.95,
      specularColor: new THREE.Color(0x67e8f9),
      envMapIntensity: 1.38,
    });

    // Vertex-shader organic wave morph (zero JS vertex buffer updates!)
    glassMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = shaderUniforms.uTime;
      shader.uniforms.uMorph = shaderUniforms.uMorph;
      shader.vertexShader =
        `
        uniform float uTime;
        uniform float uMorph;
        ` +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
          #include <begin_vertex>
          float morphWave = sin(uMorph * 3.14159265);
          transformed.x *= 1.0 + morphWave * 0.12;
          transformed.y *= 1.0 - morphWave * 0.06;
          float angleG = atan(transformed.y, transformed.x);
          float waveFreqG = 2.0 + uMorph * 1.2;
          float waveAmpG = 0.035 + morphWave * 0.065;
          float rippleG = sin(angleG * waveFreqG + uTime * 0.65 + transformed.z * 0.9) * waveAmpG;
          transformed += normal * rippleG;
          `
        );
    };
    glassMaterial.customProgramCacheKey = () => "frosted-morph-v1";

    const glassMesh = new THREE.Mesh(geometry, glassMaterial);
    sculptureGroup.add(glassMesh);

    // Crisp Fresnel Rim Overlay Shell synced with exact same GLSL wave morph
    const fresnelMaterial = new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: new THREE.Color(0x6366f1) },
        uColorB: { value: new THREE.Color(0x22d3ee) },
        uTime: shaderUniforms.uTime,
        uMorph: shaderUniforms.uMorph,
      },
      vertexShader: `
        uniform float uTime;
        uniform float uMorph;
        varying vec3 vNormalW;
        varying vec3 vViewDir;
        varying vec3 vPos;
        void main() {
          vec3 p = position;
          float morphWave = sin(uMorph * 3.14159265);
          p.x *= 1.0 + morphWave * 0.12;
          p.y *= 1.0 - morphWave * 0.06;
          float angle = atan(p.y, p.x);
          float waveFreq = 2.0 + uMorph * 1.2;
          float waveAmp = 0.035 + morphWave * 0.065;
          float ripple = sin(angle * waveFreq + uTime * 0.65 + p.z * 0.9) * waveAmp;
          p += normal * ripple;

          vec4 worldPos = modelMatrix * vec4(p, 1.0);
          vNormalW = normalize(mat3(modelMatrix) * normal);
          vViewDir = normalize(cameraPosition - worldPos.xyz);
          vPos = p;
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
    const particleCount = tier === "high" ? 56 : 24;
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

    // ------------------------------------------------------------------------
    // Scroll, Pointer & Visibility State
    // ------------------------------------------------------------------------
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

    const onPointerMove = (e) => {
      if (e.pointerType !== "mouse" || state.disposed) return;
      state.targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.targetMouseY = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const updateScrollTarget = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      state.targetScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    };
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    updateScrollTarget();

    let resizeTimer = null;
    const handleResize = () => {
      if (state.disposed) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (state.disposed) return;
        const w = window.innerWidth;
        const h = window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
        renderer.setSize(w, h, false);
      }, 120);
    };
    window.addEventListener("resize", handleResize, { passive: true });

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

    const clock = new THREE.Clock();
    let rafId = null;

    const renderFrame = () => {
      if (state.disposed || state.paused) return;
      const elapsed = clock.getElapsedTime();

      state.scrollProgress += (state.targetScroll - state.scrollProgress) * 0.075;
      state.mouseX += (state.targetMouseX - state.mouseX) * 0.06;
      state.mouseY += (state.targetMouseY - state.mouseY) * 0.06;

      shaderUniforms.uTime.value = elapsed;
      shaderUniforms.uMorph.value = state.scrollProgress;

      const isRtl = document.documentElement.dir === "rtl";
      const isMobile = window.innerWidth < 768;
      const pose = getScrollPose(state.scrollProgress, isRtl, isMobile);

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

      particles.rotation.y = elapsed * 0.03 + state.scrollProgress * 0.6;
      particles.rotation.x = state.mouseY * 0.08;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    const setPaused = (shouldPause) => {
      if (state.disposed || state.paused === shouldPause) return;
      state.paused = shouldPause;
      if (shouldPause) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        clock.stop();
      } else {
        clock.start();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const cleanup = () => {
      if (state.disposed) return;
      state.disposed = true;
      clearTimeout(resizeTimer);
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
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

    document.addEventListener("visibilitychange", () => {
      setPaused(document.hidden || document.body.classList.contains("modal-open"));
    });

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      fallbackToStatic();
      cleanup();
    });

    window.__setSculpturePaused = (paused) => {
      setPaused(Boolean(paused) || document.hidden);
    };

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
      fallbackToStatic();
      cleanup();
    };

    window.addEventListener("beforeunload", cleanup);
    rafId = requestAnimationFrame(renderFrame);
  };

  // Defer WebGL compilation slightly after initial layout & hero paint
  const startBoot = () => {
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => boot(), { timeout: 350 });
    } else {
      setTimeout(boot, 60);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startBoot, { once: true });
  } else {
    startBoot();
  }
})();
