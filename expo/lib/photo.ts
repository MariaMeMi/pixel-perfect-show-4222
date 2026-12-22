import { requireOptionalNativeModule } from "expo";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

// The camera module is native: a phone shell built before it was added does not have it yet.
const hasPicker = Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") != null;

export const cameraAvailable = hasPicker;

// Shrinks the selfie before it is sent; native too, so an older phone shell may lack it.
const hasResizer = Platform.OS === "web" || requireOptionalNativeModule("ExpoImageManipulator") != null;

/** True when this version of the app can take and send a selfie for a skin scan. */
export const scanCameraAvailable = hasPicker && hasResizer;

export type PhotoResult =
  | { status: "taken"; photo: string }
  | { status: "cancelled" }
  | { status: "denied" }
  | { status: "unavailable" };

/** Opens the camera and keeps the photo on this phone only. Returns the value to store with the check-in. */
export async function takeSkinPhoto(): Promise<PhotoResult> {
  if (!hasPicker) return { status: "unavailable" };
  const ImagePicker = require("expo-image-picker") as typeof import("expo-image-picker");
  try {
    if (Platform.OS !== "web") {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return { status: "denied" };
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      cameraType: ImagePicker.CameraType.front,
      quality: 0.7,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (!asset) return { status: "cancelled" };
    if (Platform.OS === "web") return { status: "taken", photo: asset.uri };
    // The camera's file is temporary: copy it into the app's own folder and remember only its name.
    const name = `skin-${Date.now()}.jpg`;
    new File(asset.uri).copy(new File(Paths.document, name));
    return { status: "taken", photo: name };
  } catch {
    return { status: "unavailable" };
  }
}

/** The address an image view can show for a stored photo. */
export function photoUri(photo: string): string {
  if (Platform.OS === "web" || /^(data|blob|https?|file):/.test(photo)) return photo;
  return new File(Paths.document, photo).uri;
}

/** Removes a photo that no check-in uses any more. */
export function removePhoto(photo: string | undefined) {
  if (!photo || Platform.OS === "web" || /^(data|blob|https?|file):/.test(photo)) return;
  try {
    const file = new File(Paths.document, photo);
    if (file.exists) file.delete();
  } catch {
    // Already gone.
  }
}

export type ScanPhotoResult =
  | { status: "taken"; /** The small copy that is sent to be read. */ dataUrl: string; /** The copy kept on this phone. */ photo?: string }
  | { status: "cancelled" }
  | { status: "denied" }
  | { status: "unavailable" };

/** Takes a selfie for a skin scan and shrinks it, so it sends quickly. */
export function takeScanPhoto(): Promise<ScanPhotoResult> {
  return takeSmallPhoto({ front: true, width: 1024, keep: true });
}

/** Photographs a product's ingredient list with the back camera. The photo is sent to be read and not kept. */
export function takeLabelPhoto(): Promise<ScanPhotoResult> {
  return takeSmallPhoto({ front: false, width: 1400, keep: false });
}

async function takeSmallPhoto({ front, width, keep }: { front: boolean; width: number; keep: boolean }): Promise<ScanPhotoResult> {
  if (!scanCameraAvailable) return { status: "unavailable" };
  const ImagePicker = require("expo-image-picker") as typeof import("expo-image-picker");
  const Resizer = require("expo-image-manipulator") as typeof import("expo-image-manipulator");
  try {
    if (Platform.OS !== "web") {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) return { status: "denied" };
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      cameraType: front ? ImagePicker.CameraType.front : ImagePicker.CameraType.back,
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (!asset) return { status: "cancelled" };
    const small = await Resizer.manipulateAsync(asset.uri, [{ resize: { width } }], {
      compress: 0.6,
      format: Resizer.SaveFormat.JPEG,
      base64: true,
    });
    if (!small.base64) return { status: "unavailable" };
    const dataUrl = `data:image/jpeg;base64,${small.base64.replace(/^data:image\/\w+;base64,/, "")}`;
    if (Platform.OS === "web" || !keep) return { status: "taken", dataUrl };
    const name = `scan-${Date.now()}.jpg`;
    new File(small.uri).copy(new File(Paths.document, name));
    return { status: "taken", dataUrl, photo: name };
  } catch {
    return { status: "unavailable" };
  }
}

// The live barcode camera is native too, and Quick view has no barcode reader: there people type the number.
export const barcodeCameraAvailable = Platform.OS !== "web" && requireOptionalNativeModule("ExpoCamera") != null;
