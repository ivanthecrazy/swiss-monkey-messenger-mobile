import { Capacitor } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { FileTransfer } from "@capacitor/file-transfer";

// Download on the Files page saves the file to the phone (Figma "F2b · File downloaded"),
// into the app's Documents folder. On iOS that folder is the app's own in the Files app
// (On My iPhone › Swiss Monkey, from Info.plist's UIFileSharingEnabled and
// LSSupportsOpeningDocumentsInPlace); on Android it is the shared Documents folder (Android
// 10 and older need the storage permission and legacy storage, in the manifest).
// Resolves to where the file went, which the page names in its toast. `onProgress` gets the
// share downloaded so far (0–1) while it runs.

type SavableFile = { name: string; download_url?: string; url?: string; size?: number };
type SaveOptions = { onProgress?: (fraction: number) => void };

// The downloads running now, by URL. Progress events name the URL they belong to; with one
// download running, any event is its own (a redirect may change the URL the event carries).
type Report = (bytes: number, total: number | null) => void;
const running = new Map<string, Report>();
let listening = false;

const listen = async () => {
  if (listening) return;
  listening = true;
  await FileTransfer.addListener("progress", (p) => {
    if (p.type !== "download") return;
    const report = running.get(p.url) ?? (running.size === 1 ? [...running.values()][0] : undefined);
    report?.(p.bytes, p.lengthComputable && p.contentLength > 0 ? p.contentLength : null);
  });
};

// Only in the native app: the web build has nowhere to save to, so its Files page opens
// the link instead.
export const canSaveFiles = () => Capacitor.isNativePlatform();

const locationLabel = () => (Capacitor.getPlatform() === "ios" ? "Files" : "Documents");

// A name that's free in Documents: "Report.pdf", then "Report (1).pdf", "Report (2).pdf"…
const freeName = async (name: string) => {
  const safe = name.replace(/[/\\:*?"<>|]+/g, "_").trim() || "file";
  const dot = safe.lastIndexOf(".");
  const stem = dot > 0 ? safe.slice(0, dot) : safe;
  const ext = dot > 0 ? safe.slice(dot) : "";
  for (let n = 0; n < 100; n += 1) {
    const candidate = n === 0 ? safe : `${stem} (${n})${ext}`;
    try {
      await Filesystem.stat({ path: candidate, directory: Directory.Documents });
    } catch {
      return candidate; // nothing there yet
    }
  }
  return `${stem} (${Date.now()})${ext}`;
};

export const saveFile = async (file: SavableFile, { onProgress }: SaveOptions = {}): Promise<string> => {
  const url = file.download_url || file.url;
  if (!url) throw new Error("This file has no link");
  if (Capacitor.getPlatform() === "android") {
    // Android 10 and older ask for storage access first; newer versions need none.
    const { publicStorage } = await Filesystem.checkPermissions();
    if (publicStorage !== "granted") {
      const asked = await Filesystem.requestPermissions();
      if (asked.publicStorage !== "granted") throw new Error("Storage permission denied");
    }
  }
  const path = await freeName(file.name);
  const { uri } = await Filesystem.getUri({ path, directory: Directory.Documents });
  // Without a length from the server, measure against the size the file list gave.
  running.set(url, (bytes, total) => {
    const length = total ?? file.size;
    if (length) onProgress?.(Math.min(bytes / length, 1));
  });
  try {
    if (onProgress) await listen();
    await FileTransfer.downloadFile({ url, path: uri, progress: Boolean(onProgress) });
  } finally {
    running.delete(url);
  }
  return locationLabel();
};

// A file the app already holds (a receipt's PDF, fetched with the app's token) saved into the
// same Documents folder. Resolves to where it went, as saveFile does.
const base64Of = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(blob);
});

export const saveBlob = async ({ name, blob }: { name: string; blob: Blob }): Promise<string> => {
  if (Capacitor.getPlatform() === "android") {
    const { publicStorage } = await Filesystem.checkPermissions();
    if (publicStorage !== "granted") {
      const asked = await Filesystem.requestPermissions();
      if (asked.publicStorage !== "granted") throw new Error("Storage permission denied");
    }
  }
  const path = await freeName(name);
  await Filesystem.writeFile({ path, data: await base64Of(blob), directory: Directory.Documents });
  return locationLabel();
};
