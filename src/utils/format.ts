export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function calculateMonthlyEMI(price: number, months: number = 12): number {
  if (months <= 0) return price;
  return Math.round(price / months);
}

export function calculateSavingsPercent(price: number, regularPrice: number): number {
  if (!regularPrice || regularPrice <= price) return 0;
  return Math.round(((regularPrice - price) / regularPrice) * 100);
}
