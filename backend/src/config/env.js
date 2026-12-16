// Единственное место, где читаем process.env.
// Переменные окружения всегда строки, поэтому порт превращаем в число.
export const env = {
  port: Number(process.env.PORT) || 5000,
};
