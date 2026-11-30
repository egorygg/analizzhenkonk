/* Адаптер подготовленной витрины BYTEHARBOR. Читаем литералы как текст. */
function parseByteHarbor(html) {
  const catalog = html.match(/\bconst\s+PRODUCTS\s*=\s*\[([\s\S]*?)^\s*\];/m);
  if (!catalog) throw new Error("В файле не найден каталог PRODUCTS витрины BYTEHARBOR.");
  const blocks = catalog[1].trim().replace(/^\{/, "").replace(/\}$/, "").split(/\}\s*,\s*\{/);
  const ids = new Set();
  return blocks.map((block, index) => {
    function field(name, required = true) {
      const match = block.match(new RegExp("^\\s*" + name + ":\\s*'([^'\\r\\n]*)'", "m"));
      if (required && !match?.[1]?.trim()) throw new Error("Карточка " + (index + 1) + " — пропущено поле " + name);
      return match?.[1]?.trim() || null;
    }
    function rubles(value) {
      if (value === null) return null;
      if (!/^\d[\d\s]*\s*₽$/.test(value)) throw new Error("Некорректная цена в карточке " + (index + 1));
      const amount = Number(value.replace(/[\s₽]/g, ""));
      if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error("Цена должна быть положительным целым числом.");
      return amount;
    }
    const id = field("id");
    if (ids.has(id)) throw new Error("Повторяется идентификатор " + id);
    ids.add(id);
    return {source:"BYTEHARBOR", id, name:field("fullName"), brand:field("manufacturer"), model:field("model"),
      price:rubles(field("price")), oldPrice:rubles(field("oldPrice", false)), currency:"RUB",
      discount:field("discount", false), promo:field("dealName", false),
      terms:[...(block.match(/dealItems:\s*\[([^\]]*)\]/)?.[1] || "").matchAll(/'([^']*)'/g)].map(m => m[1]),
      availability:null};
  });
}
if (typeof module !== "undefined") module.exports = {parseByteHarbor};
