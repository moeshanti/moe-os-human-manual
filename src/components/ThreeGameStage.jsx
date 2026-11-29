import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { KEY_COMBO_PREVIEW } from "../data/combos";
import { HALA_AVATARS, MOE_AVATARS } from "../data/relationships";

const KEY_LAYOUT = [
  // Row 1: Chunky 3D Primary Keys
  { id: "blue", row: 0, x: -1.72, z: -0.82, w: 1.48, d: 0.92, h: 0.42, bg: "#2563EB", side: "#1D4ED8", fg: "#FFFFFF", emoji: "💙", title: "BLUE", sub: "Laugh" },
  { id: "white", row: 0, x: 0.0, z: -0.82, w: 1.48, d: 0.92, h: 0.42, bg: "#FFFFFF", side: "#CBD5E1", fg: "#0F172A", emoji: "🤍", title: "WHITE", sub: "Cool" },
  { id: "black", row: 0, x: 1.72, z: -0.82, w: 1.48, d: 0.92, h: 0.42, bg: "#1E222B", side: "#0B0D12", fg: "#FFFFFF", emoji: "🖤", title: "BLACK", sub: "Tap/Hold" },
  // Row 2: Modifiers + Panic
  { id: "shift", row: 1, x: -1.65, z: 0.18, w: 1.6, d: 0.72, h: 0.36, bg: "#FF5C00", side: "#C2410C", fg: "#FFFFFF", emoji: "⚡", title: "SHIFT", sub: "Combo!" },
  { id: "alt", row: 1, x: 0.12, z: 0.18, w: 1.54, d: 0.72, h: 0.36, bg: "#7C3AED", side: "#5B21B6", fg: "#FFFFFF", emoji: "✨", title: "ALT", sub: "Secret" },
  { id: "reset", row: 1, x: 1.78, z: 0.18, w: 1.3, d: 0.72, h: 0.38, bg: "#EF4444", side: "#B91C1C", fg: "#FFFFFF", emoji: "🚨", title: "FIX", sub: "Reset" },
  // Row 3: Flowers, Song, Joke & Gift Keys
  { id: "food", row: 2, x: -1.86, z: 1.08, w: 1.14, d: 0.72, h: 0.34, bg: "#FFF1F2", side: "#FDA4AF", fg: "#0F172A", emoji: "🌸", title: "FLOWERS", sub: "Accept" },
  { id: "drink", row: 2, x: -0.62, z: 1.08, w: 1.14, d: 0.72, h: 0.34, bg: "#ECFDF5", side: "#6EE7B7", fg: "#0F172A", emoji: "🎵", title: "SONG", sub: "Share" },
  { id: "love", row: 2, x: 0.62, z: 1.08, w: 1.14, d: 0.72, h: 0.34, bg: "#FEFCE8", side: "#FDE047", fg: "#0F172A", emoji: "😂", title: "JOKE", sub: "Laugh" },
  { id: "gift", row: 2, x: 1.86, z: 1.08, w: 1.14, d: 0.72, h: 0.34, bg: "#FDF2F8", side: "#F9A8D4", fg: "#0F172A", emoji: "🎁", title: "GIFT", sub: "Accept" },
];

function createRoundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function makeRoundedSlabGeo(w, d, h, radius = 0.15, bevel = 0.04) {
  const shape = createRoundedRectShape(w - bevel * 2, d - bevel * 2, Math.max(0.04, radius - bevel));
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.04, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function drawKeyCapTexture(spec, subOverride, armed, isComboHighlight, holdPct = 0) {
  const canvas = document.createElement("canvas");
  canvas.width = 288;
  canvas.height = 196;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = spec.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Specular top sheen
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "rgba(255,255,255,0.28)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.0)");
  grad.addColorStop(1, "rgba(15,23,42,0.08)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Rounded inner accent ring
  ctx.strokeStyle = isComboHighlight
    ? "#FF5C00"
    : armed
    ? "#FDE047"
    : spec.bg === "#FFFFFF"
    ? "#CBD5E1"
    : "rgba(255,255,255,0.28)";
  ctx.lineWidth = isComboHighlight || armed ? 14 : 7;
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 26);
  ctx.stroke();

  if (spec.id === "shift" || spec.id === "alt" || spec.id === "black") {
    ctx.beginPath();
    ctx.arc(canvas.width - 30, 30, 8, 0, Math.PI * 2);
    ctx.fillStyle = armed ? "#FFFFFF" : spec.id === "black" ? "#EF4444" : "rgba(255,255,255,0.45)";
    ctx.fill();
  }

  if (spec.id === "black" && holdPct > 0) {
    ctx.strokeStyle = "#EF4444";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(144, 98, 72, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * holdPct);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Bold high-contrast emoji + key title
  ctx.fillStyle = spec.fg;
  const titleFontSize = spec.title.length >= 7 ? 35 : 44;
  ctx.font = `700 ${titleFontSize}px "Fredoka", "Plus Jakarta Sans", ui-rounded, sans-serif`;
  ctx.fillText(`${spec.emoji} ${spec.title}`, 144, 72, 252);

  // Crystal-clear large subtitle so every key ("Reset", "Bloom", "Share", "Laugh", "Treat") is legible immediately
  ctx.font = '800 32px "Plus Jakarta Sans", ui-rounded, sans-serif';
  ctx.fillStyle = isComboHighlight ? "#FDE047" : spec.fg;
  if (
    spec.fg === "#0F172A" ||
    spec.bg.startsWith("#F") ||
    spec.bg === "#FFFFFF" ||
    spec.bg === "#FFF7ED" ||
    spec.bg === "#ECFDF5"
  ) {
    ctx.fillStyle = isComboHighlight ? "#EA580C" : "#334155";
  }
  ctx.fillText(holdPct > 0 ? "HOLDING..." : subOverride || spec.sub, 144, 136);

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

  ctx.font = '700 34px "Fredoka", "Plus Jakarta Sans", ui-rounded, sans-serif';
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
    ctx.beginPath();
    ctx.roundRect(0, m.y - 3, 28, 6, 3);
    ctx.fill();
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
  activeSpeaker,
  operatorSpeech,
  moeSpeech,
  burstText,
  activeFairuzSong,
  onCloseFairuzSong,
  onOpenFairuzJukebox,
  activeSticker,
  onNextSticker,
  onCloseSticker,
  onTriggerKey,
  onToggleModifier,
  onReset,
  onBlackDown,
  onBlackUp,
}) {
  const mountRef = useRef(null);
  const [hoveredKey, setHoveredKey] = useState(null);
  const [webglFallback, setWebglFallback] = useState(false);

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
    updateTextures: null,
  });

  useEffect(() => {
    if (burstText?.key && sceneHooksRef.current.triggerParticleBurst) {
      sceneHooksRef.current.triggerParticleBurst(overlayFx || "sparkles");
    }
  }, [burstText, overlayFx]);

  useEffect(() => {
    sceneHooksRef.current.updateTextures?.();
  }, [armedModifier, unlockedCombos, blackHoldProgress, moeExpr, halaExpr, activeOperator, hoveredKey]);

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
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const updateSize = () => {
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 420;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      // Elevated 3/4 isometric showcase camera so 3D keycap depth + all subtitles are immediately visible!
      const isNarrow = camera.aspect < 0.95;
      const distZ = isNarrow ? 10.2 : camera.aspect < 1.3 ? 8.1 : 7.25;
      const camX = isNarrow ? -0.65 : -1.15;
      const camY = isNarrow ? 4.35 : 3.95;
      camera.position.set(camX, camY, distZ);
      camera.lookAt(0, 0.02, 0.3);
      camera.updateProjectionMatrix();
    };
    updateSize();

    // Rich 3D Studio Lighting (cool sky fill + warm spotlight + cobalt/orange rim lights)
    const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(4.5, 9.0, 6.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const cobaltRim = new THREE.PointLight(0x3b82f6, 1.4, 22);
    cobaltRim.position.set(-4.5, 3.2, 3.5);
    scene.add(cobaltRim);

    const orangeRim = new THREE.PointLight(0xff5c00, 1.1, 20);
    orangeRim.position.set(4.5, 2.8, 3.5);
    scene.add(orangeRim);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Sleek 3D Circular Glowing Stage Plinth
    const stageDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(3.85, 4.15, 0.22, 64),
      new THREE.MeshStandardMaterial({ color: 0x1a2138, roughness: 0.35, metalness: 0.3 })
    );
    stageDisk.position.set(0, -1.85, 0.35);
    stageDisk.receiveShadow = true;
    worldGroup.add(stageDisk);

    const stageHalo = new THREE.Mesh(
      new THREE.TorusGeometry(3.92, 0.045, 16, 80),
      new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
    );
    stageHalo.rotation.x = Math.PI / 2;
    stageHalo.position.set(0, -1.73, 0.35);
    worldGroup.add(stageHalo);

    const texLoader = new THREE.TextureLoader();
    const avatarTexCache = new Map();
    const getAvatarTex = (url) => {
      if (avatarTexCache.has(url)) return avatarTexCache.get(url);
      const t = texLoader.load(url);
      t.colorSpace = THREE.SRGBColorSpace;
      avatarTexCache.set(url, t);
      return t;
    };
    Object.values(MOE_AVATARS).forEach(getAvatarTex);
    Object.values(HALA_AVATARS).forEach(getAvatarTex);

    // =========================================
    // 1. 3D GLASS BULB THERMOMETER (0° to 100°)
    // =========================================
    const thermoGroup = new THREE.Group();
    thermoGroup.position.set(-2.38, 1.4, -0.25);
    thermoGroup.rotation.y = 0.22; // Angled slightly toward 3/4 camera
    worldGroup.add(thermoGroup);

    const backPlate = new THREE.Mesh(
      makeRoundedSlabGeo(0.98, 2.55, 0.14, 0.24, 0.03),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22 })
    );
    backPlate.rotation.x = Math.PI / 2;
    backPlate.position.set(0.18, 0.14, -0.15);
    backPlate.castShadow = true;
    thermoGroup.add(backPlate);

    const scalePlane = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 1.85),
      new THREE.MeshBasicMaterial({ map: drawThermometerScaleTexture(), transparent: true })
    );
    scalePlane.position.set(0.44, 0.25, -0.05);
    thermoGroup.add(scalePlane);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.36,
      roughness: 0.08,
      metalness: 0.08,
    });
    const glassTube = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 1.9, 24), glassMat);
    glassTube.position.set(-0.08, 0.24, 0.02);
    thermoGroup.add(glassTube);

    const glassBulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), glassMat);
    glassBulb.position.set(-0.08, -0.76, 0.02);
    thermoGroup.add(glassBulb);

    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.21, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25, metalness: 0.75 })
    );
    topCap.position.set(-0.08, 1.22, 0.02);
    thermoGroup.add(topCap);

    const liquidMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.5,
      roughness: 0.18,
    });
    const liquidBulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), liquidMat);
    liquidBulb.position.set(-0.08, -0.76, 0.02);
    thermoGroup.add(liquidBulb);

    const liquidColGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 20);
    liquidColGeo.translate(0, 0.5, 0);
    const liquidCol = new THREE.Mesh(liquidColGeo, liquidMat);
    liquidCol.position.set(-0.08, -0.64, 0.02);
    thermoGroup.add(liquidCol);

    const thermoBubbles = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })
      );
      b.position.set(-0.08 + (Math.random() - 0.5) * 0.1, -0.6 + i * 0.35, 0.08);
      thermoGroup.add(b);
      thermoBubbles.push(b);
    }

    // =========================================
    // 2. 3D MOE CHARACTER MEDALLION & PROPS
    // =========================================
    const moeGroup = new THREE.Group();
    moeGroup.position.set(0, 1.76, -0.22);
    worldGroup.add(moeGroup);

    const moePad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.88, 0.11, 40),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 })
    );
    moePad.position.y = -1.06;
    moePad.castShadow = true;
    moeGroup.add(moePad);

    const moeRingMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.18, metalness: 0.3 });
    const moeCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 48), moeRingMat);
    moeCoin.rotation.x = Math.PI / 2;
    moeCoin.castShadow = true;
    moeGroup.add(moeCoin);

    const moeFaceMat = new THREE.MeshBasicMaterial({ map: getAvatarTex(MOE_AVATARS.happy) });
    const moeFace = new THREE.Mesh(new THREE.CircleGeometry(0.87, 48), moeFaceMat);
    moeFace.position.z = 0.105;
    moeGroup.add(moeFace);

    const shadesGroup = new THREE.Group();
    const shadeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1, metalness: 0.85 });
    const leftLens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.06), shadeMat);
    leftLens.position.set(-0.22, 0.05, 0.15);
    const rightLens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.2, 0.06), shadeMat);
    rightLens.position.set(0.22, 0.05, 0.15);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.05), shadeMat);
    bridge.position.set(0, 0.08, 0.15);
    shadesGroup.add(leftLens, rightLens, bridge);
    shadesGroup.visible = false;
    moeGroup.add(shadesGroup);

    const iceCubes = [];
    const iceMat = new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.65, roughness: 0.1 });
    for (let i = 0; i < 4; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), iceMat);
      cube.visible = false;
      moeGroup.add(cube);
      iceCubes.push(cube);
    }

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
    halaGroup.position.set(2.22, 1.44, -0.18);
    halaGroup.rotation.y = -0.18;
    worldGroup.add(halaGroup);

    const halaRingMat = new THREE.MeshStandardMaterial({ color: 0xff5c00, roughness: 0.2, metalness: 0.25 });
    const halaCoin = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.18, 40), halaRingMat);
    halaCoin.rotation.x = Math.PI / 2;
    halaCoin.castShadow = true;
    halaGroup.add(halaCoin);

    const halaFaceMat = new THREE.MeshBasicMaterial({ map: getAvatarTex(HALA_AVATARS.smile) });
    const halaFace = new THREE.Mesh(new THREE.CircleGeometry(0.65, 40), halaFaceMat);
    halaFace.position.z = 0.095;
    halaGroup.add(halaFace);

    // =========================================
    // 4. TILTED CHUNKY 3D MECHANICAL KEYBOARD
    // =========================================
    const kbGroup = new THREE.Group();
    kbGroup.position.set(0, -0.82, 1.05);
    // Steeper tilt toward camera + 3/4 view so every key sidewall AND subtitle is razor-sharp!
    kbGroup.rotation.x = 0.68;
    worldGroup.add(kbGroup);

    // Pearl-titanium rounded top deck
    const chassisMesh = new THREE.Mesh(
      makeRoundedSlabGeo(5.68, 3.2, 0.36, 0.28, 0.05),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.1 })
    );
    chassisMesh.position.set(0, -0.2, 0.13);
    chassisMesh.receiveShadow = true;
    chassisMesh.castShadow = true;
    kbGroup.add(chassisMesh);

    // RGB Mood Underglow Strip
    const underglowMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.0,
      roughness: 0.2,
    });
    const underglowMesh = new THREE.Mesh(
      makeRoundedSlabGeo(5.78, 3.3, 0.11, 0.3, 0.02),
      underglowMat
    );
    underglowMesh.position.set(0, -0.38, 0.13);
    kbGroup.add(underglowMesh);

    const bumperMesh = new THREE.Mesh(
      makeRoundedSlabGeo(5.74, 3.26, 0.16, 0.28, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.4, metalness: 0.3 })
    );
    bumperMesh.position.set(0, -0.49, 0.13);
    kbGroup.add(bumperMesh);

    const keyMeshes = [];
    let currentHoverKey = null;

    for (const spec of KEY_LAYOUT) {
      // Recessed cavity socket
      const socketMesh = new THREE.Mesh(
        makeRoundedSlabGeo(spec.w + 0.08, spec.d + 0.08, 0.06, 0.14, 0.01),
        new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.6 })
      );
      socketMesh.position.set(spec.x, -0.02, spec.z);
      kbGroup.add(socketMesh);

      // Tall two-tone chunky beveled 3D keycap!
      const capGeo = makeRoundedSlabGeo(spec.w, spec.d, spec.h, 0.17, 0.042);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: spec.side,
        roughness: 0.28,
        metalness: 0.08,
      });

      const keyHolder = new THREE.Mesh(capGeo, bodyMat);
      const baseY = spec.h * 0.5 + 0.02;
      keyHolder.position.set(spec.x, baseY, spec.z);
      keyHolder.castShadow = true;

      const topTex = drawKeyCapTexture(spec, spec.sub, false, false, 0);
      const topMat = new THREE.MeshBasicMaterial({ map: topTex });
      const legendPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(spec.w - 0.1, spec.d - 0.1),
        topMat
      );
      legendPlane.rotation.x = -Math.PI / 2;
      legendPlane.position.y = spec.h * 0.5 + 0.005;
      keyHolder.add(legendPlane);

      keyHolder.userData = {
        keyId: spec.id,
        spec,
        baseY,
        targetY: baseY,
        topMat,
      };
      kbGroup.add(keyHolder);
      keyMeshes.push(keyHolder);
    }

    // 3D Particle Pool
    const particles = [];
    const spawnParticles = (kind) => {
      const palette =
        kind === "flowers"
          ? [0xf472b6, 0xfb7185, 0xfde047, 0xfbcfe8, 0x34d399]
          : kind === "music"
          ? [0x10b981, 0x38bdf8, 0xfacc15, 0xf472b6]
          : kind === "hearts"
          ? [0xf43f5e, 0xfb7185, 0xfecdd3]
          : kind === "frost"
          ? [0x60a5fa, 0x93c5fd, 0xffffff]
          : kind === "rage"
          ? [0xef4444, 0xf97316, 0xfacc15]
          : [0x3b82f6, 0xff5c00, 0xfacc15, 0x10b981];

      for (let i = 0; i < 20; i++) {
        const geo =
          kind === "music" || kind === "sparkles"
            ? new THREE.OctahedronGeometry(0.12, 0)
            : new THREE.BoxGeometry(0.14, 0.14, 0.14);
        const mat = new THREE.MeshStandardMaterial({
          color: palette[i % palette.length],
          emissive: palette[i % palette.length],
          emissiveIntensity: 0.35,
        });
        const p = new THREE.Mesh(geo, mat);
        p.position.set((Math.random() - 0.5) * 1.6, 1.3 + Math.random() * 0.6, 0.3);
        p.userData = {
          vx: (Math.random() - 0.5) * 3.8,
          vy: 2.3 + Math.random() * 3.5,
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
      const moeUrl = MOE_AVATARS[s.moeExpr] || MOE_AVATARS.happy;
      moeFaceMat.map = getAvatarTex(moeUrl);
      moeFaceMat.needsUpdate = true;

      const halaUrl = s.isHaloush
        ? HALA_AVATARS[s.halaExpr] || HALA_AVATARS.smile
        : s.guestAvatar || "/assets/avatars/guest-f-blonde.png";
      halaFaceMat.map = getAvatarTex(halaUrl);
      halaFaceMat.needsUpdate = true;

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
        const hoverBoost = currentHoverKey === spec.id ? 0.045 : 0;
        mesh.userData.targetY = baseY + (armed ? 0.08 : 0) + hoverBoost;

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
        dragOrbit.targetYaw = Math.max(-0.3, Math.min(0.3, (e.clientX - dragOrbit.startX) * 0.0025));
        dragOrbit.targetPitch = Math.max(-0.18, Math.min(0.18, (e.clientY - dragOrbit.startY) * 0.002));
        return;
      }
      const hit = pickKeyAtEvent(e);
      const nextHover = hit ? hit.userData.keyId : null;
      if (nextHover !== currentHoverKey) {
        currentHoverKey = nextHover;
        setHoveredKey(nextHover);
      }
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
      hit.position.y = baseY - 0.17;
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

      worldGroup.rotation.y += (dragOrbit.targetYaw - worldGroup.rotation.y) * 0.12;
      worldGroup.rotation.x += (dragOrbit.targetPitch - worldGroup.rotation.x) * 0.12;

      displayMood += (s.mood - displayMood) * 0.14;
      const fillRatio = Math.max(0.05, Math.min(1.0, displayMood / 100));
      liquidCol.scale.y = fillRatio * 1.78;

      const targetColor = new THREE.Color(moodColorHex(displayMood));
      liquidMat.color.lerp(targetColor, 0.12);
      liquidMat.emissive.lerp(targetColor, 0.12);
      moeRingMat.color.lerp(targetColor, 0.12);

      const underglowHex =
        s.armedModifier === "shift"
          ? 0xff5c00
          : s.armedModifier === "alt"
          ? 0x7c3aed
          : moodColorHex(displayMood);
      const underTarget = new THREE.Color(underglowHex);
      underglowMat.color.lerp(underTarget, 0.14);
      underglowMat.emissive.lerp(underTarget, 0.14);
      stageHalo.material.color.lerp(underTarget, 0.1);

      thermoBubbles.forEach((b, idx) => {
        b.position.y += dt * (0.45 + idx * 0.12);
        const topY = -0.64 + fillRatio * 1.72;
        if (b.position.y > topY) b.position.y = -0.7;
        b.visible = topY > -0.5;
      });

      moeGroup.position.x = 0;
      moeGroup.position.y = 1.76 + Math.sin(t * 2.2) * 0.05;
      moeGroup.rotation.z = 0;
      if (s.caffeineActive) {
        moeGroup.position.x = Math.sin(t * 58) * 0.09;
        moeGroup.position.y = 1.76 + Math.cos(t * 50) * 0.06;
      } else if (s.moeExpr === "rage") {
        moeGroup.position.x = Math.sin(t * 42) * 0.08;
        moeGroup.rotation.z = Math.cos(t * 36) * 0.06;
      } else if (s.moeExpr === "laugh") {
        moeGroup.position.y = 1.76 + Math.abs(Math.sin(t * 6.5)) * 0.14;
        moeGroup.rotation.z = Math.sin(t * 5) * 0.05;
      } else if (s.moeExpr === "overthink") {
        moeGroup.rotation.z = Math.sin(t * 1.6) * 0.08;
      }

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

      steamPuffs.forEach((p, idx) => {
        p.visible = s.moeExpr === "rage";
        if (p.visible) {
          const dir = idx % 2 === 0 ? -1 : 1;
          const phase = (t * 1.8 + idx * 0.5) % 1;
          p.position.set(dir * (1.05 + phase * 0.55), 0.1 + phase * 0.6, 0.1);
          p.scale.setScalar(0.6 + phase * 0.8);
        }
      });

      const speakingScale = s.activeSpeaker === "operator" ? 1.09 : 1.0;
      halaGroup.scale.lerp(new THREE.Vector3(speakingScale, speakingScale, speakingScale), 0.18);
      halaGroup.position.y = 1.44 + Math.sin(t * 2.5 + 1.2) * 0.05;

      for (const mesh of keyMeshes) {
        mesh.position.y += (mesh.userData.targetY - mesh.position.y) * 0.24;
      }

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
            {hoveredKey ? `Click 3D ${hoveredKey.toUpperCase()} key` : "Tap any 3D key or drag to orbit"}
          </span>
        )}
      </div>

      {burstText && (
        <div key={burstText.key} className="stage-burst-pop">
          {burstText.text}
        </div>
      )}

      {overlayFx === "flowers" && burstText && (
        <div key={`fl-${burstText.key}`} className="flower-shower-layer" aria-hidden="true">
          {["🌸", "🌺", "🌼", "🌷", "💐", "🌸", "🌺", "🌼"].map((fl, i) => (
            <span key={i} className={`shower-blossom b${i + 1}`}>
              {fl}
            </span>
          ))}
        </div>
      )}

      {!webglFallback ? (
        <div ref={mountRef} className="three-canvas-mount" />
      ) : (
        <div className="webgl-fallback-stage">
          <img src={moeSrc} alt="Moe" />
          <img src={halaSrc} alt={activeOperator?.name || "Haloush"} />
        </div>
      )}

      {activeFairuzSong && (
        <div className="fairuz-stage-popup" role="region" aria-label="Fairuz Now Playing">
          <div className="fairuz-flowers-ring" aria-hidden="true">
            <span className="flower-float f1">🌸</span>
            <span className="flower-float f2">🌺</span>
            <span className="flower-float f3">🌼</span>
            <span className="flower-float f4">🌷</span>
            <span className="flower-float f5">🌸</span>
            <span className="flower-float f6">🌺</span>
          </div>
          <img
            src={activeFairuzSong.portraitUrl || activeFairuzSong.artworkUrl}
            alt={`Fairuz — ${activeFairuzSong.title}`}
            className="fairuz-popup-art"
            width={64}
            height={64}
          />
          <div className="fairuz-popup-body">
            <div className="fairuz-popup-badge">
              <span>🌸 Now Playing • Fairuz</span>
              <VoiceBars />
            </div>
            <strong className="fairuz-popup-title">
              {activeFairuzSong.title} • {activeFairuzSong.arabic}
            </strong>
            <div className="fairuz-popup-actions">
              <button
                type="button"
                className="fairuz-mini-btn"
                onClick={() => onOpenFairuzJukebox?.()}
              >
                🎶 Pick Song (5)
              </button>
              <button
                type="button"
                className="fairuz-close-btn"
                onClick={() => onCloseFairuzSong?.()}
                aria-label="Stop Fairuz song"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}

      {activeSticker && (
        <div className="wa-sticker-popup" role="region" aria-label="Funny Baby WhatsApp Sticker">
          <img
            src={activeSticker.image}
            alt="Funny baby WhatsApp sticker"
            className="wa-sticker-avatar"
            width={74}
            height={74}
          />
          <div className="wa-sticker-body">
            <div className="wa-sticker-meta">
              <span>WhatsApp • Baby Sticker 👶🤣</span>
              <span className="wa-ticks" aria-hidden="true">✓✓</span>
            </div>
            <strong className="wa-sticker-text">{activeSticker.caption}</strong>
            <div className="fairuz-popup-actions">
              <button
                type="button"
                className="wa-next-btn"
                onClick={() => onNextSticker?.()}
              >
                Another 👶
              </button>
            </div>
          </div>
          <button
            type="button"
            className="fairuz-close-btn"
            onClick={() => onCloseSticker?.()}
            aria-label="Close WhatsApp sticker"
          >
            ✕
          </button>
        </div>
      )}

      <div className="dialogue-duo">
        {operatorSpeech && (
          <div className={`bubble bubble--operator ${activeSpeaker === "operator" ? "is-speaking" : ""}`}>
            <img src={halaSrc} alt="" className="bubble-avatar" />
            <div className="bubble-content">
              <div className="bubble-top">
                <span className="bubble-name">{activeOperator?.name || "Haloush"} says:</span>
                {activeSpeaker === "operator" && <VoiceBars />}
              </div>
              <p>{operatorSpeech}</p>
            </div>
          </div>
        )}
        <div className={`bubble bubble--moe ${activeSpeaker === "moe" ? "is-speaking" : ""}`}>
          <img src={moeSrc} alt="" className="bubble-avatar" />
          <div className="bubble-content">
            <div className="bubble-top">
              <span className="bubble-name">Moe replies:</span>
              {activeSpeaker === "moe" && <VoiceBars />}
            </div>
            <p>{moeSpeech}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function VoiceBars() {
  return (
    <span className="voice-bars" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}
