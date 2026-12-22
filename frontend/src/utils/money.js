export const inr = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n || 0);
export const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
// Same rule as the backend: spare paise go to the first participants.
export const split = (amount, n) => {
  const total = Math.round(amount * 100) || 0;
  return Array.from({ length: n }, (_, i) => (Math.floor(total / n) + (i < total % n ? 1 : 0)) / 100);
};
export const sum = (list, pick) => list.reduce((t, x) => t + Math.round(pick(x) * 100), 0) / 100;
