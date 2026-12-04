import { lazy } from "react";

// Vite lazy chunking provides the same client-only boundary as the Next route in the spec.
export const BuildingExplorerScreen = lazy(() => import("../../components/building/building-explorer").then((module) => ({ default: module.BuildingExplorer })));
