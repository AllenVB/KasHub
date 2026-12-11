'use dom';

import type { DOMProps } from 'expo/dom';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { MUSCLE_INFO } from '../data/muscleInfo';
import { MODEL_KEY_TO_MUSCLE, MUSCLE_LABELS, type MuscleId } from '../data/muscles';
import { MODEL_BASE64 } from './model.generated';

const SPIN_MS = 650;

const POP_KEYFRAMES =
  '@keyframes kashub-pop { from { opacity: 0; transform: scale(0.92) translateY(4px); } to { opacity: 1; transform: none; } }';

const GLASS_BUTTON = {
  background: 'rgba(21, 27, 38, 0.45)',
  backdropFilter: 'blur(16px) saturate(160%)',
  WebkitBackdropFilter: 'blur(16px) saturate(160%)',
  color: '#f3f4f6',
  border: '1px solid rgba(255, 255, 255, 0.16)',
  borderRadius: 999,
  padding: '8px 14px',
  fontSize: 13,
  fontWeight: 600,
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
} as const;

interface Props {
  colors: Record<MuscleId, string>;
  /** Weekly fractional sets per muscle, shown in the tooltip. */
  sets: Record<MuscleId, number>;
  selected: MuscleId | null;
  onSelect: (muscle: string | null) => Promise<void>;
  dom?: DOMProps;
}

type MuscleMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

interface Scene {
  meshes: MuscleMesh[];
  render: () => void;
  face: (side: 'front' | 'back', animate?: boolean) => void;
}

const NEUTRAL = '#6b7280';
const CONTEXT_COLORS: Record<string, string> = { skeleton: '#d6d3c4', connective_tissue: '#a8a29e' };
const TAP_SLOP_PX = 8;
const TOOLTIP_WIDTH = 230;

interface Hover {
  muscle: MuscleId;
  /** Anatomical name of the exact mesh under the pointer, from the model. */
  part: string;
  x: number;
  y: number;
  /** Size of the viewer, to keep the tooltip on screen. */
  width: number;
  height: number;
}
const FADED_OPACITY = 0.14;
// In the model the rectus sits under the oblique aponeuroses and would never show its colour.
const FORWARD_OFFSET_M: Record<string, number> = { rectus_abdominis: 0.012 };

