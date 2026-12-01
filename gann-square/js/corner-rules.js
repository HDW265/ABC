/**
 * Four-corner read/write rules v2 — Stage B manual state (no geometry change).
 */
(function (global) {
  function createRuleState() {
    return {
      lkStep: null,
      rjStep: null,
      leftTouched: false,
      bottomOk: false,
      topRegistered: false,
      topPending: false,
      topOk: false,
      cross: "none", // none | alert | confirm | dead
      confirmDays: 0,
      panelOpen: true,
      switchOffer: false,
    };
  }

  function createBook(direction) {
    return {
      direction: direction === "up" ? "up" : "down",
      result: null,
      rules: createRuleState(),
    };
  }

  function createBooks() {
    return {
      down: createBook("down"),
      up: createBook("up"),
    };
  }

  function clampN(n) {
    const v = Math.round(Number(n));
    if (!Number.isFinite(v)) return 3;
    return Math.min(5, Math.max(2, v));
  }

  function clampS(s) {
    const v = Number(s);
    if (!Number.isFinite(v) || v <= 0) return 1;
    return v;
  }

  function reboundByStep(result, step) {
    if (!result || !result.rebounds) return null;
    return result.rebounds.find((rb) => rb.fromStep === step) || null;
  }

  function anchorStep(rules) {
    if (!Number.isFinite(rules.rjStep)) return null;
    return rules.rjStep + 1;
  }

  function chainSteps(rules) {
    if (!Number.isFinite(rules.rjStep) || !Number.isFinite(rules.lkStep)) return [];
    const a = Math.min(rules.rjStep, rules.lkStep);
    const b = Math.max(rules.rjStep, rules.lkStep);
    const out = [];
    for (let i = a; i <= b; i += 1) out.push(i);
    return out;
  }

  function summaryText(book, primary, n) {
    if (!book || !book.result || !book.result.ok) return "四角 · 尚未跑图";
    const dir = book.direction === "up" ? "多头" : "空头";
    const main = primary === book.direction ? "主跟" : "对照";
    const r = book.rules;
    const bits = [`四角 · ${main}${dir}`];
    if (r.bottomOk) bits.push("底已成立");
    if (r.topOk) bits.push("水平顶已成立");
    else if (r.topPending) bits.push("顶确认中");
    if (r.cross === "alert") {
      bits.push(r.confirmDays > 0 ? `交叉确认中 ${r.confirmDays}/${n}` : "交叉预警（未切表）");
    } else if (r.cross === "confirm") {
      bits.push("交叉确认 · 可切换对偶表");
    } else if (r.cross === "dead") {
      bits.push("交叉预警已失效");
    } else {
      bits.push("规则：无交叉");
    }
    return bits.join(" · ");
  }

  function rowBadges(rules, fromStep) {
    const tags = [];
    if (rules.lkStep === fromStep) {
      if (rules.bottomOk) tags.push({ key: "底成", cls: "badge-bottom-ok" });
      else if (rules.leftTouched) tags.push({ key: "触", cls: "badge-touch" });
    }
    if (rules.rjStep === fromStep) {
      if (rules.topOk) tags.push({ key: "顶成", cls: "badge-top-ok" });
      else if (rules.topPending) tags.push({ key: "顶中", cls: "badge-top-pending" });
      else if (rules.topRegistered) tags.push({ key: "高", cls: "badge-high" });
      if (rules.cross === "alert") tags.push({ key: "警", cls: "badge-alert" });
      if (rules.cross === "confirm") tags.push({ key: "转", cls: "badge-confirm" });
    }
    return tags;
  }

  global.GannCornerRules = {
    createRuleState,
    createBook,
    createBooks,
    clampN,
    clampS,
    reboundByStep,
    anchorStep,
    chainSteps,
    summaryText,
    rowBadges,
  };
})(window);
