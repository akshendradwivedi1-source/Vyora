"use client";

import React, { Component, Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, Sparkles } from "@react-three/drei";
import { BeverageCan3D } from "@/components/3d/BeverageCan3D";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import type { Product } from "@/types";

interface CanCanvasProps {
  product: Product;
  className?: string;
  interactive?: boolean;
  showOrbits?: boolean;
  showSparkles?: boolean;
  canScale?: number;
  spinSpeed?: number;
  fallbackSize?: "sm" | "md" | "lg";
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function CanCanvas({
  product,
  className = "h-[420px] w-full sm:h-[520px]",
  interactive = true,
  showOrbits = true,
  showSparkles = true,
  canScale = 0.88,
  spinSpeed = 0.35,
  fallbackSize = "lg",
}: CanCanvasProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    setIsMobile(window.innerWidth < 768);
  }, []);

  const fallback = <CanFallback2D product={product} size={fallbackSize} />;

  if (!webglReady) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        {fallback}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <CanvasErrorBoundary fallback={<div className="flex h-full items-center justify-center">{fallback}</div>}>
        <Suspense fallback={<div className="flex h-full items-center justify-center">{fallback}</div>}>
          <Canvas
            dpr={isMobile ? [1, 1.35] : [1, 1.85]}
            camera={{ position: [0, 0.04, 6.75], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          >
            {/* Studio three-point lighting tinted subtly to flavor */}
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 6, 5]} intensity={2.1} color="#ffffff" />
            <directionalLight
              position={[-5, 2, -2]}
              intensity={1.9}
              color={product.theme.primary}
            />
            <directionalLight
              position={[4, -4, -3]}
              intensity={1.3}
              color={product.theme.secondary}
            />
            <pointLight
              position={[0, 3, 2.5]}
              intensity={1.2}
              color="#ffffff"
              distance={8}
            />

            <Environment preset="city" />

            <BeverageCan3D
              product={product}
              scale={isMobile ? canScale * 0.94 : canScale}
              showOrbits={showOrbits && !isMobile}
              spinSpeed={spinSpeed}
              pointerTilt={interactive}
            />

            {showSparkles && (
              <Sparkles
                count={isMobile ? 16 : 30}
                scale={4.8}
                size={2.3}
                speed={0.38}
                color={product.theme.primary}
                opacity={0.65}
              />
            )}

            <ContactShadows
              position={[0, -1.78, 0]}
              opacity={0.5}
              scale={4.8}
              blur={2.5}
              far={3.8}
              color={product.theme.surfaceDeep}
            />

            {interactive && (
              <OrbitControls
                enablePan={false}
                enableZoom={false}
                minPolarAngle={Math.PI * 0.34}
                maxPolarAngle={Math.PI * 0.66}
                dampingFactor={0.07}
              />
            )}
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
