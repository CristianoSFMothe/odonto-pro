/**
 * Converte um valor em reais (R$) para centavos, removendo os pontos e substituindo a vírgula por um ponto decimal.
 * @param {string} amount - O valor em reais a ser convertido.
 * @returns {number} O valor convertido em centavos.
 *
 * @example
 * convertRealToCents("1.234,56"); // Retorna 123456 cents
 */

export const convertRealToCents = (amount: string) => {
  const numericPrice = parseFloat(amount.replace(/\./g, "").replace(",", "."));
  const priceInCents = Math.round(numericPrice * 100);
  return priceInCents;
};
