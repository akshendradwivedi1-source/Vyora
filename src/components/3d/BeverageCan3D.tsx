"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Product } from "@/types";

interface BeverageCan3DProps {
  product: Product;
  scale?: number;
  showOrbits?: boolean;
  spinSpeed?: number;
  pointerTilt?: boolean;
  isInteracting?: boolean;
}

/**
 * Generates a crisp 1024x1024 procedural aluminum label texture unique to each flavor.
 */
function createCanLabelTexture(product: Product): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Funky base gradient across vertical axis
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, product.theme.primary);
  bgGrad.addColorStop(0.5, product.theme.canBodyBottom);
  bgGrad.addColorStop(1, "#0F3526");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Playful wavy colour blocks across wrap
  ctx.save();
  ctx.fillStyle = product.theme.secondary;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.moveTo(0, 580);
  ctx.bezierCurveTo(180, 440, 360, 690, 540, 530);
  ctx.bezierCurveTo(720, 390, 880, 640, 1024, 580);
  ctx.lineTo(1024, 1024);
  ctx.lineTo(0, 1024);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Playful geometric confetti / citrus dots pattern
  ctx.save();
  const dotColors = ["#FFF9EE", "#FFE436", product.theme.primary, "#0F3526"];
  for (let i = 0; i < 42; i++) {
    const px = ((i * 197) % 980) + 22;
    const py = ((i * 131) % 900) + 60;
    const rad = 5 + (i % 4) * 3.5;
    ctx.fillStyle = dotColors[i % dotColors.length];
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Bold cream wavy ribbon stripe
  ctx.save();
  ctx.fillStyle = "#FFF9EE";
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.bezierCurveTo(220, 210, 340, 300, 512, 240);
  ctx.bezierCurveTo(690, 190, 850, 290, 1024, 260);
  ctx.lineTo(1024, 305);
  ctx.bezierCurveTo(850, 335, 690, 235, 512, 285);
  ctx.bezierCurveTo(340, 345, 220, 255, 0, 305);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Subtle horizontal brushed aluminum lines
  ctx.fillStyle = "rgba(255,255,255,0.04)";
  for (let y = 0; y < 1024; y += 6) {
    ctx.fillRect(0, y, 1024, 1);
  }

  // Helper to paint BOTH sides of the wrap (x = 256 front, x = 768 back)
  const paintFace = (centerX: number) => {
    ctx.save();
    ctx.translate(centerX, 0);

    // Top geometric starburst spark mark
    ctx.fillStyle = "#0F3526";
    ctx.beginPath();
    ctx.moveTo(0, 86);
    ctx.lineTo(16, 118);
    ctx.lineTo(48, 134);
    ctx.lineTo(16, 150);
    ctx.lineTo(0, 182);
    ctx.lineTo(-16, 150);
    ctx.lineTo(-48, 134);
    ctx.lineTo(-16, 118);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#FFE436";
    ctx.beginPath();
    ctx.moveTo(0, 100);
    ctx.lineTo(10, 124);
    ctx.lineTo(34, 134);
    ctx.lineTo(10, 144);
    ctx.lineTo(0, 168);
    ctx.lineTo(-10, 144);
    ctx.lineTo(-34, 134);
    ctx.lineTo(-10, 124);
    ctx.closePath();
    ctx.fill();

    // Tilted playful sticker pill badge
    ctx.save();
    ctx.translate(0, 212);
    ctx.rotate(-0.04);
    ctx.fillStyle = "#0F3526";
    ctx.beginPath();
    ctx.roundRect(-132, -21, 264, 42, 21);
    ctx.fill();
    ctx.strokeStyle = "#FFF9EE";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#FFE436";
    ctx.font = "800 18px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(product.theme.badgeText, 0, 1);
    ctx.restore();

    // Oversized funky VYORA brand wordmark with crisp forest shadow
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "800 112px 'Syne', 'Space Grotesk', system-ui, sans-serif";
    ctx.fillStyle = "#0F3526";
    ctx.fillText("VYORA", 6, 412);
    ctx.fillStyle = "#FFF9EE";
    ctx.fillText("VYORA", 0, 405);

    // Bold funky pill divider
    ctx.fillStyle = "#FFE436";
    ctx.beginPath();
    ctx.roundRect(-118, 464, 236, 12, 6);
    ctx.fill();
    ctx.strokeStyle = "#0F3526";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Flavor name bold & playful
    ctx.font = "800 54px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillStyle = "#0F3526";
    ctx.fillText(product.shortName.toUpperCase(), 4, 540);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(product.shortName.toUpperCase(), 0, 536);

    // Flavor notes
    ctx.fillStyle = "#FFF9EE";
    ctx.font = "700 22px 'Inter', system-ui, sans-serif";
    ctx.fillText(product.flavorNotes.slice(0, 2).join("  ★  ").toUpperCase(), 0, 598);

    // Deep forest green info sticker band near bottom
    ctx.fillStyle = "#0F3526";
    ctx.beginPath();
    ctx.roundRect(-172, 694, 344, 102, 24);
    ctx.fill();

    ctx.strokeStyle = "#FFE436";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Three micro-spec columns
    const specs = [
      { top: `${product.caffeineMg}MG`, sub: "CAFFEINE" },
      { top: `${product.sugarGrams}G`, sub: "SUGAR" },
      { top: `${product.calories}`, sub: "KCAL" },
    ];
    specs.forEach((spec, idx) => {
      const sx = (idx - 1) * 106;
      ctx.fillStyle = "#C8FF2E";
      ctx.font = "800 29px 'Space Grotesk', system-ui, sans-serif";
      ctx.fillText(spec.top, sx, 734);
      ctx.fillStyle = "#FFF9EE";
      ctx.font = "700 13px 'Inter', system-ui, sans-serif";
      ctx.fillText(spec.sub, sx, 766);
    });

    // Bottom legal/volume line
    ctx.fillStyle = "#FFF9EE";
    ctx.font = "800 20px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillText(`GOOD ENERGY · GREAT VIBES · ${product.volumeMl} ML`, 0, 868);

    ctx.restore();
  };

  paintFace(256);
  paintFace(768);

  // Subtle metallic edge bands top & bottom
  const topTrim = ctx.createLinearGradient(0, 0, 0, 42);
  topTrim.addColorStop(0, "rgba(255,255,255,0.55)");
  topTrim.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = topTrim;
  ctx.fillRect(0, 0, 1024, 42);

  const botTrim = ctx.createLinearGradient(0, 960, 0, 1024);
  botTrim.addColorStop(0, "rgba(0,0,0,0)");
  botTrim.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = botTrim;
  ctx.fillRect(0, 960, 1024, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.wrapS = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates deterministic water condensation droplets clinging to the metallic can.
 */
function createDropletPositions(count = 64) {
  const droplets: { angle: number; y: number; size: number }[] = [];
  for (let i = 0; i < count; i++) {
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const r1 = seed - Math.floor(seed);
    const seed2 = Math.sin(i * 78.233) * 19341.123;
    const r2 = seed2 - Math.floor(seed2);
    const seed3 = Math.sin(i * 45.164) * 28471.719;
    const r3 = seed3 - Math.floor(seed3);

    droplets.push({
      angle: r1 * Math.PI * 2,
      y: -1.1 + r2 * 2.2,
      size: 0.018 + r3 * 0.032,
    });
  }
  return droplets;
}

export function BeverageCan3D({
  product,
  scale = 1,
  showOrbits = true,
  spinSpeed = 0.35,
  pointerTilt = true,
  isInteracting = false,
}: BeverageCan3DProps) {
  const groupRef = useRef<THREE.Group>(null);
  const orbitsRef = useRef<THREE.Group>(null);

  const labelTexture = useMemo(() => createCanLabelTexture(product), [product]);

  useEffect(() => {
    return () => {
      labelTexture.dispose();
    };
  }, [labelTexture]);

  // Lathe geometry for realistic 330ml slim can silhouette
  const { bodyGeo, topMetalGeo, bottomMetalGeo, lidRingGeo } = useMemo(() => {
    // Sleek main cylinder body
    const bGeo = new THREE.CylinderGeometry(0.86, 0.86, 2.75, 64, 1, true);

    // Tapered metallic top shoulder & rim
    const topPts = [
      new THREE.Vector2(0.86, 1.375),
      new THREE.Vector2(0.855, 1.44),
      new THREE.Vector2(0.76, 1.62),
      new THREE.Vector2(0.72, 1.72),
      new THREE.Vector2(0.76, 1.77),
      new THREE.Vector2(0.72, 1.81),
      new THREE.Vector2(0.67, 1.76),
      new THREE.Vector2(0.67, 1.69),
      new THREE.Vector2(0.0, 1.69),
    ];
    const tGeo = new THREE.LatheGeometry(topPts, 64);

    // Tapered metallic bottom rim
    const botPts = [
      new THREE.Vector2(0.0, -1.62),
      new THREE.Vector2(0.58, -1.62),
      new THREE.Vector2(0.68, -1.7),
      new THREE.Vector2(0.73, -1.69),
      new THREE.Vector2(0.77, -1.61),
      new THREE.Vector2(0.86, -1.375),
    ];
    const btGeo = new THREE.LatheGeometry(botPts, 64);

    // Subtle rim ring around top lid
    const lGeo = new THREE.TorusGeometry(0.715, 0.032, 16, 64);

    return { bodyGeo: bGeo, topMetalGeo: tGeo, bottomMetalGeo: btGeo, lidRingGeo: lGeo };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      topMetalGeo.dispose();
      bottomMetalGeo.dispose();
      lidRingGeo.dispose();
    };
  }, [bodyGeo, topMetalGeo, bottomMetalGeo, lidRingGeo]);

  const droplets = useMemo(() => createDropletPositions(58), []);

  // Orbiting ingredient accents tightened symmetrically around the slim can
  const orbiters = useMemo(
    () => [
      { pos: [1.38, 0.65, 0.3] as [number, number, number], size: 0.17, kind: "ring" },
      { pos: [-1.38, -0.45, 0.42] as [number, number, number], size: 0.13, kind: "sphere" },
      { pos: [1.28, -0.82, -0.22] as [number, number, number], size: 0.12, kind: "octa" },
      { pos: [-1.28, 0.88, -0.32] as [number, number, number], size: 0.14, kind: "octa" },
      { pos: [0.58, 1.48, -0.75] as [number, number, number], size: 0.1, kind: "sphere" },
      { pos: [-0.68, -1.28, 0.35] as [number, number, number], size: 0.12, kind: "ring" },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      // Gentle floating bob (OrbitControls handles smooth Y-axis rotation & pauses on drag!)
      groupRef.current.position.y = Math.sin(t * 1.15) * (spinSpeed > 0 ? 0.08 : 0);

      if (pointerTilt && !isInteracting) {
        const targetX = THREE.MathUtils.clamp(-state.pointer.y * 0.14, -0.16, 0.16);
        const targetZ = THREE.MathUtils.clamp(-state.pointer.x * 0.08, -0.1, 0.1);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          targetX + 0.04,
          delta * 3.2
        );
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
          groupRef.current.rotation.z,
          targetZ - 0.04,
          delta * 3.2
        );
      } else {
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          0.02,
          delta * 4
        );
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
          groupRef.current.rotation.z,
          0,
          delta * 4
        );
      }
    }

    if (orbitsRef.current && spinSpeed > 0) {
      orbitsRef.current.rotation.y = -t * 0.28;
      orbitsRef.current.rotation.x = Math.sin(t * 0.34) * 0.08;
    }
  });

  return (
    <group scale={scale} position={[0, -0.04, 0]}>
      <group ref={groupRef}>
        {/* Main printed aluminum body */}
        <mesh geometry={bodyGeo} castShadow receiveShadow rotation={[0, -Math.PI * 0.5, 0]}>
          <meshStandardMaterial
            map={labelTexture}
            metalness={0.58}
            roughness={0.22}
            envMapIntensity={1.25}
          />
        </mesh>

        {/* Brushed aluminum top shoulder */}
        <mesh geometry={topMetalGeo} castShadow>
          <meshStandardMaterial
            color="#e2e8f0"
            metalness={0.94}
            roughness={0.18}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Rolled top lid lip */}
        <mesh geometry={lidRingGeo} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.78, 0]}>
          <meshStandardMaterial color="#f8fafc" metalness={0.96} roughness={0.14} />
        </mesh>

        {/* Pull tab assembly */}
        <group position={[0, 1.72, 0.18]}>
          <mesh position={[0, 0.015, -0.1]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.09, 0.15, 24]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={0.95}
              roughness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0, 0.02, 0.09]} castShadow>
            <boxGeometry args={[0.18, 0.025, 0.28]} />
            <meshStandardMaterial color="#f1f5f9" metalness={0.96} roughness={0.18} />
          </mesh>
          {/* Colored anodized rivet matching flavor! */}
          <mesh position={[0, 0.035, 0.02]}>
            <cylinderGeometry args={[0.045, 0.045, 0.03, 20]} />
            <meshStandardMaterial
              color={product.theme.primary}
              metalness={0.75}
              roughness={0.2}
              emissive={product.theme.primary}
              emissiveIntensity={0.25}
            />
          </mesh>
        </group>

        {/* Brushed aluminum bottom rim */}
        <mesh geometry={bottomMetalGeo} receiveShadow>
          <meshStandardMaterial color="#d8dee6" metalness={0.92} roughness={0.22} />
        </mesh>

        {/* Chilled condensation droplets */}
        {droplets.map((d, i) => (
          <mesh
            key={i}
            position={[
              Math.cos(d.angle) * 0.865,
              d.y,
              Math.sin(d.angle) * 0.865,
            ]}
          >
            <sphereGeometry args={[d.size, 10, 10]} />
            <meshPhysicalMaterial
              color="#ffffff"
              transparent
              opacity={0.72}
              roughness={0.05}
              metalness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>
        ))}
      </group>

      {/* Orbiting futuristic botanical accents */}
      {showOrbits && (
        <group ref={orbitsRef}>
          {orbiters.map((orb, idx) => (
            <mesh
              key={idx}
              position={orb.pos}
              rotation={[idx * 0.7, idx * 1.1, idx * 0.4]}
            >
              {orb.kind === "ring" && (
                <torusGeometry args={[orb.size, orb.size * 0.24, 16, 36]} />
              )}
              {orb.kind === "sphere" && (
                <sphereGeometry args={[orb.size, 24, 24]} />
              )}
              {orb.kind === "octa" && (
                <octahedronGeometry args={[orb.size, 0]} />
              )}
              <meshStandardMaterial
                color={idx % 2 === 0 ? product.theme.primary : product.theme.secondary}
                emissive={idx % 2 === 0 ? product.theme.primary : product.theme.secondary}
                emissiveIntensity={0.45}
                metalness={0.65}
                roughness={0.18}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
