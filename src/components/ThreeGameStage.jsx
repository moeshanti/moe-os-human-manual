import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { KEY_COMBO_PREVIEW } from "../data/combos";
import { HALA_AVATARS, MOE_AVATARS } from "../data/relationships";

const KEY_LAYOUT = [
  // Row 1: Primary 3D Keys
  { id: "blue", row: 0, x: -1.72, z: -0.78, w: 1.48, d: 0.92, h: 0.34, bg: "#2563EB", fg: "#FFFFFF", emoji: "💙", title: "BLUE", sub: "Laugh" },
  { id: "white", row: 0, x: 0.0, z: -0.78, w: 1.48, d: 0.92, h: 0.34, bg: "#FFFFFF", fg: "#1E293B", emoji: "🤍", title: "WHITE", sub: "Cool" },
  { id: "black", row: 0, x: 1.72, z: -0.78, w: 1.48, d: 0.92, h: 0.34, bg: "#1E222B", fg: "#FFFFFF", emoji: "🖤", title: "BLACK", sub: "Tap/Hold" },
  // Row 2: Modifiers + Panic
  { id: "shift", row: 1, x: -1.65, z: 0.22, w: 1.62, d: 0.68, h: 0.3, bg: "#FF5C00", fg: "#FFFFFF", emoji: "⚡", title: "SHIFT", sub: "Combo!" },
  { id: "alt", row: 1, x: 0.12, z: 0.22, w: 1.56, d: 0.68, h: 0.3, bg: "#6D28D9", fg: "#FFFFFF", emoji: "✨", title: "ALT", sub: "Secret" },
  { id: "reset", row: 1, x: 1.78, z: 0.22, w: 1.32, d: 0.68, h: 0.32, bg: "#EF4444", fg: "#FFFFFF", emoji: "🚨", title: "FIX", sub: "Reset" },
  // Row 3: Care & Bribe Keys
  { id: "food", row: 2, x: -1.86, z: 1.08, w: 1.14, d: 0.66, h: 0.28, bg: "#FFF7ED", fg: "#1E293B", emoji: "🍔", title: "FOOD", sub: "Snack" },
  { id: "drink", row: 2, x: -0.62, z: 1.08, w: 1.14, d: 0.66, h: 0.28, bg: "#F0FDFA", fg: "#1E293B", emoji: "☕", title: "COFFEE", sub: "Sip" },
  { id: "love", row: 2, x: 0.62, z: 1.08, w: 1.14, d: 0.66, h: 0.28, bg: "#FDF2F8", fg: "#1E293B", emoji: "💖", title: "LOVE", sub: "Hearts" },
  { id: "gift", row: 2, x: 1.86, z: 1.08, w: 1.14, d: 0.66, h: 0.28, bg: "#FEFCE8", fg: "#1E293B", emoji: "🎁", title: "BRIBE", sub: "Gift" },
];

