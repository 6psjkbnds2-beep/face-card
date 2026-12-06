import { Suspense } from "react";
import { FaceCardApp } from "@/components/FaceCardApp";

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#09090B]" />}>
      <FaceCardApp />
    </Suspense>
  );
}
