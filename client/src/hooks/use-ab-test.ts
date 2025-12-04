import { useState, useEffect } from "react";
import { abVariations, type ABVariation } from "@shared/schema";

const STORAGE_KEY = "feedbacklink_ab_variant";

function getRandomVariant(): ABVariation {
  const randomIndex = Math.floor(Math.random() * abVariations.length);
  return abVariations[randomIndex];
}

function getInitialVariant(): ABVariation {
  if (typeof window === 'undefined') {
    return abVariations[0];
  }
  
  try {
    const storedVariantId = localStorage.getItem(STORAGE_KEY);
    if (storedVariantId) {
      const storedVariant = abVariations.find((v) => v.id === storedVariantId);
      if (storedVariant) {
        return storedVariant;
      }
    }
    
    const randomVariant = getRandomVariant();
    localStorage.setItem(STORAGE_KEY, randomVariant.id);
    return randomVariant;
  } catch {
    return getRandomVariant();
  }
}

export function useABTest(): ABVariation {
  const [variant] = useState<ABVariation>(getInitialVariant);

  return variant;
}
