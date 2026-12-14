// EXPORTS: FolderScene
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { assetUrl } from '@/lib/asset';

/**
 * AiMoYu 设计作品集档案袋 —— three.js 实体模型
 * 模型几何/材质与原始查看器保持一致：BoxGeometry(1, 1.3333, 0.045)，六面材质。
 * 交互：静止正面悬浮 → hover 短暂放大 → 点击/下滑翻面（带缩放）→ 背面 hover 放大
 *      → 背面点击：左右晃动 + 封口棉线解除缠绕松开。
 */

const W = 1.0;
const H = 1.3333;
const DEPTH = 0.045;

// 背面贴图上两颗扣子的归一化位置（由贴图处理脚本测得）
const BTN_TOP = { u: 0.5036, v: 0.9205 };
const BTN_BOTTOM = { u: 0.5008, v: 0.7433 };
const BTN_R = 0.0638;

const BASE_ROT_X = 0.05;
const BASE_ROT_Y = -0.1;

const easeInOutCubic = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

type Ease = (x: number) => number;

interface TweenItem {
  key: string;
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

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = false;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'pointer';
    renderer.domElement.style.touchAction = 'pan-y';
    host.appendChild(renderer.domElement);

    // —— 灯光（与原始查看器一致）——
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
    const kraftV = load('folder-kraft.webp', [0.16, 1.6]);
    const kraftH = load('folder-kraft.webp', [1.6, 0.16]);

