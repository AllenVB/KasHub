'use dom';

import type { DOMProps } from 'expo/dom';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

import { MODEL_KEY_TO_MUSCLE, type MuscleId } from '../data/muscles';
import { MODEL_BASE64 } from './model.generated';

interface Props {
  colors: Record<MuscleId, string>;
  selected: MuscleId | null;
  onSelect: (muscle: string | null) => Promise<void>;
  dom?: DOMProps;
}

type MuscleMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;

interface Scene {
  meshes: MuscleMesh[];
  render: () => void;
  face: (side: 'front' | 'back') => void;
}

const NEUTRAL = '#6b7280';
const CONTEXT_COLORS: Record<string, string> = { skeleton: '#d6d3c4', connective_tissue: '#a8a29e' };
const TAP_SLOP_PX = 8;
const FADED_OPACITY = 0.14;
// In the model the rectus sits under the oblique aponeuroses and would never show its colour.
const FORWARD_OFFSET_M: Record<string, number> = { rectus_abdominis: 0.012 };

function decode(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export default function AnatomyViewer({ colors, selected, onSelect }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const select = useRef(onSelect);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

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
      setStatus('failed');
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
    const face = (next: 'front' | 'back') => {
      side = next;
      camera.position.set(center.x, center.y, center.z + (next === 'front' ? distance : -distance));
      controls.target.copy(center);
      controls.update();
      render();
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
    let down: { x: number; y: number } | null = null;
    const onDown = (event: PointerEvent) => {
      // A second finger means a pinch, not a tap.
      down = event.isPrimary ? { x: event.clientX, y: event.clientY } : null;
    };
    const onUp = (event: PointerEvent) => {
      if (!down || Math.hypot(event.clientX - down.x, event.clientY - down.y) > TAP_SLOP_PX) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const pointer = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(world.children, true)[0];
      void select.current((hit?.object.userData.muscle as string | null | undefined) ?? null);
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);

    return () => {
      disposed = true;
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
    for (const mesh of current.meshes) {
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
    current.render();
  }, [colors, selected, status]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', fontFamily: 'sans-serif' }}>
      <div ref={host} style={{ width: '100%', height: '100%' }} />
      {status !== 'ready' && (
        <p style={{ position: 'absolute', top: '45%', width: '100%', textAlign: 'center', color: '#9ca3af' }}>
          {status === 'loading' ? 'Anatomi modeli yükleniyor…' : '3D görünüm bu cihazda açılamadı.'}
        </p>
      )}
      {status === 'ready' && (
        <div style={{ position: 'absolute', right: 8, top: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {(['front', 'back'] as const).map((target) => (
            <button
              key={target}
              type="button"
              onClick={() => scene.current?.face(target)}
              style={{ background: '#151b26', color: '#f3f4f6', border: '1px solid #263044', borderRadius: 8, padding: '8px 12px' }}>
              {target === 'front' ? 'Ön' : 'Arka'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
