"use client";

import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import { RotateCcw } from "lucide-react";
import { BeverageCan3D } from "@/components/3d/BeverageCan3D";
import { CanFallback2D } from "@/components/3d/CanFallback2D";
import type { Product } from "@/types";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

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
    const gl = (canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | WebGL2RenderingContext | null;
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_lose_context");
    if (ext) ext.loseContext();
    return true;
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  message?: string;
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(err: Error): ErrorBoundaryState {
    return { hasError: true, message: err?.message };
  }

  componentDidCatch(error: Error) {
    console.error("[VYORA 3D Canvas] Rendering error:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function Branded3DLoader({ color }: { color: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-[#0F3526]/20"
        style={{ borderTopColor: color || "#C8FF2E" }}
      />
      <span className="font-heading text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#0F3526]/70">
        Loading 3D Can...
      </span>
    </div>
  );
}

const DEFAULT_CAM_POS: [number, number, number] = [0, 0.08, 6.6];

export function CanCanvas({
  product,
  className = "h-[420px] w-full sm:h-[520px]",
  interactive = true,
  showOrbits = true,
  showSparkles = true,
  canScale = 0.92,
  spinSpeed = 0.35,
  fallbackSize = "lg",
}: CanCanvasProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const resumeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    setIsMobile(window.innerWidth < 768);
    setReducedMotion(
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
    );
    return () => {
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleInteractionStart = useCallback(() => {
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    setIsInteracting(true);
  }, []);

  const handleInteractionEnd = useCallback(() => {
    if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = window.setTimeout(() => {
      setIsInteracting(false);
    }, 2400);
  }, []);

  const handleResetView = useCallback(() => {
    if (!controlsRef.current) return;
    const ctrl = controlsRef.current;
    ctrl.object.position.set(...DEFAULT_CAM_POS);
    ctrl.target.set(0, 0, 0);
    ctrl.update();
    setIsInteracting(false);
  }, []);

  const fallback = <CanFallback2D product={product} size={fallbackSize} />;

  // Show branded loader while detecting WebGL on first hydration tick
  if (webglReady === null) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        <Branded3DLoader color={product.theme.primary} />
      </div>
    );
  }

  // Only fall back to 2D if the browser genuinely lacks WebGL support
  if (webglReady === false) {
    return (
      <div className={`relative flex items-center justify-center ${className}`}>
        {fallback}
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <CanvasErrorBoundary
        fallback={<div className="flex h-full items-center justify-center">{fallback}</div>}
      >
        <Suspense
          fallback={<Branded3DLoader color={product.theme.primary} />}
        >
          <Canvas
            dpr={isMobile ? [1, 1.5] : [1, 2]}
            camera={{ position: DEFAULT_CAM_POS, fov: 37 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              toneMappingExposure: 1.08,
            }}
            shadows
            onCreated={({ gl }) => {
              gl.domElement.addEventListener(
                "webglcontextlost",
                (e) => {
                  e.preventDefault();
                },
                false
              );
            }}
          >
            {/* Studio three-point lighting tinted subtly to flavor */}
            <ambientLight intensity={0.75} />
            <directionalLight
              position={[4.5, 6.5, 5.5]}
              intensity={2.4}
              color="#ffffff"
              castShadow
            />
            <directionalLight
              position={[-5, 2.5, 2]}
              intensity={1.7}
              color={product.theme.primary}
            />
            <directionalLight
              position={[4.5, -3.5, -3]}
              intensity={1.4}
              color={product.theme.secondary}
            />
            <pointLight
              position={[0, 3.2, 3]}
              intensity={1.6}
              color="#ffffff"
              distance={10}
            />

            {/* Procedural offline studio environment (zero external HDRI CDN fetches!) */}
            <Environment resolution={256} frames={1} environmentIntensity={0.85}>
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[0, 6, 4]}
                rotation={[Math.PI / 2.6, 0, 0]}
                scale={[10, 4, 1]}
                color="#ffffff"
              />
              <Lightformer
                form="rect"
                intensity={2.2}
                position={[-6, 1, 2]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[4, 10, 1]}
                color={product.theme.primary}
              />
              <Lightformer
                form="rect"
                intensity={2.0}
                position={[6, 0.5, 2]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[4, 10, 1]}
                color="#FFF9EE"
              />
              <Lightformer
                form="ring"
                intensity={1.4}
                position={[0, -5, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
                scale={10}
                color={product.theme.secondary}
              />
            </Environment>

            <BeverageCan3D
              product={product}
              scale={isMobile ? canScale * 0.94 : canScale}
              showOrbits={showOrbits && !isMobile}
              spinSpeed={reducedMotion ? 0 : spinSpeed}
              pointerTilt={interactive && !isInteracting && !reducedMotion}
              isInteracting={isInteracting}
            />

            {showSparkles && !reducedMotion && (
              <Sparkles
                count={isMobile ? 16 : 30}
                scale={4.8}
                size={2.3}
                speed={0.35}
                color={product.theme.primary}
                opacity={0.7}
              />
            )}

            <ContactShadows
              position={[0, -1.82, 0]}
              opacity={0.48}
              scale={5}
              blur={2.4}
              far={3.8}
              color="#0F3526"
            />

            {interactive && (
              <OrbitControls
                ref={controlsRef}
                enablePan={false}
                enableZoom
                enableRotate
                zoomSpeed={0.55}
                minDistance={4.8}
                maxDistance={8.6}
                minPolarAngle={Math.PI * 0.28}
                maxPolarAngle={Math.PI * 0.72}
                enableDamping
                dampingFactor={0.07}
                autoRotate={!isInteracting && !reducedMotion}
                autoRotateSpeed={1.8}
                onStart={handleInteractionStart}
                onEnd={handleInteractionEnd}
              />
            )}
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>

      {interactive && (
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset 3D can viewing angle"
          title="Reset View"
          className="absolute right-3 top-3 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0F3526] bg-[#FFF9EE]/90 text-[#0F3526] transition hover:bg-[#FFE436] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
