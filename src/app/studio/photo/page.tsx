import React, { Suspense } from "react";
import { PhotoStudioEditor } from "@/components/studio/PhotoStudioEditor";

export default function PhotoStudioPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF9EE]" />}>
      <PhotoStudioEditor />
    </Suspense>
  );
}
