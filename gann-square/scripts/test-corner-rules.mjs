/**
 * Stage B MVP: four-corner rule state helpers (B0–B2).
 * Run: node gann-square/scripts/test-corner-rules.mjs
 */
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const ctx = { console };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/corner-rules.js"), "utf8"), ctx);

let failed = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "OK" : "FAIL"} ${name}${detail ? " " + detail : ""}`);
  if (!ok) failed += 1;
}

const R = ctx.GannCornerRules;
check("GannCornerRules exported", Boolean(R));

const books = R.createBooks();
check("books down+up", books.down.direction === "down" && books.up.direction === "up");
check("rules fresh", books.down.rules.cross === "none" && books.down.rules.switchOffer === false);

check("clampN default", R.clampN("x") === 3);
check("clampN bounds", R.clampN(1) === 2 && R.clampN(9) === 5);
check("clampS default", R.clampS(0) === 1 && R.clampS(-2) === 1);
check("clampS keep", R.clampS(10) === 10);

const fake = {
  rebounds: [
    { fromStep: 1, fromPrice: 958, price: 997 },
    { fromStep: 2, fromPrice: 934, price: 989 },
    { fromStep: 4, fromPrice: 844, price: 928 },
  ],
};
check("reboundByStep", R.reboundByStep(fake, 2)?.fromPrice === 934);
check("anchorStep rj+1", R.anchorStep({ rjStep: 2 }) === 3);
check("chainSteps inclusive", R.chainSteps({ lkStep: 4, rjStep: 2 }).join(",") === "2,3,4");

const rules = R.createRuleState();
rules.lkStep = 4;
rules.rjStep = 2;
rules.leftTouched = true;
rules.bottomOk = true;
rules.topRegistered = true;
rules.topOk = true;
const badgesA = R.rowBadges(rules, 4).map((b) => b.key).join(",");
const badgesR = R.rowBadges(rules, 2).map((b) => b.key).join(",");
check("B1 badge bottom", badgesA.includes("底成"), badgesA);
check("B1 badge top", badgesR.includes("顶成"), badgesR);

rules.cross = "alert";
rules.confirmDays = 1;
rules.topOk = false;
const badgesAlert = R.rowBadges(rules, 2).map((b) => b.key);
check("B1 badge alert", badgesAlert.includes("警"), badgesAlert.join(","));

rules.cross = "confirm";
rules.switchOffer = true;
const badgesConfirm = R.rowBadges(rules, 2).map((b) => b.key);
check("B2 badge confirm", badgesConfirm.includes("转"), badgesConfirm.join(","));

const book = books.down;
book.result = { ok: true, kind: "four-corner" };
book.rules = rules;
const sum = R.summaryText(book, "down", 3);
check("summary confirm", sum.includes("交叉确认") && sum.includes("主跟空头"), sum);

rules.cross = "dead";
check("summary dead", R.summaryText(book, "down", 3).includes("失效"));

if (failed) {
  console.error(`\n${failed} failed`);
  process.exit(1);
}
console.log("\nAll corner-rules checks passed");
