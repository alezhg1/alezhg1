/// <reference types="vite/client" />

declare module 'virtual:project-assets' {
  export interface ProjectFolderAssets {
    preview: string | null;
    images: string[];
  }
  const manifest: Record<string, ProjectFolderAssets>;
  export default manifest;
}