    const faceMat = (map: THREE.Texture) =>
      new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0 });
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
      faceMat(frontTex),
      faceMat(backTex),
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

    // —— 悬浮投影：径向渐变软阴影贴片（比 ShadowMaterial 更可控）——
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

    // —— 封口棉线（正面看是两条细线，形成来回的环）——
    const zBack = -DEPTH / 2 - 0.0025;
    const topY = (BTN_TOP.v - 0.5) * H;
    const bottomY = (BTN_BOTTOM.v - 0.5) * H;
    const spanY = topY - bottomY;
    const stringMats: THREE.MeshStandardMaterial[] = [];
    const strands: THREE.Group[] = [];

    const makeStrand = (sign: number, spread: number, anchorDrop: number) => {
      const g = new THREE.Group();
      g.position.set((BTN_TOP.u - 0.5) * W, topY - BTN_R * anchorDrop, zBack);
      const pts = [
        new THREE.Vector3(sign * 0.004, 0.006, 0),
        new THREE.Vector3(sign * spread * 0.55, -spanY * 0.24, 0.001),
        new THREE.Vector3(sign * spread, -spanY * 0.56, 0.002),
        new THREE.Vector3(sign * spread * 0.42, -spanY * 0.86, 0.001),
        new THREE.Vector3(
          sign * 0.004 + ((BTN_BOTTOM.u - BTN_TOP.u) * W),
          -spanY + BTN_R * 0.72,
          0,
        ),
      ];
      const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.4);
      const tube = new THREE.TubeGeometry(curve, 48, 0.0037, 8, false);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xf7f3ea,
        roughness: 0.9,
        metalness: 0,
        transparent: true,
        opacity: 1,
      });
      stringMats.push(mat);
      disposables.push(tube, mat);
      const mesh = new THREE.Mesh(tube, mat);
      mesh.castShadow = false;
      g.add(mesh);
      return g;
    };

    strands.push(makeStrand(-1, 0.020, 0.55));
    strands.push(makeStrand(1, 0.020, 0.55));
    strands.forEach((s) => group.add(s));

    // —— 状态与补间 ——
    const st = {
      rotY: BASE_ROT_Y,
      rotX: BASE_ROT_X,
      scale: 1,
      wobble: 0,
      release: 0,
    };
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

    const flipTo = (back: boolean) => {
      if (back === isBack) return;
      isBack = back;
      addTween('rotY', BASE_ROT_Y + (back ? Math.PI : 0), 760, easeInOutCubic);
      st.scale = 1.075;
      addTween('scale', 1, 620, easeOutCubic);
    };

    const hoverIn = () => {
      addTween('scale', 1.052, 210, easeOutBack, () => {
        window.setTimeout(() => {
          if (host.matches(':hover')) addTween('scale', 1.012, 520, easeOutCubic);
        }, 120);
      });
    };
    const hoverOut = () => addTween('scale', 1, 340, easeOutCubic);

    const shake = () => {
      st.wobble = 1;
    };

    const toggleString = () => {
      addTween('release', st.release > 0.5 ? 0 : 1, st.release > 0.5 ? 900 : 1250, easeInOutCubic);
    };

    const onActivate = () => {
      if (!isBack) {
        flipTo(true);
        return;
      }
      shake();
      toggleString();
    };

    // —— 交互绑定 ——
    let lastWheel = 0;
    const onWheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - lastWheel < 780) return;
      if (Math.abs(e.deltaY) < 6) return;
      lastWheel = now;
      flipTo(e.deltaY > 0);
    };

    let touchStartY = 0;
    let touchMoved = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
      touchMoved = 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const y = e.touches[0]?.clientY ?? touchStartY;
      touchMoved = Math.abs(y - touchStartY);
    };
    const onTouchEnd = (e: TouchEvent) => {
      const y = e.changedTouches[0]?.clientY ?? touchStartY;
      const dy = y - touchStartY;
      if (Math.abs(dy) > 42) {
        flipTo(dy < 0);
        return;
      }
      if (touchMoved < 12) onActivate();
    };

    host.addEventListener('pointerenter', hoverIn);
    host.addEventListener('pointerleave', hoverOut);
    host.addEventListener('click', onActivate);
    host.addEventListener('wheel', onWheel, { passive: true });
    host.addEventListener('touchstart', onTouchStart, { passive: true });
    host.addEventListener('touchmove', onTouchMove, { passive: true });
    host.addEventListener('touchend', onTouchEnd);
    
    // —— 尺寸 ——
    const fit = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const vFov = (camera.fov * Math.PI) / 180;
      const dH = H / 2 / Math.tan(vFov / 2);
      const dW = W / 2 / (Math.tan(vFov / 2) * camera.aspect);
      const d = Math.max(dH, dW) * 1.13;
      camera.position.set(0, 0, d);
      camera.lookAt(0, 0, 0);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);

    // —— 可见性：离屏暂停渲染 ——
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
      tweens = tweens.filter(
        (tw) => tw.t / tw.dur < 1 ? true : (tw.onDone?.(), false),
      );

      if (st.wobble > 0.001) {
        st.wobble *= Math.exp(-dt * 3.1);
      } else {
        st.wobble = 0;
      }

      group.rotation.y = st.rotY;
      group.rotation.x = BASE_ROT_X + (reduced ? 0 : Math.sin(elapsed * 0.85) * 0.008);
      group.rotation.z = Math.sin(elapsed * 21) * 0.052 * st.wobble;
      group.position.x = Math.sin(elapsed * 17) * 0.014 * st.wobble;
      group.position.y = reduced ? 0 : Math.sin(elapsed * 1.05) * 0.013;
      group.scale.setScalar(st.scale);

      const r = st.release;
      const visibleString = r < 0.999;
      for (let i = 0; i < strands.length; i++) {
        const s = strands[i];
        const sign = i === 0 ? -1 : 1;
        s.visible = visibleString;
        s.rotation.z = sign * 0.62 * r;
        s.rotation.y = sign * 0.42 * r;
        s.rotation.x = 0.3 * r;
        s.position.y = topY - BTN_R * 0.55 - 0.14 * r * r;
        s.position.z = zBack - 0.03 * r;
      }
      stringMats.forEach((m) => {
        m.opacity = Math.max(0, 1 - Math.max(0, (r - 0.72) / 0.28));
      });

      shadowMat.opacity = 0.34 - (st.scale - 1) * 0.6;
      shadowPlane.scale.setScalar(1 + (st.scale - 1) * 1.4);

      renderer.render(scene, camera);
    };
    render();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener('pointerenter', hoverIn);
      host.removeEventListener('pointerleave', hoverOut);
      host.removeEventListener('click', onActivate);
      host.removeEventListener('wheel', onWheel);
      host.removeEventListener('touchstart', onTouchStart);
      host.removeEventListener('touchmove', onTouchMove);
      host.removeEventListener('touchend', onTouchEnd);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={hostRef} className="h-full w-full" />;
}