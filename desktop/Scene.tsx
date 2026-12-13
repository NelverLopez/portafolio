import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Clima, DayPart, Fiesta, lloviendo } from './season';

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeGlow(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function cloudColor(clima: Clima, fiesta: Fiesta, part: DayPart): string {
  const gris = clima !== 'despejado';
  if (fiesta === 'halloween') return part === 'dia' ? '#7a6a86' : '#4a2a5a';
  const oscuro = clima === 'tormenta';
  switch (part) {
    case 'dia':
      return oscuro ? '#5d6875' : gris ? '#8b98a7' : '#ffffff';
    case 'amanecer':
      return gris ? '#8a7480' : '#ffd6b8';
    case 'atardecer':
      return gris ? '#6b5560' : '#f0a37a';
    default:
      return gris ? '#2c3a4d' : '#3a4a6b';
  }
}

const Clouds: React.FC<{ clima: Clima; fiesta: Fiesta; part: DayPart; tex: THREE.Texture }> = ({ clima, fiesta, part, tex }) => {
  const rainy = clima !== 'despejado';
  const items = useMemo(
    () =>
      Array.from({ length: clima === 'tormenta' ? 13 : rainy ? 10 : 6 }, () => ({
        x: rand(-16, 16),
        y: rand(rainy ? 2 : 1.5, 6),
        z: rand(-6, -1.5),
        sx: rand(9, 15),
        sy: rand(3, 5),
        speed: rand(0.12, 0.35),
        o: rand(0.35, clima === 'tormenta' ? 0.85 : rainy ? 0.75 : 0.5),
      })),
    [rainy, clima],
  );
  const refs = useRef<(THREE.Sprite | null)[]>([]);
  const color = cloudColor(clima, fiesta, part);

  useFrame((_s, dt) => {
    refs.current.forEach((s, i) => {
      if (!s) return;
      s.position.x += items[i].speed * dt;
      if (s.position.x > 19) s.position.x = -19;
    });
  });

  return (
    <>
      {items.map((it, i) => (
        <sprite
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[it.x, it.y, it.z]}
          scale={[it.sx, it.sy, 1]}
        >
          <spriteMaterial map={tex} color={color} transparent opacity={it.o} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
};

const Rain: React.FC<{ part: DayPart; fuerte?: boolean }> = ({ part, fuerte }) => {
  const COUNT = fuerte ? 1300 : 700;
  const data = useMemo(() => {
    const x = new Float32Array(COUNT);
    const y = new Float32Array(COUNT);
    const z = new Float32Array(COUNT);
    const len = new Float32Array(COUNT);
    const sp = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      x[i] = rand(-15, 15);
      y[i] = rand(-8, 8);
      z[i] = rand(-6, 3);
      len[i] = rand(0.25, 0.65);
      sp[i] = fuerte ? rand(13, 20) : rand(9, 15);
    }
    return { x, y, z, len, sp };
  }, []);
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 6), 3));
    return g;
  }, []);

  useFrame((_s, dt) => {
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const { x, y, z, len, sp } = data;
    for (let i = 0; i < COUNT; i++) {
      y[i] -= sp[i] * dt;
      x[i] -= sp[i] * 0.12 * dt;
      if (y[i] < -8) {
        y[i] = 8;
        x[i] = rand(-15, 15);
      }
      const k = i * 6;
      arr[k] = x[i];
      arr[k + 1] = y[i];
      arr[k + 2] = z[i];
      arr[k + 3] = x[i] - len[i] * 0.12;
      arr[k + 4] = y[i] - len[i];
      arr[k + 5] = z[i];
    }
    pos.needsUpdate = true;
  });

  return (
    <lineSegments geometry={geom} frustumCulled={false}>
      <lineBasicMaterial color={part === 'dia' ? '#d6e2f0' : '#9fc0e6'} transparent opacity={0.5} />
    </lineSegments>
  );
};

