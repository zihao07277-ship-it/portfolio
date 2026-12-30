// EXPORTS: FolderScene
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { assetUrl } from '@/lib/asset';

/**
 * AiMoYu 设计作品集档案袋 —— three.js 实体模型
 * 几何/材质保持原始查看器的比例（BoxGeometry(1, 1.3333, 0.045)、六面材质、fov 32）。
 *
 * 交互：
 *  - 静止：正面悬浮，极轻呼吸
 *  - 悬停：短暂放大
 *  - 按住拖动：自由转动查看（松手后缓慢回正）
 *  - 点击正面白色大标签：翻到背面
 *  - 背面点击：晃动 → 封口棉线从下方白扣逆时针解绳 → 折页向后翻开 → 纸页升起（设计师档案）
 *  - 再点一次：反向收回
 */

const W = 1.0;
const H = 1.3333;
const DEPTH = 0.045;

// 背面贴图上的扣子与折痕（贴图处理脚本测得，v 自下而上）
const BTN_TOP = { u: 0.5036, v: 0.9205 };
const BTN_BOTTOM = { u: 0.5008, v: 0.7433 };
const BTN_R = 0.0638;
const FLAP_V = 0.876; // 折页下缘（折痕）
const FLAP_H = (1 - FLAP_V) * H;

// 正面白色大标签的命中区（贴图归一化）
const LABEL = { u0: 0.085, u1: 0.925, v0: 0.572, v1: 0.874 };

const BASE_ROT_X = 0.05;
const BASE_ROT_Y = -0.1;

const SHEET_W = 0.94 * W;
const SHEET_AR = 1.532;
const SHEET_H = SHEET_W / SHEET_AR;
const SHEET_CLOSED_Y = H / 2 - 0.012 - SHEET_H / 2;
const SHEET_OPEN_Y = H / 2 + 0.245 - SHEET_H / 2;

// 开袋时镜头后拉，给升起的纸页留空间
const CAM_PULL = 0.24;
const CAM_LIFT = 0.15;

const FLAP_OPEN_ANGLE = 1.42;

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);

type Ease = (x: number) => number;

interface FolderState {
  rotY: number;
  scale: number;
  wobble: number;
  untie: number;
  flap: number;
  sheet: number;
  tail: number;
  cam: number;
}

type StKey = keyof FolderState;

interface TweenItem {
  key: StKey;
  from: number;
  to: number;
  dur: number;
  t: number;
  ease: Ease;
  onDone?: () => void;
}

