"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { buildGarment, createMaterials, createStudio, disposeGroup, CAMERA_DISTANCE, type GarmentKind } from "@/lib/garment";

type Props = { kind: GarmentKind; color: string; label: string; onUnsupported: () => void };

export default function ProductViewer({ kind, color, label, onUnsupported }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const target = useRef(new THREE.Color(color));
  const spinning = useRef(true);
  const angle = useRef(-0.45);
  const [playing, setPlaying] = useState(true);

  useEffect(() => { target.current.set(color); }, [color]);
  useEffect(() => { spinning.current = playing; }, [playing]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      onUnsupported();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const { scene, camera } = createStudio();
    const materials = createMaterials("#" + target.current.getHexString());
    const model = buildGarment(kind, materials);
    scene.add(model);
    const current = target.current.clone();

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Pull back on narrow stages so the sleeves are never cropped.
      camera.position.z = CAMERA_DISTANCE * Math.max(1, 0.82 / camera.aspect);
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    let dragX: number | null = null;
    const down = (e: PointerEvent) => { dragX = e.clientX; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (dragX === null) return;
      angle.current += (e.clientX - dragX) * 0.012;
      dragX = e.clientX;
    };
    const up = () => { dragX = null; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    const clock = new THREE.Clock();
    let pose = 0.35;
    renderer.setAnimationLoop(() => {
      const dt = Math.min(clock.getDelta(), 0.05);
      if (spinning.current && dragX === null) angle.current += dt * 0.55;
      if (spinning.current) pose += dt;
      model.userData.animate(pose);
      current.lerp(target.current, 1 - Math.exp(-dt * 12));
      materials.paint(current);
      model.rotation.y = angle.current;
      renderer.render(scene, camera);
    });

    return () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      disposeGroup(model);
      Object.values(materials).forEach((v) => { if (v instanceof THREE.Material) v.dispose(); });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [kind, onUnsupported]);

  const turn = (by: number) => { setPlaying(false); angle.current += by; };

  return (
    <>
      <div className="viewer-canvas" ref={host} role="img" aria-label={label} />
      <div className="viewer-controls">
        <button type="button" onClick={() => turn(-Math.PI / 4)} aria-label="Rotate left / لف شمال">←</button>
        <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>{playing ? "PAUSE / وقّف" : "PLAY / شغّل"}</button>
        <button type="button" onClick={() => turn(Math.PI / 4)} aria-label="Rotate right / لف يمين">→</button>
      </div>
    </>
  );
}
