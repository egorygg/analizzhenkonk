const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {parseByteHarbor} = require("./dist/collector.js");
const source = fs.readFileSync(path.join(__dirname,"dist/sources/byte_harbor.html.txt"), "utf8");
const offers = parseByteHarbor(source);
assert.deepEqual(offers.map(p => [p.brand,p.price,p.oldPrice,p.discount]), [
  ["Toshiba",8490,9990,"−15%"],["Seagate",18850,22990,"−18%"]
]);
assert.equal(offers[0].terms.length,2);
assert.equal(offers[0].availability,null);
assert.equal(parseByteHarbor(source.replace("8 490 ₽","7 990 ₽"))[0].price,7990);
assert.throws(() => parseByteHarbor("<html></html>"),/PRODUCTS/);
assert.throws(() => parseByteHarbor(source.replace("8 490 ₽","ошибка")),/цена/);
console.log("OK — две модели, цены, акции, повторный сбор и ошибки проверены.");
