const el = id => document.getElementById(id);
const money = n => n.toLocaleString("ru-RU") + " ₽";
let snapshot;
let selectedFile;
function node(tag, value, className) {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}
function card(item) {
  const article = document.createElement("article");
  article.append(node("small",item.brand.toUpperCase()), node("h3",item.model), node("p",item.name));
  article.append(node("span",money(item.price),"price"));
  if(item.oldPrice !== null) article.append(node("del",money(item.oldPrice)));
  article.append(node("p",[item.discount,item.promo].filter(Boolean).join(" · ") || "Акция не указана","promo"));
  for(const term of item.terms) article.append(node("p",term));
  article.append(node("small","Наличие — нет данных"));
  return article;
}
function log(message) {
  if (!el("runs").dataset.started) {
    el("runs").replaceChildren();
    el("runs").dataset.started = "1";
  }
  el("runs").prepend(node("li",new Date().toLocaleTimeString("ru-RU") + " · " + message));
}
el("upload").onchange = event => {
  selectedFile = event.target.files[0];
  el("filename").textContent = selectedFile?.name || "byte_harbor.html";
  el("status").textContent = "Нажмите «Собрать данные», чтобы прочитать выбранный источник.";
};
el("collect").onclick = async () => {
  el("collect").disabled = el("upload").disabled = true;
  try {
    let html;
    if(selectedFile) html = await selectedFile.text();
    else {
      if(location.protocol === "file:") throw new Error("Выберите файл sources/byte_harbor.html.txt и повторите сбор.");
      const response = await fetch("sources/byte_harbor.html.txt",{cache:"no-store"});
      if(!response.ok) throw new Error("Источник недоступен (HTTP " + response.status + ").");
      html = await response.text();
    }
    const offers = parseByteHarbor(html);
    const collectedAt = new Date().toISOString();
    el("offers").replaceChildren(...offers.map(card));
    snapshot = {collectedAt, file:selectedFile?.name || "byte_harbor.html", offers};
    el("count").textContent = offers.length;
    el("download").disabled = false;
    el("status").textContent = "Сбор завершён. Получено предложений: " + offers.length;
    log(snapshot.file + " · получено предложений: " + offers.length);
  } catch(error) {
    el("status").textContent = error.message + (snapshot ? " Показан последний успешный сбор." : "");
    log("Ошибка · " + error.message);
  } finally {el("collect").disabled = el("upload").disabled = false;}
};
el("download").onclick = () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "barni-prices.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url),1000);
};
