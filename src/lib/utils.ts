import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format an amount in Indian Rupees (₹)
 * Examples: 149 -> ₹149, 1499.5 -> ₹1,499.50
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

/**
 * Calculate amount and percentage saved between MRP and Selling Price
 */
export function calculateSavings(originalPrice: number, sellingPrice: number) {
  const diff = Math.max(0, originalPrice - sellingPrice);
  const percentage = originalPrice > 0 ? Math.round((diff / originalPrice) * 100) : 0;
  return {
    savedAmount: diff,
    percentage,
  };
}

/**
 * Format timestamp in Asia/Kolkata (IST)
 */
export function formatISTDate(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/**
 * Generate a friendly human-readable order number e.g. FB-2026-98421
 */
export function generateOrderNumber(): string {
  const random = Math.floor(10000 + Math.random() * 90000);
  const datePart = new Date().toISOString().slice(2, 7).replace('-', '');
  return `FB-${datePart}-${random}`;
}
