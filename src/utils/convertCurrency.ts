export const convertRealToCents = (amount: string) => {
  const digits = amount.replace(/\D/g, "");

  if (!digits) {
    return 0;
  }

  return Number(digits);
};
