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
}

/**
 * Generates a crisp 1024x1024 procedural aluminum label texture unique to each flavor.
 */
function createCanLabelTexture(product: Product): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Base metallic gradient across vertical axis
  const bgGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  bgGrad.addColorStop(0, product.theme.canBodyTop);
  bgGrad.addColorStop(0.55, product.theme.canBodyBottom);
  bgGrad.addColorStop(1, product.theme.surface);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Diagonal dynamic band sweep (front + back wrap seamlessly)
  ctx.save();
  ctx.fillStyle = product.theme.canStripe;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.bezierCurveTo(256, 460, 512, 760, 768, 560);
  ctx.bezierCurveTo(896, 460, 960, 520, 1024, 620);
  ctx.lineTo(1024, 1024);
  ctx.lineTo(0, 1024);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Secondary luminous ribbon
  ctx.save();
  const ribbonGrad = ctx.createLinearGradient(0, 0, 1024, 0);
  ribbonGrad.addColorStop(0, "rgba(255,255,255,0.08)");
  ribbonGrad.addColorStop(0.25, "rgba(255,255,255,0.28)");
  ribbonGrad.addColorStop(0.5, "rgba(255,255,255,0.05)");
  ribbonGrad.addColorStop(0.75, "rgba(255,255,255,0.28)");
  ribbonGrad.addColorStop(1, "rgba(255,255,255,0.08)");
  ctx.fillStyle = ribbonGrad;
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.bezierCurveTo(260, 190, 512, 390, 768, 220);
  ctx.bezierCurveTo(900, 150, 960, 210, 1024, 290);
  ctx.lineTo(1024, 340);
  ctx.bezierCurveTo(960, 260, 900, 200, 768, 270);
  ctx.bezierCurveTo(512, 440, 260, 240, 0, 340);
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

    // Top geometric spark mark
    ctx.fillStyle = product.theme.canStripe;
    ctx.beginPath();
    ctx.moveTo(0, 92);
    ctx.lineTo(14, 122);
    ctx.lineTo(44, 136);
    ctx.lineTo(14, 150);
    ctx.lineTo(0, 180);
    ctx.lineTo(-14, 150);
    ctx.lineTo(-44, 136);
    ctx.lineTo(-14, 122);
    ctx.closePath();
    ctx.fill();

    // Small uppercase brand pill
    ctx.fillStyle = product.theme.canStripe;
    const pillW = 240;
    const pillH = 38;
    ctx.beginPath();
    ctx.roundRect(-pillW / 2, 202, pillW, pillH, 19);
    ctx.fill();

    ctx.fillStyle = product.theme.primary;
    ctx.font = "700 18px 'Space Grotesk', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(product.theme.badgeText, 0, 221);

    // Oversized futuristic VYORA brand wordmark
    ctx.fillStyle = product.theme.canStripe;
    ctx.font = "800 108px 'Syne', 'Space Grotesk', system-ui, sans-serif";
    ctx.fillText("VYORA", 0, 405);

    // Thin accent divider
    ctx.fillStyle = product.theme.canStripe;
    ctx.fillRect(-130, 466, 260, 4);

    // Flavor name bold
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 48px 'Space Grotesk', system-ui, sans-serif";
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 18;
    ctx.fillText(product.shortName.toUpperCase(), 0, 540);
    ctx.shadowBlur = 0;

    // Flavor notes
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "600 22px 'Inter', system-ui, sans-serif";
    ctx.fillText(product.flavorNotes.slice(0, 2).join("  •  ").toUpperCase(), 0, 598);

    // Dark info badge band near bottom
    ctx.fillStyle = "rgba(5, 7, 11, 0.72)";
    ctx.beginPath();
    ctx.roundRect(-168, 700, 336, 98, 22);
    ctx.fill();

    ctx.strokeStyle = product.theme.primary;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Three micro-spec columns
    const specs = [
      { top: `${product.caffeineMg}MG`, sub: "CAFFEINE" },
      { top: `${product.sugarGrams}G`, sub: "SUGAR" },
      { top: `${product.calories}`, sub: "KCAL" },
    ];
    specs.forEach((spec, idx) => {
      const sx = (idx - 1) * 104;
      ctx.fillStyle = product.theme.primary;
      ctx.font = "800 28px 'Space Grotesk', system-ui, sans-serif";
      ctx.fillText(spec.top, sx, 738);
      ctx.fillStyle = "rgba(255,255,255,0.72)";
      ctx.font = "600 13px 'Inter', system-ui, sans-serif";
      ctx.fillText(spec.sub, sx, 768);
    });

    // Bottom legal/volume line
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "700 20px 'Space Grotesk', system-ui, sans-serif";
    ctx.fillText(`SPARKLING BOTANICAL ENERGY  ·  ${product.volumeMl} ML`, 0, 868);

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
      // Smooth continuous spin + balanced hover bob centered cleanly in frame
      groupRef.current.rotation.y += delta * spinSpeed;
      groupRef.current.position.y = Math.sin(t * 1.15) * 0.08;

      if (pointerTilt) {
        const targetX = THREE.MathUtils.clamp(-state.pointer.y * 0.18, -0.2, 0.2);
        const targetZ = THREE.MathUtils.clamp(-state.pointer.x * 0.1, -0.14, 0.14);
        groupRef.current.rotation.x = THREE.MathUtils.lerp(
          groupRef.current.rotation.x,
          targetX + 0.05,
          delta * 3.5
        );
        groupRef.current.rotation.z = THREE.MathUtils.lerp(
          groupRef.current.rotation.z,
          targetZ - 0.06,
          delta * 3.5
        );
      } else {
        groupRef.current.rotation.x = 0.04;
        groupRef.current.rotation.z = 0;
      }
    }

    if (orbitsRef.current) {
      orbitsRef.current.rotation.y = -t * 0.26;
      orbitsRef.current.rotation.x = Math.sin(t * 0.32) * 0.08;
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
