import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type CropType = "tomato" | "cucumber";

interface CropContextType {
  crop: CropType;
  setCrop: (crop: CropType) => void;
  isTomato: boolean;
  isCucumber: boolean;
  activeFarmName: string;
}

const CROP_STORAGE_KEY = "@agricare/active-crop:v1";

const CropContext = createContext<CropContextType>({
  crop: "tomato",
  setCrop: () => {},
  isTomato: true,
  isCucumber: false,
  activeFarmName: "Tomato Farm",
});

export function CropProvider({ children }: { children: React.ReactNode }) {
  const [crop, setCropState] = useState<CropType>("tomato");

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(CROP_STORAGE_KEY);
        if (stored === "tomato" || stored === "cucumber") {
          if (isMounted) setCropState(stored);
        }
      } catch (err) {
        console.warn("Could not read saved crop preference:", err);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  const setCrop = (newCrop: CropType) => {
    setCropState(newCrop);
    AsyncStorage.setItem(CROP_STORAGE_KEY, newCrop).catch((err) =>
      console.warn("Could not persist crop selection:", err),
    );
  };

  const activeFarmName = crop === "tomato" ? "Tomato Farm" : "Cucumber Farm";

  return (
    <CropContext.Provider
      value={{
        crop,
        setCrop,
        isTomato: crop === "tomato",
        isCucumber: crop === "cucumber",
        activeFarmName,
      }}
    >
      {children}
    </CropContext.Provider>
  );
}

export function useCrop(): CropContextType {
  return useContext(CropContext);
}
