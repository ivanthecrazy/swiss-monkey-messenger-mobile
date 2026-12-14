import { Capacitor } from "@capacitor/core";
import { Camera, MediaType, MediaTypeSelection, type MediaResult } from "@capacitor/camera";

// The chat composer's "Photo Library" (messenger-core's attach sheet, Figma "C14 · Attach
// menu"): the system photo picker, photos and videos, several at once. A web view's file
// input can't open the library directly — iOS puts its own menu in front — so the native
// picker does it. Undefined in a browser (`npm run dev`), where core falls back to the
// file input.

const EXTENSIONS: Record<string, string> = { jpeg: "jpg", quicktime: "mov" };

const toFile = async (result: MediaResult, index: number): Promise<File> => {
  if (!result.webPath) throw new Error("The picked item has no path");
  const blob = await (await fetch(result.webPath)).blob();
  const fromUri = result.uri?.split("/").pop()?.split("?")[0];
  const format = result.metadata?.format || blob.type.split("/")[1] || (result.type === MediaType.Video ? "mp4" : "jpg");
  const name = fromUri && fromUri.includes(".")
    ? fromUri
    : `${result.type === MediaType.Video ? "video" : "photo"}-${Date.now()}-${index + 1}.${EXTENSIONS[format] || format}`;
  return new File([blob], name, { type: blob.type });
};

export const pickFromLibrary = Capacitor.isNativePlatform()
  ? async (): Promise<File[]> => {
    const { results } = await Camera.chooseFromGallery({
      mediaType: MediaTypeSelection.All,
      allowMultipleSelection: true,
      includeMetadata: true,
    });
    return Promise.all(results.map(toFile));
  }
  : undefined;
