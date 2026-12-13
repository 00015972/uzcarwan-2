export function hasCurrencyBalance(balances?: Record<string, number>): boolean {
  return Object.values(balances ?? {}).some((value) => Number(value) > 0);
}
