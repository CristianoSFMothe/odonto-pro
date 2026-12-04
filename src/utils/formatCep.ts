// Máscara 00000-000 aplicada enquanto o usuário digita.
export const formatCep = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  return digits.replace(/^(\d{5})(\d)/, "$1-$2");
};
