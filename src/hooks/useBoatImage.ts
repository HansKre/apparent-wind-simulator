import { useEffect, useState } from "react";
import boatUrl from "../assets/boat.svg";

/**
 * Loads the boat image. Returns null until loaded (or if loading fails).
 */
export function useBoatImage(): HTMLImageElement | null {
  const [image, setImage] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setImage(img);
    };
    img.onerror = () => {
      console.error("Failed to load boat image");
    };
    img.src = boatUrl;
    return () => {
      cancelled = true;
    };
  }, []);

  return image;
}
