import { Brush, PaintRoller, Sparkles, type LucideIcon } from "lucide-react";

import type { PaintKind } from "@/lib/materials/paint";

/** Roller for walls, brush for enamel, a sheen for varnish. */
export const KIND_ICONS: Record<PaintKind, LucideIcon> = {
  emulsion: PaintRoller,
  enamel: Brush,
  varnish: Sparkles,
};
