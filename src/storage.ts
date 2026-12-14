const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), "carro");
if (!fm.fileExists(dir)) fm.createDirectory(dir, true);

export function path(name: string): string {
  return fm.joinPath(dir, name.replace(/[^a-zA-Z0-9.]/g, "_"));
}

export { fm };
