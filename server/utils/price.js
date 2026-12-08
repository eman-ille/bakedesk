
export function calculatePrice(
  basePricePerKg,
  weightKg,
  extras = 0
) {
  if (weightKg <= 0) {
    throw new Error("Weight must be positive");
  }

  return Math.round(
    basePricePerKg * weightKg + extras
  );
}
