import { lazy } from "react";

// Vite's lazy chunk is the equivalent of the spec's client-only dynamic route.
export const CadViewerScreen = lazy(() => import("../../components/viewer/cad-viewer").then((module) => ({ default: module.CadViewer })));