const Snow: React.FC<{ tex: THREE.Texture }> = ({ tex }) => {
  const COUNT = 650;
  const data = useMemo(() => {
    const x = new Float32Array(COUNT);
    const y = new Float32Array(COUNT);
    const z = new Float32Array(COUNT);
    const sp = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      x[i] = rand(-15, 15);
      y[i] = rand(-8, 8);
      z[i] = rand(-6, 3);
      sp[i] = rand(0.5, 1.4);
    }
    return { x, y, z, sp };
  }, []);
  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    return g;
  }, []);
  const t = useRef(0);

  useFrame((_s, dt) => {
    t.current += dt;
    const pos = geom.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const { x, y, z, sp } = data;
    for (let i = 0; i < COUNT; i++) {
      y[i] -= sp[i] * dt;
      x[i] += Math.sin(t.current * 0.8 + i) * 0.25 * dt;
      if (y[i] < -8) {
        y[i] = 8;
        x[i] = rand(-15, 15);
      }
      arr[i * 3] = x[i];
      arr[i * 3 + 1] = y[i];
      arr[i * 3 + 2] = z[i];
    }
    pos.needsUpdate = true;
  });

  return (
    <points geometry={geom} frustumCulled={false}>
      <pointsMaterial map={tex} color="#ffffff" size={0.16} sizeAttenuation transparent depthWrite={false} />
    </points>
  );
};

const Stars: React.FC<{ strength: number }> = ({ strength }) => {
  const geom = useMemo(() => {
    const COUNT = 380;
    const arr = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      arr[i * 3] = rand(-22, 22);
      arr[i * 3 + 1] = rand(-4, 13);
      arr[i * 3 + 2] = -14;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  const mat = useRef<THREE.PointsMaterial>(null);
  useFrame((s) => {
    if (mat.current) mat.current.opacity = strength * (0.75 + 0.25 * Math.sin(s.clock.elapsedTime * 1.3));
  });
  return (
    <points geometry={geom} frustumCulled={false}>
      <pointsMaterial ref={mat} color="#ffffff" size={0.09} sizeAttenuation transparent depthWrite={false} />
    </points>
  );
};

const Sky: React.FC<{ clima: Clima; fiesta: Fiesta; part: DayPart; tex: THREE.Texture }> = ({ clima, fiesta, part, tex }) => {
  let pos: [number, number, number] = [8, 4.5, -10];
  let color = '#fff3b0';
  let size = 7;
  if (part === 'noche') {
    color = fiesta === 'halloween' ? '#ff9a3c' : '#e8eefc';
    size = fiesta === 'halloween' ? 6 : 3.4;
  } else if (part === 'atardecer') {
    pos = [8, -0.5, -10];
    color = '#ffb26b';
  } else if (part === 'amanecer') {
    pos = [-8, 0, -10];
    color = '#ffc98a';
  }
  // Con lluvia el sol o la luna se asoman detrás de las nubes.
  const o = { despejado: 0.9, nublado: 0.55, lluvia: 0.35, tormenta: 0.15 }[clima];
  return (
    <sprite position={pos} scale={[size, size, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={o} depthWrite={false} />
    </sprite>
  );
};

const Rig: React.FC = () => {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.03;
    camera.position.y += (pointer.y * 0.4 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });
  return null;
};

const Scene: React.FC<{ part: DayPart; clima: Clima; fiesta: Fiesta }> = ({ part, clima, fiesta }) => {
  const tex = useMemo(makeGlow, []);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const f = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);

  const nubes = { despejado: 1, nublado: 0.45, lluvia: 0.15, tormenta: 0 }[clima];
  const starStrength = (part === 'noche' ? 1 : part === 'amanecer' || part === 'atardecer' ? 0.35 : 0) * nubes;
  const root = typeof document !== 'undefined' ? document.getElementById('root') : null;

  return (
    <Canvas
      className="dk-canvas"
      frameloop={visible ? 'always' : 'never'}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5], fov: 60 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      eventSource={root ?? undefined}
      eventPrefix="client"
    >
      {starStrength > 0 && <Stars strength={starStrength} />}
      <Sky clima={clima} fiesta={fiesta} part={part} tex={tex} />
      <Clouds clima={clima} fiesta={fiesta} part={part} tex={tex} />
      {lloviendo(clima) && <Rain key={clima} part={part} fuerte={clima === 'tormenta'} />}
      {fiesta === 'navidad' && !lloviendo(clima) && <Snow tex={tex} />}
      <Rig />
    </Canvas>
  );
};

export default Scene;