function drawKeyCapTexture(spec, subOverride, armed, isComboHighlight, holdPct = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 176;
  const ctx = canvas.getContext("2d");

  // Rounded key face fill
  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner subtle highlight border
  ctx.strokeStyle = isComboHighlight
    ? "#FF5C00"
    : armed
    ? "#FACC15"
    : spec.bg === "#FFFFFF"
    ? "#CBD5E1"
    : "rgba(255,255,255,0.28)";
  ctx.lineWidth = isComboHighlight || armed ? 14 : 8;
  ctx.strokeRect(7, 7, canvas.width - 14, canvas.height - 14);

  // Hold progress arc for Black key
  if (spec.id === "black" && holdPct > 0) {
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(128, 88, 66, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * holdPct);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Emoji + Title
  ctx.fillStyle = spec.fg;
  ctx.font = '700 40px "Fredoka", "Nunito", ui-rounded, sans-serif';
  ctx.fillText(`${spec.emoji} ${spec.title}`, 128, 68);

  // Subtitle
  ctx.font = '700 28px "Nunito", ui-rounded, sans-serif';
  ctx.fillStyle = isComboHighlight ? "#FACC15" : spec.fg;
  if (spec.bg.startsWith("#F") || spec.bg === "#FFFFFF" || spec.bg === "#FFF7ED") {
    ctx.fillStyle = isComboHighlight ? "#EA580C" : "#475569";
  }
  ctx.fillText(holdPct > 0 ? "HOLDING..." : subOverride || spec.sub, 128, 124);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function drawThermometerScaleTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.font = '700 32px "Fredoka", "Nunito", ui-rounded, sans-serif';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  const marks = [
    { val: "100°", y: 42, color: "#16A34A" },
    { val: "75°", y: 146, color: "#0D9488" },
    { val: "50°", y: 256, color: "#2563EB" },
    { val: "25°", y: 366, color: "#EA580C" },
    { val: "0°", y: 470, color: "#DC2626" },
  ];

  for (const m of marks) {
    ctx.fillStyle = m.color;
    ctx.fillRect(0, m.y - 3, 28, 6);
    ctx.fillText(m.val, 38, m.y);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function moodColorHex(m) {
  if (m < 15) return 0xff2e43;
  if (m < 30) return 0xff6b2b;
  if (m < 50) return 0xf59e0b;
  if (m < 75) return 0x3b82f6;
  if (m < 90) return 0x10b981;
  return 0xfacc15;
}

export default function ThreeGameStage({
  mood,
  moeExpr,
  halaExpr,
  activeOperator,
  armedModifier,
  unlockedCombos,
  overlayFx,
  iceAge,
  caffeineActive,
  blackHoldProgress,
  activeSpeaker, // null | "operator" | "moe"
  operatorSpeech,
  moeSpeech,
  burstText,
  onTriggerKey,
  onToggleModifier,
  onReset,
  onBlackDown,
  onBlackUp,
}) {
  const mountRef = useRef(null);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [webglFallback, setWebglFallback] = useState(false);

  // Keep latest callbacks & reactive state inside refs for Three.js loop
  const stateRef = useRef({
    mood,
    moeExpr,
    halaExpr,
    isHaloush: Boolean(activeOperator?.isHaloush),
    guestAvatar: activeOperator?.guestAvatar,
    armedModifier,
    unlockedCombos,
    overlayFx,
    iceAge,
    caffeineActive,
    blackHoldProgress,
    activeSpeaker,
  });
  stateRef.current = {
    mood,
    moeExpr,
    halaExpr,
    isHaloush: Boolean(activeOperator?.isHaloush),
    guestAvatar: activeOperator?.guestAvatar,
    armedModifier,
    unlockedCombos,
    overlayFx,
    iceAge,
    caffeineActive,
    blackHoldProgress,
    activeSpeaker,
  };

  const cbRef = useRef({
    onTriggerKey,
    onToggleModifier,
    onReset,
    onBlackDown,
    onBlackUp,
  });
  cbRef.current = {
    onTriggerKey,
    onToggleModifier,
    onReset,
    onBlackDown,
    onBlackUp,
  };

  const sceneHooksRef = useRef({
    triggerParticleBurst: null,
    pressKeyVisual: null,
    updateTextures: null,
  });

  // Trigger 3D particle burst whenever overlayFx / burstText updates
  useEffect(() => {
    if (burstText?.key && sceneHooksRef.current.triggerParticleBurst) {
      sceneHooksRef.current.triggerParticleBurst(overlayFx || "sparkles");
    }
  }, [burstText, overlayFx]);

  // Update 3D keycap labels when modifier / unlocked combos / black hold changes
  useEffect(() => {
    sceneHooksRef.current.updateTextures?.();
  }, [armedModifier, unlockedCombos, blackHoldProgress, moeExpr, halaExpr, activeOperator]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglFallback(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const updateSize = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 420;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // Responsive zoom so all 3D props + full 3D keyboard fit comfortably on narrow mobile & wide desktop
      const dist = camera.aspect < 0.95 ? 11.5 : camera.aspect < 1.3 ? 9.1 : 8.1;
      camera.position.set(0, 1.95, dist);
      camera.lookAt(0, 0.1, 0.2);
      camera.updateProjectionMatrix();
    };
    updateSize();

    // Warm sunlit lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xffedd5, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.45);
    keyLight.position.set(4, 8, 6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x60a5fa, 0.9, 20);
    rimLight.position.set(-4, 3, 4);
    scene.add(rimLight);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Texture loader cache for crisp portraits
    const texLoader = new THREE.TextureLoader();
    const avatarTexCache = new Map();
    const getAvatarTex = (url) => {
      if (avatarTexCache.has(url)) return avatarTexCache.get(url);
      const t = texLoader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      avatarTexCache.set(url, t);
      return t;
    };

    // Preload all avatar textures for instant zero-flicker swaps
    Object.values(MOE_AVATARS).forEach(getAvatarTex);
    Object.values(HALA_AVATARS).forEach(getAvatarTex);

    // =========================================
    // 1. 3D GLASS BULB THERMOMETER (0° to 100°)
    // =========================================
    const thermoGroup = new THREE.Group();
    thermoGroup.position.set(-2.35, 1.35, -0.2);
    worldGroup.add(thermoGroup);

    const backPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 2.55, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    backPlate.position.set(0.18, 0.12, -0.14);
    backPlate.receiveShadow = true;
    thermoGroup.add(backPlate);

    // Scale markings beside tube
    const scalePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 1.85),
      new THREE.MeshBasicMaterial({ map: drawThermometerScaleTexture(), transparent: true })
    );
    scalePlane.position.set(0.44, 0.25, -0.07);
    thermoGroup.add(scalePlane);

    // Outer clear glass tube & bulb
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
      metalness: 0.05,
    });
    const glassTube = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 1.9, 24), glassMat);
    glassTube.position.set(-0.08, 0.24, 0.02);
    thermoGroup.add(glassTube);

    const glassBulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), glassMat);
    glassBulb.position.set(-0.08, -0.76, 0.02);
    thermoGroup.add(glassBulb);

    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.12, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3, metalness: 0.6 })
    );
    topCap.position.set(-0.08, 1.22, 0.02);
    thermoGroup.add(topCap);

    // Inner dynamic liquid bulb + rising column
    const liquidMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    });
    const liquidBulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), liquidMat);
    liquidBulb.position.set(-0.08, -0.76, 0.02);
    thermoGroup.add(liquidBulb);

    const liquidColGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 20);
    // Anchor cylinder from its bottom
    liquidColGeo.translate(0, 0.5, 0);
    const liquidCol = new THREE.Mesh(liquidColGeo, liquidMat);
    liquidCol.position.set(-0.08, -0.64, 0.02);
    thermoGroup.add(liquidCol);

    // Tiny rising bubbles inside thermometer
    const thermoBubbles = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 })
      );
      b.position.set(-0.08 + (Math.random() - 0.5) * 0.1, -0.6 + i * 0.35, 0.08);
      thermoGroup.add(b);
      thermoBubbles.push(b);
    }

    // =========================================
    // 2. 3D MOE CHARACTER MEDALLION & PROPS
    // =========================================
    const moeGroup = new THREE.Group();
    moeGroup.position.set(0, 1.5, -0.1);
    worldGroup.add(moeGroup);

    const moePad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.96, 1.04, 0.14, 36),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    moePad.position.y = -1.1;
    moePad.receiveShadow = true;
    moeGroup.add(moePad);

    const moeRingMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.22, metalness: 0.15 });
    const moeCoin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.16, 48),
      moeRingMat
    );
    moeCoin.rotation.x = Math.PI / 2;
    moeCoin.castShadow = true;
    moeGroup.add(moeCoin);

    const moeFaceMat = new THREE.MeshBasicMaterial({ map: getAvatarTex(MOE_AVATARS.happy) });
    const moeFace = new THREE.Mesh(new THREE.CircleGeometry(0.87, 48), moeFaceMat);
    moeFace.position.z = 0.086;
    moeGroup.add(moeFace);

    // 3D Sunglasses for Corporate Ice Age
    const shadesGroup = new THREE.Group();
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.8 });
    const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.06), shadeMat);
    leftLens.position.set(-0.22, 0.05, 0.13);
    const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.06), shadeMat);
    rightLens.position.set(0.22, 0.05, 0.13);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), shadeMat);
    bridge.position.set(0, 0.08, 0.13);
    shadesGroup.add(leftLens, rightLens, bridge);
    shadesGroup.visible = false;
    moeGroup.add(shadesGroup);

    // 3D Ice Cubes floating around Moe during Ice Age
    const iceCubes = [];
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.65,
      roughness: 0.1,
    });
    for (let i = 0; i < 4; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), iceMat);
      cube.visible = false;
      moeGroup.add(cube);
      iceCubes.push(cube);
    }

    // 3D Steam puffs for Rage
    const steamPuffs = [];
    const steamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), steamMat);
      s.visible = false;
      moeGroup.add(s);
      steamPuffs.push(s);
    }

    // =========================================
    // 3. 3D HALOUSH / OPERATOR MEDALLION
    // =========================================
    const halaGroup = new THREE.Group();
    halaGroup.position.set(2.2, 1.42, -0.15);
    worldGroup.add(halaGroup);

    const halaRingMat = new THREE.MeshStandardMaterial({ color: 0xff5c00, roughness: 0.25 });
    const halaCoin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.72, 0.72, 0.14, 40),
      halaRingMat
    );
    halaCoin.rotation.x = Math.PI / 2;
    halaCoin.castShadow = true;
    halaGroup.add(halaCoin);

    const halaFaceMat = new THREE.MeshBasicMaterial({ map: getAvatarTex(HALA_AVATARS.smile) });
    const halaFace = new THREE.Mesh(new THREE.CircleGeometry(0.65, 40), halaFaceMat);
    halaFace.position.z = 0.076;
    halaGroup.add(halaFace);

    // =========================================
    // 4. 3D CLICKABLE MINIATURE KEYBOARD
    // =========================================
    const kbGroup = new THREE.Group();
    kbGroup.position.set(0, -1.05, 0.95);
    kbGroup.rotation.x = 0.52;
    worldGroup.add(kbGroup);

    const chassisMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5.55, 0.36, 3.05),
      new THREE.MeshStandardMaterial({ color: 0xfffbf2, roughness: 0.42 })
    );
    chassisMesh.position.set(0, -0.18, 0.14);
    chassisMesh.receiveShadow = true;
    chassisMesh.castShadow = true;
    kbGroup.add(chassisMesh);

    // Colorful bottom bumper rim
    const bumperMesh = new THREE.Mesh(
      new THREE.BoxGeometry(5.72, 0.18, 3.22),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    bumperMesh.position.set(0, -0.34, 0.14);
    kbGroup.add(bumperMesh);

    const keyMeshes = [];
    const keyMeshMap = new Map();

    for (const spec of KEY_LAYOUT) {
      const capGeo = new THREE.BoxGeometry(spec.w, spec.h, spec.d);
      const sideColor = new THREE.Color(spec.bg).multiplyScalar(0.84);
      const sideMat = new THREE.MeshStandardMaterial({ color: sideColor, roughness: 0.35 });
      const topTex = drawKeyCapTexture(spec, spec.sub, false, false, 0);
      const topMat = new THREE.MeshStandardMaterial({ map: topTex, roughness: 0.28 });

      const mesh = new THREE.Mesh(capGeo, [
        sideMat,
        sideMat,
        topMat,
        sideMat,
        sideMat,
        sideMat,
      ]);
      const baseY = spec.h * 0.5 + 0.02;
      mesh.position.set(spec.x, baseY, spec.z);
      mesh.castShadow = true;
      mesh.userData = {
        keyId: spec.id,
        spec,
        baseY,
        targetY: baseY,
        topMat,
        sideMat,
      };
      kbGroup.add(mesh);
      keyMeshes.push(mesh);
      keyMeshMap.set(spec.id, mesh);
    }

    // 3D Particle Pool (stars, hearts, confetti)
    const particles = [];
    const spawnParticles = (kind) => {
      const palette =
        kind === "hearts"
          ? [0xf43f5e, 0xfb7185, 0xfecdd3]
          : kind === "frost"
          ? [0x60a5fa, 0x93c5fd, 0xffffff]
          : kind === "rage"
          ? [0xef4444, 0xf97316, 0xfacc15]
          : [0x2563eb, 0xff5c00, 0xfacc15, 0x10b981];

      for (let i = 0; i < 18; i++) {
        const geo =
          kind === "hearts" || kind === "sparkles"
            ? new THREE.OctahedronGeometry(0.11, 0)
            : new THREE.BoxGeometry(0.14, 0.14, 0.14);
        const mat = new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          emissive: palette[i % palette.length],
          emissiveIntensity: 0.25,
        });
        const p = new THREE.Mesh(geo, mat);
        p.position.set((Math.random() - 0.5) * 1.4, 1.2 + Math.random() * 0.6, 0.3);
        p.userData = {
          vx: (Math.random() - 0.5) * 3.8,
          vy: 2.2 + Math.random() * 3.4,
          vz: (Math.random() - 0.5) * 2.2,
          life: 1.0,
        };
        worldGroup.add(p);
        particles.push(p);
      }
    };
    sceneHooksRef.current.triggerParticleBurst = spawnParticles;

    sceneHooksRef.current.updateTextures = () => {
      const s = stateRef.current;
      // Update avatar expressions
      const moeUrl = MOE_AVATARS[s.moeExpr] || MOE_AVATARS.happy;
      moeFaceMat.map = getAvatarTex(moeUrl);
      moeFaceMat.needsUpdate = true;

      const halaUrl = s.isHaloush
        ? HALA_AVATARS[s.halaExpr] || HALA_AVATARS.smile
        : s.guestAvatar || "/assets/avatars/guest-f-blonde.png";
      halaFaceMat.map = getAvatarTex(halaUrl);
      halaFaceMat.needsUpdate = true;

      // Update keycap combo preview faces
      for (const mesh of keyMeshes) {
        const { spec, topMat, baseY } = mesh.userData;
        let subOverride = spec.sub;
        let highlight = false;
        const armed = s.armedModifier === spec.id;

        if (s.armedModifier && KEY_COMBO_PREVIEW[s.armedModifier]?.[spec.id]) {
          const info = KEY_COMBO_PREVIEW[s.armedModifier][spec.id];
          highlight = true;
          subOverride = (s.unlockedCombos || []).includes(info.id) ? info.label : "??? Secret";
        }
        if (armed) {
          mesh.userData.targetY = baseY + 0.08;
        } else if (mesh.userData.targetY > baseY) {
          mesh.userData.targetY = baseY;
        }

        const holdPct = spec.id === "black" ? s.blackHoldProgress : 0;
        const newTex = drawKeyCapTexture(spec, subOverride, armed, highlight, holdPct);
        topMat.map?.dispose();
        topMat.map = newTex;
        topMat.needsUpdate = true;
      }
    };
    sceneHooksRef.current.updateTextures();

    // =========================================
    // 5. RAYCASTED 3D KEYBOARD INTERACTION
    // =========================================
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let activeBlackDown = false;
    let dragOrbit = { active: false, startX: 0, startY: 0, targetYaw: 0, targetPitch: 0 };

    const pickKeyAtEvent = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(keyMeshes, false);
      return hits.length > 0 ? hits[0].object : null;
    };

    const onPointerMove = (e) => {
      if (dragOrbit.active) {
        dragOrbit.targetYaw = Math.max(-0.26, Math.min(0.26, (e.clientX - dragOrbit.startX) * 0.0025));
        dragOrbit.targetPitch = Math.max(-0.15, Math.min(0.15, (e.clientY - dragOrbit.startY) * 0.002));
        return;
      }
      const hit = pickKeyAtEvent(e);
      setHoveredKey(hit ? hit.userData.keyId : null);
      renderer.domElement.style.cursor = hit ? "pointer" : "grab";
    };

    const onPointerDown = (e) => {
      const hit = pickKeyAtEvent(e);
      if (!hit) {
        dragOrbit.active = true;
        dragOrbit.startX = e.clientX;
        dragOrbit.startY = e.clientY;
        renderer.domElement.style.cursor = "grabbing";
        return;
      }
      const { keyId, baseY } = hit.userData;
      hit.position.y = baseY - 0.13;
      hit.userData.targetY = baseY;

      if (keyId === "black") {
        activeBlackDown = true;
        cbRef.current.onBlackDown();
      } else if (keyId === "shift" || keyId === "alt") {
        cbRef.current.onToggleModifier(keyId);
      } else if (keyId === "reset") {
        cbRef.current.onReset();
      } else {
        cbRef.current.onTriggerKey(keyId);
      }
    };

    const onPointerUp = () => {
      if (activeBlackDown) {
        activeBlackDown = false;
        cbRef.current.onBlackUp(false);
      }
      if (dragOrbit.active) {
        dragOrbit.active = false;
        dragOrbit.targetYaw = 0;
        dragOrbit.targetPitch = 0;
        renderer.domElement.style.cursor = "grab";
      }
    };

    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("resize", updateSize);

    // =========================================
    // 6. ANIMATION LOOP
    // =========================================
    let rafId = 0;
    let displayMood = stateRef.current.mood;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const s = stateRef.current;

      // Smooth orbit tilt
      worldGroup.rotation.y += (dragOrbit.targetYaw - worldGroup.rotation.y) * 0.12;
      worldGroup.rotation.x += (dragOrbit.targetPitch - worldGroup.rotation.x) * 0.12;

      // Thermometer smooth fill & color shift
      displayMood += (s.mood - displayMood) * 0.14;
      const fillRatio = Math.max(0.05, Math.min(1.0, displayMood / 100));
      liquidCol.scale.y = fillRatio * 1.78;

      const targetColor = new THREE.Color(moodColorHex(displayMood));
      liquidMat.color.lerp(targetColor, 0.12);
      liquidMat.emissive.lerp(targetColor, 0.12);
      moeRingMat.color.lerp(targetColor, 0.12);

      // Bubbles inside liquid
      thermoBubbles.forEach((b, idx) => {
        b.position.y += dt * (0.45 + idx * 0.12);
        const topY = -0.64 + fillRatio * 1.72;
        if (b.position.y > topY) {
          b.position.y = -0.7;
        }
        b.visible = topY > -0.5;
      });

      // Moe animations
      moeGroup.position.x = 0;
      moeGroup.position.y = 1.5 + Math.sin(t * 2.2) * 0.05;
      moeGroup.rotation.z = 0;
      if (s.caffeineActive) {
        moeGroup.position.x = Math.sin(t * 58) * 0.09;
        moeGroup.position.y = 1.5 + Math.cos(t * 50) * 0.06;
      } else if (s.moeExpr === "rage") {
        moeGroup.position.x = Math.sin(t * 42) * 0.08;
        moeGroup.rotation.z = Math.cos(t * 36) * 0.06;
      } else if (s.moeExpr === "laugh") {
        moeGroup.position.y = 1.5 + Math.abs(Math.sin(t * 6.5)) * 0.14;
        moeGroup.rotation.z = Math.sin(t * 5) * 0.05;
      } else if (s.moeExpr === "overthink") {
        moeGroup.rotation.z = Math.sin(t * 1.6) * 0.08;
      }

      // Sunglasses & Ice cubes
      shadesGroup.visible = Boolean(s.iceAge);
      iceCubes.forEach((c, idx) => {
        c.visible = Boolean(s.iceAge);
        if (c.visible) {
          const ang = t * 1.4 + idx * (Math.PI / 2);
          c.position.set(Math.cos(ang) * 1.25, Math.sin(ang * 1.3) * 0.55, 0.25);
          c.rotation.x += dt * 1.5;
          c.rotation.y += dt * 1.2;
        }
      });

      // Steam puffs in rage
      steamPuffs.forEach((p, idx) => {
        p.visible = s.moeExpr === "rage";
        if (p.visible) {
          const dir = idx % 2 === 0 ? -1 : 1;
          const phase = ((t * 1.8 + idx * 0.5) % 1);
          p.position.set(dir * (1.05 + phase * 0.55), 0.1 + phase * 0.6, 0.1);
          const sc = 0.6 + phase * 0.8;
          p.scale.setScalar(sc);
        }
      });

      // Haloush / Operator bounce when speaking
      const speakingScale = s.activeSpeaker === "operator" ? 1.09 : 1.0;
      halaGroup.scale.lerp(new THREE.Vector3(speakingScale, speakingScale, speakingScale), 0.18);
      halaGroup.position.y = 1.42 + Math.sin(t * 2.5 + 1.2) * 0.05;

      // Keycaps spring physics
      for (const mesh of keyMeshes) {
        mesh.position.y += (mesh.userData.targetY - mesh.position.y) * 0.24;
      }

      // Particles update
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.userData.life -= dt * 0.9;
        p.userData.vy -= dt * 6.0;
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.rotation.x += dt * 4;
        p.rotation.y += dt * 5;
        p.scale.setScalar(Math.max(0.01, p.userData.life));
        if (p.userData.life <= 0) {
          worldGroup.remove(p);
          p.geometry.dispose();
          p.material.dispose();
          particles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("resize", updateSize);
      renderer.dispose();
    };
  }, []);

  const moeSrc = MOE_AVATARS[moeExpr] || MOE_AVATARS.happy;
  const halaSrc = activeOperator?.isHaloush
    ? HALA_AVATARS[halaExpr] || HALA_AVATARS.smile
    : activeOperator?.guestAvatar || "/assets/avatars/guest-f-blonde.png";

  return (
    <div className="three-stage-wrapper">
      {/* Live Degree & Combo Hint Strip */}
      <div className="stage-hud-overlay">
        <span className="thermo-live-pill">
          🌡️ <strong>{Math.round(mood)}°</strong> / 100°
        </span>
        {armedModifier === "shift" ? (
          <span className="combo-armed-pill is-shift">
            ⚡ SHIFT ARMED — Tap any 3D key!
          </span>
        ) : armedModifier === "alt" ? (
          <span className="combo-armed-pill is-alt">
            ✨ ALT ARMED — Tap any 3D key!
          </span>
        ) : (
          <span className="combo-hint-pill">
            {hoveredKey ? `Click 3D ${hoveredKey.toUpperCase()} key!` : "Tap the 3D keys or drag to tilt!"}
          </span>
        )}
      </div>

      {/* Cartoon Burst Badge */}
      {burstText && (
        <div key={burstText.key} className="stage-burst-pop">
          {burstText.text}
        </div>
      )}

      {/* 3D WebGL Canvas */}
      {!webglFallback ? (
        <div ref={mountRef} className="three-canvas-mount" />
      ) : (
        <div className="webgl-fallback-stage">
          <img src={moeSrc} alt="Moe" />
          <img src={halaSrc} alt={activeOperator?.name || "Haloush"} />
        </div>
      )}

      {/* Dual Two-Way Dialogue Bubbles */}
      <div className="dialogue-duo">
        {operatorSpeech && (
          <div className={`bubble bubble--operator ${activeSpeaker === "operator" ? "is-speaking" : ""}`}>
            <img src={halaSrc} alt="" className="bubble-avatar" />
            <div>
              <div className="bubble-name">{activeOperator?.name || "Haloush"} says:</div>
              <p>{operatorSpeech}</p>
            </div>
          </div>
        )}
        <div className={`bubble bubble--moe ${activeSpeaker === "moe" ? "is-speaking" : ""}`}>
          <img src={moeSrc} alt="" className="bubble-avatar" />
          <div>
            <div className="bubble-name">Moe replies:</div>
            <p>{moeSpeech}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
