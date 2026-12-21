import { requireOptionalNativeModule } from "expo";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

// The camera module is native: a phone shell built before it was added does not have it yet.
const hasPicker = Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") != null;

export const cameraAvailable = hasPicker;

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
