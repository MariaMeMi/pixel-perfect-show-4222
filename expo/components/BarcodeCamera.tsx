import { useRef } from "react";
import { View } from "react-native";

import { hairline, radius, useThemeColors } from "@/lib/theme";

/**
 * The live camera that reads a product barcode. Render it only when `barcodeCameraAvailable` is true and camera
 * access was granted: the camera module is native and is loaded here, not at the top of a screen.
 */
export function BarcodeCamera({ onRead }: { onRead: (code: string) => void }) {
  const c = useThemeColors();
  const { CameraView } = require("expo-camera") as typeof import("expo-camera");
  const done = useRef(false);

  return (
    <View
      accessibilityLabel="Camera, point it at the barcode"
      style={{ width: "100%", aspectRatio: 4 / 3, borderRadius: radius.hero, overflow: "hidden", borderWidth: hairline, borderColor: c.border, backgroundColor: c.muted }}
    >
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["ean13", "ean8", "upc_a", "upc_e"] }}
        onBarcodeScanned={({ data }) => {
          // The camera reports the same barcode many times a second; the first reading is enough.
          if (done.current) return;
          done.current = true;
          onRead(data);
        }}
      />
    </View>
  );
}

/** Asks for camera access the moment the person chooses to scan a barcode. */
export async function askForBarcodeCamera(): Promise<boolean> {
  const { Camera } = require("expo-camera") as typeof import("expo-camera");
  try {
    const permission = await Camera.requestCameraPermissionsAsync();
    return permission.granted;
  } catch {
    return false;
  }
}