export default function FolderScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const st: FolderState = {
      rotY: BASE_ROT_Y,
      scale: 1,
      wobble: 0,
      untie: 0,
      flap: 0,
      sheet: 0,
      tail: 0,
      cam: 0,
    };

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    // WebGL 不可用（部分低端机/内置浏览器）时退化成静态正面图，避免整屏黑掉
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      const img = document.createElement('img');
      img.src = assetUrl('/assets/folder-front.webp');
      img.alt = 'AiMoYu 设计作品集档案袋';
      img.decoding = 'async';
      img.style.cssText = 'width:100%;height:100%;object-fit:contain;';
      host.appendChild(img);
      return () => {
        if (img.parentNode === host) host.removeChild(img);
      };
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.style.touchAction = 'pan-y';
    host.appendChild(renderer.domElement);

    // —— 灯光 ——
    scene.add(new THREE.HemisphereLight(0xfff6ea, 0xd8d2c8, 0.55));
    const key = new THREE.DirectionalLight(0xffffff, 1.15);
    key.position.set(2.1, 3.1, 3.2);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xeef2ff, 0.42);
    fill.position.set(-3, 1.2, 1.8);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffe9d2, 0.28);
    rim.position.set(0.4, -1.6, -2.6);
    scene.add(rim);

    // —— 贴图 ——
    const loader = new THREE.TextureLoader();
    const disposables: Array<{ dispose: () => void }> = [];
    const load = (file: string, repeat?: [number, number]) => {
      const t = loader.load(assetUrl(`/assets/${file}`));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      if (repeat) {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(repeat[0], repeat[1]);
      }
      disposables.push(t);
      return t;
    };

    const frontTex = load('folder-front.webp');
    const backTex = load('folder-back.webp');
    const flapTex = load('folder-flap.webp');
    const sheetTex = load('sheet-profile.webp');
    const kraftV = load('folder-kraft.webp', [0.16, 1.6]);
    const kraftH = load('folder-kraft.webp', [1.6, 0.16]);
    const kraftFlat = load('folder-kraft.webp');

    const faceMat = (map: THREE.Texture, cut = false) =>
      new THREE.MeshStandardMaterial({
        map,
        roughness: 0.82,
        metalness: 0,
        alphaTest: cut ? 0.5 : 0,
        side: THREE.FrontSide,
      });
    const edgeMat = (map: THREE.Texture) =>
      new THREE.MeshStandardMaterial({
        map,
        roughness: 0.88,
        metalness: 0,
        emissive: new THREE.Color(0xffffff),
        emissiveMap: map,
        emissiveIntensity: 0.38,
      });

    const materials = [
      edgeMat(kraftV),
      edgeMat(kraftV),
      edgeMat(kraftH),
      edgeMat(kraftH),
      faceMat(frontTex, true), // +Z 正面（带镂空圆角）
      faceMat(backTex, true), // -Z 背面
    ];
    materials.forEach((m) => disposables.push(m));

    const geometry = new THREE.BoxGeometry(W, H, DEPTH);
    disposables.push(geometry);

    const group = new THREE.Group();
    group.rotation.set(BASE_ROT_X, BASE_ROT_Y, 0);
    scene.add(group);

    const bag = new THREE.Mesh(geometry, materials);
    bag.receiveShadow = false;
    group.add(bag);

    // —— 折页（可向后翻开）——
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, H / 2, -DEPTH / 2);
    group.add(flapPivot);

    const flapGeo = new THREE.BoxGeometry(W, FLAP_H, 0.007);
    disposables.push(flapGeo);
    const flapInnerMat = new THREE.MeshStandardMaterial({
      map: kraftFlat,
      roughness: 0.86,
      metalness: 0,
    });
    const flapOuterMat = new THREE.MeshStandardMaterial({
      map: flapTex,
      roughness: 0.82,
      metalness: 0,
      alphaTest: 0.4,
    });
    disposables.push(flapInnerMat, flapOuterMat);
    const flap = new THREE.Mesh(flapGeo, [
      edgeMat(kraftV),
      edgeMat(kraftV),
      edgeMat(kraftH),
      edgeMat(kraftH),
      flapInnerMat, // +Z 朝袋身
      flapOuterMat, // -Z 朝外（贴图上带白扣）
    ]);
    flap.position.set(0, -FLAP_H / 2, -0.0035);
    flapPivot.add(flap);

    // —— 封口棉线（单线：从折页白扣穿到下方白扣的孔里）——
    const zBack = -DEPTH / 2 - 0.011;
    const topX = (BTN_TOP.u - 0.5) * W;
    const topY = (BTN_TOP.v - 0.5) * H;
    const botX = (BTN_BOTTOM.u - 0.5) * W;
    const botY = (BTN_BOTTOM.v - 0.5) * H;
    const rWorld = BTN_R * W;

    const strandPivot = new THREE.Group(); // 以下方白扣为轴心
    strandPivot.position.set(botX, botY, zBack);
    group.add(strandPivot);

    const strandMat = new THREE.MeshStandardMaterial({
      color: 0xf7f3ea,
      roughness: 0.9,
      metalness: 0,
      transparent: true,
      opacity: 1,
    });
    disposables.push(strandMat);
    {
      const dy = topY - botY;
      const dx = topX - botX;
      const pts = [
        new THREE.Vector3(dx - 0.004, dy - rWorld * 0.55, 0),
        new THREE.Vector3(dx - 0.016, dy * 0.66, 0.002),
        new THREE.Vector3(-0.014, dy * 0.34, 0.003),
        new THREE.Vector3(-0.006, rWorld * 0.55, 0.003),
        new THREE.Vector3(0.002, rWorld * 0.06, 0.009),
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
      const tube = new THREE.TubeGeometry(curve, 56, 0.0052, 8, false);
      disposables.push(tube);
      const strand = new THREE.Mesh(tube, strandMat);
      strandPivot.add(strand);
    }

    // 解开后留在折页白扣上的短线头
    const tailMat = new THREE.MeshStandardMaterial({
      color: 0xf7f3ea,
      roughness: 0.9,
      metalness: 0,
      transparent: true,
      opacity: 0,
    });
    disposables.push(tailMat);
    {
      const btnLocalY = topY - H / 2; // 相对折页枢轴
      const pts = [
        new THREE.Vector3(topX - 0.003, btnLocalY - rWorld * 0.72, -0.0105),
        new THREE.Vector3(topX - 0.012, btnLocalY - rWorld * 1.4, -0.012),
        new THREE.Vector3(topX + 0.004, btnLocalY - rWorld * 1.95, -0.011),
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5);
      const tube = new THREE.TubeGeometry(curve, 28, 0.0046, 8, false);
      disposables.push(tube);
      const tail = new THREE.Mesh(tube, tailMat);
      flapPivot.add(tail);
    }

    // —— 纸页（设计师档案，开袋后升起）——
    const sheetGroup = new THREE.Group();
    sheetGroup.position.set(0, SHEET_CLOSED_Y, -DEPTH / 2 + 0.006);
    sheetGroup.rotation.set(-0.02, Math.PI, -0.012);
    group.add(sheetGroup);
    const sheetGeo = new THREE.PlaneGeometry(SHEET_W, SHEET_H);
    const sheetMat = new THREE.MeshStandardMaterial({
      map: sheetTex,
      roughness: 0.94,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    disposables.push(sheetGeo, sheetMat);
    const sheet = new THREE.Mesh(sheetGeo, sheetMat);
    sheetGroup.add(sheet);

    // 纸页底部入袋处的压暗，避免看着像悬空的卡片
    const shadeCanvas = document.createElement('canvas');
    shadeCanvas.width = 4;
    shadeCanvas.height = 64;
    const hctx = shadeCanvas.getContext('2d');
    if (hctx) {
      const g = hctx.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(28,18,9,0)');
      g.addColorStop(0.55, 'rgba(28,18,9,0.22)');
      g.addColorStop(1, 'rgba(28,18,9,0.66)');
      hctx.fillStyle = g;
      hctx.fillRect(0, 0, 4, 64);
    }
    const shadeTex = new THREE.CanvasTexture(shadeCanvas);
    shadeTex.colorSpace = THREE.SRGBColorSpace;
    const shadeMat = new THREE.MeshBasicMaterial({
      map: shadeTex,
      transparent: true,
      depthWrite: false,
    });
    const shadeGeo = new THREE.PlaneGeometry(SHEET_W, 0.15);
    const sheetShade = new THREE.Mesh(shadeGeo, shadeMat);
    sheetShade.position.set(0, -SHEET_H / 2 + 0.075, 0.0026);
    sheetGroup.add(sheetShade);
    disposables.push(shadeGeo, shadeMat, shadeTex);

    sheetGroup.visible = false;

    // —— 悬浮投影 ——
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const g = sctx.createRadialGradient(128, 128, 4, 128, 128, 126);
      g.addColorStop(0, 'rgba(0,0,0,0.55)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.26)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    const shadowGeo = new THREE.PlaneGeometry(1.55, 1.55);
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.76;
    scene.add(shadowPlane);
    disposables.push(shadowGeo, shadowMat, shadowTex);

    // —— 补间 ——
    let tweens: TweenItem[] = [];
    const addTween = (
      key: keyof typeof st,
      to: number,
      dur: number,
      ease: Ease = easeInOutCubic,
      onDone?: () => void,
    ) => {
      tweens = tweens.filter((tw) => tw.key !== key);
      tweens.push({ key, from: st[key], to, dur: dur / 1000, t: 0, ease, onDone });
    };

    let isBack = false;
    let isOpen = false;
    let phase = 0; // 0 未开 1 开

    const flipTo = (back: boolean) => {
      if (back === isBack) return;
      isBack = back;
      addTween('rotY', BASE_ROT_Y + (back ? Math.PI : 0), 760, easeInOutCubic);
      st.scale = 1.075;
      addTween('scale', 1, 620, easeOutCubic);
      drag.x = 0;
      drag.y = 0;
    };

    const openBag = () => {
      if (isOpen) return;
      isOpen = true;
      const token = ++phase;
      st.wobble = 1;
      addTween('untie', 1, 1400, easeInOutCubic);
      addTween('tail', 1, 420, easeOutCubic);
      addTween('cam', 1, 1400, easeInOutCubic);
      window.setTimeout(() => {
        if (token !== phase) return;
        sheetGroup.visible = true;
        addTween('flap', 1, 1000, easeInOutCubic);
      }, 520);
      window.setTimeout(() => {
        if (token !== phase) return;
        addTween('sheet', 1, 1150, easeOutQuint);
      }, 900);
    };

    const closeBag = () => {
      if (!isOpen) return;
      isOpen = false;
      const token = ++phase;
      addTween('cam', 0, 1000, easeInOutCubic);
      addTween('sheet', 0, 780, easeInOutCubic, () => {
        if (token === phase) sheetGroup.visible = false;
      });
      window.setTimeout(() => {
        if (token !== phase) return;
        addTween('flap', 0, 860, easeInOutCubic);
      }, 260);
      window.setTimeout(() => {
        if (token !== phase) return;
        addTween('untie', 0, 1100, easeInOutCubic);
        addTween('tail', 0, 320, easeOutCubic);
      }, 620);
    };

    const toggleOpen = () => (isOpen ? closeBag() : openBag());

    const hoverIn = () => {
      if (dragging) return;
      addTween('scale', 1.052, 210, easeOutBack, () => {
        window.setTimeout(() => {
          if (host.matches(':hover') && !dragging) addTween('scale', 1.012, 520, easeOutCubic);
        }, 120);
      });
    };
    const hoverOut = () => {
      if (dragging) return;
      addTween('scale', 1, 340, easeOutCubic);
    };

    // —— 拾取：正面只认白色大标签 ——
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pickLabel = (clientX: number, clientY: number) => {
      const rect = host.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(bag, false);
      if (!hits.length) return { hit: false, onLabel: false };
      const h = hits[0];
      if (!h.uv) return { hit: true, onLabel: false };
      const onLabel =
        h.uv.x >= LABEL.u0 && h.uv.x <= LABEL.u1 && h.uv.y >= LABEL.v0 && h.uv.y <= LABEL.v1;
      return { hit: true, onLabel };
    };

    // 纸页命中（仅开袋时可见）
    const hitSheet = (clientX: number, clientY: number) => {
      if (!sheetGroup.visible) return false;
      const rect = host.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(sheet, false).length > 0;
    };

    // —— 交互 ——
    const drag = { x: 0, y: 0 };
    let dragging = false;
    let downX = 0;
    let downY = 0;
    let moved = 0;
    let dragIdle = 0;
    let lastWheel = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      dragIdle = 0;
      downX = e.clientX;
      downY = e.clientY;
      moved = 0;
      renderer.domElement.style.cursor = 'grabbing';
      host.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - downX;
      const dy = e.clientY - downY;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      downX = e.clientX;
      downY = e.clientY;
      dragIdle = 0;
      drag.y = THREE.MathUtils.clamp(drag.y + dx * 0.0075, -1.0, 1.0);
      drag.x = THREE.MathUtils.clamp(drag.x + dy * 0.0055, -0.55, 0.55);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
      host.releasePointerCapture?.(e.pointerId);
      if (moved < 7) {
        if (isBack) {
          // 开袋状态下点纸页 → 收回并翻回正面（iPad 无滚轮时的回退路径）
          if (isOpen && hitSheet(e.clientX, e.clientY)) {
            closeBag();
            window.setTimeout(() => {
              if (isBack) flipTo(false);
            }, 760);
            return;
          }
          toggleOpen();
          return;
        }
        const { onLabel } = pickLabel(e.clientX, e.clientY);
        if (onLabel) flipTo(true);
        else st.wobble = Math.max(st.wobble, 0.4);
      } else {
        dragIdle = 0;
      }
    };

    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheel < 780) return;
      if (Math.abs(e.deltaY) < 6) return;
      lastWheel = now;
      if (isBack) {
        // 背面滚轮回正面：先把开着的袋子收好
        const wasOpen = isOpen;
        if (wasOpen) closeBag();
        window.setTimeout(() => {
          if (isBack) flipTo(false);
        }, wasOpen ? 760 : 0);
        return;
      }
      flipTo(e.deltaY > 0);
    };

    host.addEventListener('pointerenter', hoverIn);
    host.addEventListener('pointerleave', hoverOut);
    host.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    host.addEventListener('wheel', onWheel, { passive: true });

    let baseD = 3;

    // —— 尺寸 ——
    const fit = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const vFov = (camera.fov * Math.PI) / 180;
      const dH = (H / 2 + 0.01) / Math.tan(vFov / 2);
      const dW = W / 2 / (Math.tan(vFov / 2) * camera.aspect);
      baseD = Math.max(dH, dW) * 1.1;
      camera.position.set(0, 0, baseD);
      camera.lookAt(0, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((en) => en.isIntersecting);
      },
      { rootMargin: '120px' },
    );
    io.observe(host);

    // —— 主循环 ——
    const clock = new THREE.Clock();
    let raf = 0;
    let elapsed = 0;

    const render = () => {
      raf = requestAnimationFrame(render);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      elapsed += dt;

      for (const tw of tweens) {
        tw.t += dt;
        const p = Math.min(1, tw.t / tw.dur);
        st[tw.key] = tw.from + (tw.to - tw.from) * tw.ease(p);
      }
      tweens = tweens.filter((tw) => (tw.t / tw.dur < 1 ? true : (tw.onDone?.(), false)));

      st.wobble = st.wobble > 0.001 ? st.wobble * Math.exp(-dt * 3.1) : 0;

      // 拖动惯性回正
      if (!dragging) {
        dragIdle += dt;
        if (dragIdle > 1.1) {
          drag.x *= Math.exp(-dt * 3.4);
          drag.y *= Math.exp(-dt * 3.4);
        }
      }

      group.rotation.y = st.rotY + drag.y;
      group.rotation.x =
        BASE_ROT_X + drag.x + (reduced ? 0 : Math.sin(elapsed * 0.85) * 0.008);
      group.rotation.z = Math.sin(elapsed * 21) * 0.05 * st.wobble;
      group.position.x = Math.sin(elapsed * 17) * 0.013 * st.wobble;
      group.position.y = reduced ? 0 : Math.sin(elapsed * 1.05) * 0.012;
      group.scale.setScalar(st.scale);

      // 折页
      flapPivot.rotation.x = st.flap * FLAP_OPEN_ANGLE;

      // 棉线：从下方白扣逆时针旋开 → 抽走 → 留短线头
      const u = st.untie;
      const swing = Math.min(1, u / 0.55);
      strandPivot.rotation.z = -2.35 * easeInOutCubic(swing);
      strandPivot.rotation.x = 0.6 * swing;
      strandPivot.position.z = zBack + 0.028 * swing * swing;
      strandPivot.position.y = botY + 0.05 * Math.max(0, u - 0.55);
      strandMat.opacity = u < 0.5 ? 1 : Math.max(0, 1 - (u - 0.5) / 0.32);
      strandPivot.visible = strandMat.opacity > 0.01;
      tailMat.opacity = Math.min(1, st.tail) * 0.95;

      // 纸页
      sheetGroup.position.y = SHEET_CLOSED_Y + (SHEET_OPEN_Y - SHEET_CLOSED_Y) * st.sheet;
      sheetGroup.rotation.z = -0.012 - 0.01 * st.sheet;
      sheetGroup.rotation.x = -0.02 - 0.02 * st.sheet;

      shadowMat.opacity = 0.34 - (st.scale - 1) * 0.6;
      shadowPlane.scale.setScalar(1 + (st.scale - 1) * 1.4);

      camera.position.set(0, CAM_LIFT * st.cam, baseD * (1 + CAM_PULL * st.cam));
      camera.lookAt(0, CAM_LIFT * st.cam, 0);

      renderer.render(scene, camera);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointerenter', hoverIn);
      host.removeEventListener('pointerleave', hoverOut);
      host.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      host.removeEventListener('wheel', onWheel);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={hostRef} className="h-full w-full" />;
}