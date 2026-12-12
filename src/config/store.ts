/**
 * The brand shown on the site. The ERP still names the store "Surxon Weber",
 * so the visible name, page titles and logo come from here, not the API.
 */
export const BRAND = {
  name: "UZCARWAN",
  tagline: "Trade · Partnership · Prosperity",
};

/**
 * Shop details the storefront API does not provide. Everything left empty is
 * simply not shown: fill these in when the shop is ready to publish them.
 */
export const STORE_CONTACT = {
  /** Shown in the footer and checkout, e.g. ["+998 90 123 45 67"]. */
  phones: [] as string[],
  /** Where pickup orders are collected, e.g. "Termiz sh., ... ko'chasi 12". */
  address: "",
  /** A landmark for the address, e.g. "Dehqon bozori yonida". */
  landmark: "",
  /** e.g. "Du–Sha 8:00–18:00". */
  hours: "",
  /** Where couriers deliver, e.g. "Termiz va Surxondaryo viloyati". */
  deliveryArea: "",
};

/** Where the map opens at checkout before the customer moves it: Termiz. */
export const MAP_CENTER = { lat: 37.224, lng: 67.2783 };

/** "+998 90 123 45 67" → "tel:+998901234567". */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
