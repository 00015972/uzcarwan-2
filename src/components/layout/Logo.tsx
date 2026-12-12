import Image from "next/image";

import logo from "@/assets/brand/uzcarwan-logo.jpg";
import { BRAND } from "@/config/store";

/**
 * The UZCARWAN logo (camel caravan over a dune, the blue house, the
 * wordmark). The artwork is a JPG on white: on white it sits as it is; on the
 * sand surfaces pass `blend` so its white background multiplies away.
 */
export function Logo({
  height,
  blend = false,
  priority = false,
  className,
  decorative = false,
}: {
  /** Rendered height in px; the width follows the artwork (≈2.08 : 1). */
  height: number;
  blend?: boolean;
  priority?: boolean;
  className?: string;
  /** True when a surrounding link or heading already names the brand. */
  decorative?: boolean;
}) {
  const width = Math.round((height * logo.width) / logo.height);
  return (
    <Image
      src={logo}
      alt={decorative ? "" : `${BRAND.name}: ${BRAND.tagline}`}
      width={width}
      height={height}
      sizes={`${width}px`}
      priority={priority}
      className={className}
      // The JPG's "white" is slightly grey: lift it to pure white so multiply leaves no box.
      style={blend ? { mixBlendMode: "multiply", filter: "brightness(1.04) contrast(1.04)" } : undefined}
    />
  );
}
