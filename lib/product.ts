export const PRODUCT = {
  id: "creative-canvas-handmade-painting",
  name: "Creative Canvas Handmade Painting",
  shortName: "Creative Canvas",
  price: 20000,
  discountPercent: 5,
  salePrice: 19000,
  currency: "NPR",
  deliveryText: "Delivery charge is confirmed according to your location",
} as const;

export const formatPrice = (amount: number) =>
  `Rs ${new Intl.NumberFormat("en-NP", { maximumFractionDigits: 0 }).format(amount)}`;

export const PRODUCT_VIEWS = [
  { id: "village", label: "Mountain village painting", position: "0% 0%" },
  { id: "sunset", label: "Sunset mountain painting", position: "100% 0%" },
  { id: "snow", label: "Snow mountain painting", position: "0% 100%" },
  { id: "hillside", label: "Hillside village painting", position: "100% 100%" },
] as const;