function webglAvailable(): boolean {
  try {
    return document.createElement('canvas').getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

/** Applies heatmap colours and the selection highlight to the loaded meshes. */
function paint(meshes: MuscleMesh[], colors: Record<MuscleId, string>, selected: MuscleId | null) {
  for (const mesh of meshes) {
    const muscle = mesh.userData.muscle as MuscleId | null;
    const active = selected !== null && muscle === selected;
    // Fading everything else reveals deep muscles such as the lower back.
    const faded = selected !== null && !active;
    if (muscle) mesh.material.color.set(colors[muscle]);
    mesh.material.emissive.set(active ? '#ffffff' : '#000000');
    mesh.material.emissiveIntensity = active ? 0.2 : 0;
    mesh.material.transparent = faded;
    mesh.material.opacity = faded ? FADED_OPACITY : 1;
    mesh.material.depthWrite = !faded;
    mesh.material.needsUpdate = true;
  }
}

function decode(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export default function AnatomyViewer({ colors, sets, selected, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const select = useRef(onSelect);
  const [hover, setHover] = useState<Hover | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(() => (webglAvailable() ? 'loading' : 'failed'));

  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      void Promise.resolve().then(() => setStatus('failed'));
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.touchAction = 'none';
    element.appendChild(renderer.domElement);

    const world = new THREE.Scene();
    world.add(new THREE.HemisphereLight('#ffffff', '#334155', 2.2));
    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 50);
    const keyLight = new THREE.DirectionalLight('#ffffff', 1.4);
    keyLight.position.set(0.5, 0.5, 1);
    // The light follows the camera so the back is lit like the front.
    camera.add(keyLight);
    world.add(camera);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.8;

    const render = () => renderer.render(world, camera);
    controls.addEventListener('change', render);

    const center = new THREE.Vector3();
    let height = 1.8;
    let distance = 4;
    let side: 'front' | 'back' = 'front';
    let spin = 0;
    const face = (next: 'front' | 'back', animate = false) => {
      side = next;
      cancelAnimationFrame(spin);
      const end = new THREE.Vector3(center.x, center.y, center.z + (next === 'front' ? distance : -distance));
      controls.target.copy(center);
      if (!animate) {
        camera.position.copy(end);
        controls.update();
        render();
        return;
      }
      // Orbit around the body instead of jumping, easing in and out like an iOS spring.
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(center));
      const to = new THREE.Spherical().setFromVector3(end.clone().sub(center));
      let delta = to.theta - from.theta;
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;
      const started = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - started) / SPIN_MS);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
        const current = new THREE.Spherical(
          from.radius + (to.radius - from.radius) * eased,
          from.phi + (to.phi - from.phi) * eased,
          from.theta + delta * eased,
        );
        camera.position.setFromSpherical(current).add(center);
        controls.update();
        render();
        if (t < 1) spin = requestAnimationFrame(step);
      };
      spin = requestAnimationFrame(step);
    };

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = element;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      distance = (height * 1.08) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      controls.minDistance = distance * 0.35;
      controls.maxDistance = distance * 1.4;
      face(side);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    const meshes: MuscleMesh[] = [];
    let disposed = false;

    new GLTFLoader().parse(
      decode(MODEL_BASE64),
      '',
      (gltf) => {
        if (disposed) return;
        gltf.scene.traverse((node) => {
          if (!(node instanceof THREE.Mesh)) return;
          const key: unknown = node.userData.key;
          const muscle = typeof key === 'string' ? MODEL_KEY_TO_MUSCLE[key] : undefined;
          const contextId: unknown = node.userData.boneId ?? node.userData.supportId;
          const base = (typeof contextId === 'string' && CONTEXT_COLORS[contextId]) || NEUTRAL;
          node.material = new THREE.MeshStandardMaterial({ color: base, roughness: 0.65, metalness: 0.05 });
          node.userData.muscle = muscle ?? null;
          node.position.z += (typeof key === 'string' && FORWARD_OFFSET_M[key]) || 0;
          meshes.push(node as MuscleMesh);
        });
        world.add(gltf.scene);
        const box = new THREE.Box3().setFromObject(gltf.scene);
        box.getCenter(center);
        height = box.getSize(new THREE.Vector3()).y;
        scene.current = { meshes, render, face };
        resize();
        setStatus('ready');
      },
      () => setStatus('failed'),
    );

    const raycaster = new THREE.Raycaster();
    const pick = (clientX: number, clientY: number): Hover | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const object = raycaster.intersectObjects(world.children, true)[0]?.object;
      const muscle = object?.userData.muscle as MuscleId | null | undefined;
      if (!object || !muscle) return null;
      const part = typeof object.userData.label === 'string' ? object.userData.label : '';
      return { muscle, part, x: clientX - rect.left, y: clientY - rect.top, width: rect.width, height: rect.height };
    };

    let down: { x: number; y: number } | null = null;
    let frame = 0;
    const onDown = (event: PointerEvent) => {
      cancelAnimationFrame(spin); // a drag takes over from the front/back turn
      // A second finger means a pinch, not a tap.
      down = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
      setHover(null);
    };
    const onUp = (event: PointerEvent) => {
      if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > TAP_SLOP_PX) return;
      const hit = pick(event.clientX, event.clientY);
      // On touch screens a tap is the only way to "hover", so show the tooltip there too.
      setHover(hit);
      void select.current(hit?.muscle ?? null);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.buttons !== 0) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setHover(pick(event.clientX, event.clientY)));
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      setHover(null);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('pointerleave', onLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      cancelAnimationFrame(spin);
      scene.current = null;
      observer.disconnect();
      controls.dispose();
      world.traverse((node) => {
        if (node instanceof THREE.Mesh) {
          node.geometry.dispose();
          (node.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    const current = scene.current;
    if (!current) return;
    paint(current.meshes, colors, selected);
    current.render();
  }, [colors, selected, status]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: '-apple-system, system-ui, sans-serif' }}>
      <style>{POP_KEYFRAMES}</style>
      <div ref={host} style={{ width: '100%', height: '100%' }} />
      {status !== 'ready' && (
        <p style={{ position: 'absolute', top: '45%', width: '100%', textAlign: 'center', color: '#9ca3af' }}>
          {status === 'loading' ? 'Anatomi modeli yükleniyor…' : '3D görünüm bu cihazda açılamadı.'}
        </p>
      )}
      {status === 'ready' && hover && (
        <Tooltip hover={hover} sets={sets[hover.muscle]} color={colors[hover.muscle]} />
      )}
      {status === 'ready' && (
        <div style={{ position: 'absolute', right: 10, top: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(['front', 'back'] as const).map((target) => (
            <button
              key={target}
              type="button"
              onClick={() => scene.current?.face(target, true)}
              style={GLASS_BUTTON}>
              {target === 'front' ? 'Ön' : 'Arka'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function formatSets(value: number): string {
  return String(value).replace('.', ',');
}

function Tooltip({ hover, sets, color }: { hover: Hover; sets: number; color: string }) {
  const info = MUSCLE_INFO[hover.muscle];
  const { width, height } = hover;
  const left = Math.max(8, Math.min(hover.x + 14, width - TOOLTIP_WIDTH - 8));
  // Flip above the pointer in the lower half so the box stays on screen.
  const vertical = hover.y > height / 2 ? { bottom: height - hover.y + 14 } : { top: hover.y + 14 };
  return (
    <div
      role="tooltip"
      style={{
        position: 'absolute',
        left,
        ...vertical,
        width: TOOLTIP_WIDTH,
        boxSizing: 'border-box',
        maxHeight: height - 16,
        overflow: 'hidden',
        pointerEvents: 'none',
        background: 'rgba(15, 20, 30, 0.62)',
        backdropFilter: 'blur(18px) saturate(160%)',
        WebkitBackdropFilter: 'blur(18px) saturate(160%)',
        border: `1px solid ${color}`,
        borderRadius: 16,
        animation: 'kashub-pop 160ms cubic-bezier(0.2, 0.9, 0.3, 1.2)',
        padding: '10px 12px',
        color: '#f3f4f6',
        fontSize: 12,
        lineHeight: 1.4,
        boxShadow: '0 6px 20px rgba(0,0,0,0.45)',
      }}>
      <div style={{ fontSize: 15, fontWeight: 700 }}>{MUSCLE_LABELS[hover.muscle]}</div>
      {hover.part && <div style={{ color: '#9ca3af', fontStyle: 'italic' }}>{hover.part}</div>}
      <ul style={{ margin: '6px 0', paddingLeft: 16 }}>
        {info.functions.slice(0, 2).map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div style={{ color }}>Haftada {formatSets(sets)} set</div>
    </div>
  );
}
