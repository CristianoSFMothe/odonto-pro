export const convertRealToCents = (amount: string) => {
  // Aceita valores como "R$ 1.234,56", "1234,56" e "123456".
  const digits = amount.replace(/\D/g, "");

  if (!digits) {
    return 0;
  }

  return Number(digits);
};
