"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// index.tsx
var index_exports = {};
__export(index_exports, {
  activate: () => activate
});
module.exports = __toCommonJS(index_exports);
var import_ui = require("@syntax/ui");
var import_jsx_runtime = require("react/jsx-runtime");
var FORMULAS = [
  { name: "Slope between two points", expr: "m = (y2 - y1) / (x2 - x1)", note: "Rise over run" },
  { name: "Perpendicular slope", expr: "m_perp = -1 / m", note: "Flip the fraction and switch the sign" },
  { name: "Slope-intercept form", expr: "y = m x + b", note: "Slope m, y-intercept (0, b)" },
  { name: "Midpoint", expr: "M = ((x1 + x2) / 2, (y1 + y2) / 2)", note: "Average x and average y" },
  { name: "Distance (length)", expr: "d = sqrt((x2 - x1)^2 + (y2 - y1)^2)", note: "Pythagorean theorem on the grid" }
];
function FormulaReferencePanel({ onClose }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    import_ui.Card,
    {
      tone: "secondary",
      "data-course-tool-panel": "syntax.formula-playbook",
      style: { display: "flex", flexDirection: "column", gap: "12px" },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "8px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Badge, { tone: "accent", children: "Optional Tool" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Formula Playbook (MPM2D)" })
          ] }),
          onClose && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Button, { variant: "ghost", size: "sm", onClick: onClose, children: "Close formulas" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "10px" }, children: FORMULAS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Card, { padding: "sm", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: "12.5px", color: "var(--muted)", fontWeight: 600 }, children: item.name }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontFamily: "var(--font-mono)", fontSize: "14px", fontWeight: 700, marginTop: "4px" }, children: item.expr }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: "12.5px", color: "var(--muted)", marginTop: "3px" }, children: item.note })
        ] }, item.name)) })
      ]
    }
  );
}
function StandaloneFormulaScreen() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { "aria-label": "Formula Playbook", style: { maxWidth: "820px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "16px" }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { style: { fontSize: "24px", fontWeight: 700, margin: 0 }, children: "Formula Playbook" }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "var(--muted)", fontSize: "14px", marginTop: "4px" }, children: "Standalone quick reference sheet that also adds a Formulas button inside MPM2D Analytic Geometry lessons." })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormulaReferencePanel, {})
  ] });
}
var activate = (context) => {
  context.registerScreen({
    id: "playbook",
    title: "Formula Playbook",
    kind: "tool",
    subtitle: "Quick reference for slopes, midpoints, and distances",
    component: StandaloneFormulaScreen
  });
  context.registerCommand({
    id: "open-playbook",
    title: "Open Formula Playbook",
    run: () => context.openScreen("playbook")
  });
  context.registerCourseTool({
    id: "mpm2d-formulas",
    title: "Formula Playbook",
    buttonLabel: "Formulas",
    targetCourses: ["syntax.mpm2d-analytic-geometry"],
    component: FormulaReferencePanel
  });
};
