import { notFound } from "next/navigation";

// This route only produces a 404, so there is nothing to navigate to instantly.
export const instant = false;

// Sends unknown paths to the translated `not-found.tsx`.
export default function CatchAllPage() {
  notFound();
}
