import React, {useEffect, useMemo} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig, delayRender, continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useLoader, useThree} from '@react-three/fiber';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as THREE from 'three';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';

export type Spec3D = {
  model: string;            // đường dẫn trong public/, vd "models/RobotExpressive.glb"
  anim?: string;            // tên animation trong file (mặc định: cái đầu tiên)
  camera?: 'orbit' | 'dolly' | 'push' | 'static';
  bg?: string;              // màu nền, vd "#1b2a49"
  scale?: number;           // phóng to/thu nhỏ thêm
};

const Model: React.FC<{spec: Spec3D; frame: number; fps: number}> = ({spec, frame, fps}) => {
  const gltf = useLoader(GLTFLoader, staticFile(spec.model));
  const {obj, mixer, size} = useMemo(() => {
    const obj = clone(gltf.scene);
    // Đo hộp bao chính xác (precise) sau khi áp tư thế animation đầu tiên, vì mesh có xương hay bị đo sai.
    const mixer = new THREE.AnimationMixer(obj);
    const clip0 = gltf.animations.find((a) => a.name === spec.anim) ?? gltf.animations[0];
    if (clip0) { mixer.clipAction(clip0).play(); mixer.setTime(0); }
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj, true);
    const size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    obj.position.sub(new THREE.Vector3(c.x, box.min.y, c.z)); // đứng trên mặt đất, căn giữa
    return {obj, mixer, size};
  }, [gltf]);
  useEffect(() => {
    const clip = gltf.animations.find((a) => a.name === spec.anim) ?? gltf.animations[0];
    if (clip) mixer.clipAction(clip).play();
    return () => { mixer.stopAllAction(); };
  }, [gltf, mixer, spec.anim]);
  mixer.setTime(frame / fps); // đặt thời gian theo khung hình: render xác định, không giật
  const s = (2.2 / Math.max(size.y, 0.001)) * (spec.scale ?? 1);
  return <group scale={s}><primitive object={obj} /></group>;
};

const Rig: React.FC<{mode: string; frame: number; total: number}> = ({mode, frame, total}) => {
  const t = frame / Math.max(1, total);
  const cam = THREE.MathUtils;
  let x = 0, y = 1.5, z = 5.2;
  if (mode === 'orbit') { const a = -0.6 + t * 1.2; x = Math.sin(a) * 5.2; z = Math.cos(a) * 5.2; }
  else if (mode === 'dolly') { x = cam.lerp(-2.2, 2.2, t); }
  else if (mode === 'push') { z = cam.lerp(7, 3.6, t); y = cam.lerp(1.8, 1.3, t); }
  // Điều khiển trực tiếp camera mặc định của canvas theo từng khung hình.
  const camera = useThree((st) => st.camera) as THREE.PerspectiveCamera;
  camera.position.set(x, y, z);
  camera.fov = 40;
  camera.lookAt(0, 1.1, 0);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return null;
};

export const Scene3D: React.FC<{spec: Spec3D; frames: number}> = ({spec, frames}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const bg = spec.bg ?? '#1b2340';
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${bg}, #05060d)`}}>
      <ThreeCanvas width={width} height={height} camera={{fov: 40, position: [0, 1.5, 5.2]}} gl={{alpha: true}} style={{background: 'transparent'}}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <directionalLight position={[-4, 2, -3]} intensity={0.8} color="#88aaff" />
        <React.Suspense fallback={null}>
          <Model spec={spec} frame={frame} fps={fps} />
        </React.Suspense>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <circleGeometry args={[6, 64]} />
          <meshStandardMaterial color="#10142a" roughness={0.9} />
        </mesh>
        <Rig mode={spec.camera ?? 'orbit'} frame={frame} total={frames} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
