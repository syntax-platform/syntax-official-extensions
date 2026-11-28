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
var import_react = require("react");
var import_api2 = require("@syntax/api");
var import_ui = require("@syntax/ui");

// CoordinateGraph.tsx
var import_api = require("@syntax/api");
var import_jsx_runtime = require("react/jsx-runtime");
var LIGHT_PALETTE = {
  bg: "#ffffff",
  grid: "#e5e5e5",
  axis: "#262626",
  tick: "#404040",
  blue: "#1d4ed8",
  teal: "#0f766e",
  amber: "#b45309",
  green: "#15803d"
};
var DARK_PALETTE = {
  bg: "#1c1c1c",
  grid: "#333333",
  axis: "#e5e5e5",
  tick: "#d4d4d4",
  blue: "#60a5fa",
  teal: "#2dd4bf",
  amber: "#fbbf24",
  green: "#4ade80"
};
function clipLine(line, xMin, xMax, yMin, yMax) {
  const pts = [];
  const { a, b, c } = line;
  if (Math.abs(b) > 1e-6) {
    for (const x of [xMin, xMax]) {
      const y = (-a * x - c) / b;
      if (y >= yMin - 1e-5 && y <= yMax + 1e-5) pts.push([x, y]);
    }
  }
  if (Math.abs(a) > 1e-6) {
    for (const y of [yMin, yMax]) {
      const x = (-b * y - c) / a;
      if (x >= xMin - 1e-5 && x <= xMax + 1e-5) pts.push([x, y]);
    }
  }
  const unique = [];
  for (const pt of pts) {
    if (!unique.some((u) => Math.hypot(u[0] - pt[0], u[1] - pt[1]) < 1e-3)) {
      unique.push(pt);
    }
  }
  return unique.length >= 2 ? [unique[0], unique[1]] : null;
}
function CoordinateGraph({
  xMin = -5,
  xMax = 5,
  yMin = -5,
  yMax = 5,
  lines = [],
  points = [],
  riseRun,
  rightAngleAt,
  caption
}) {
  const theme = (0, import_api.useSyntaxTheme)();
  const palette = theme === "dark" ? DARK_PALETTE : LIGHT_PALETTE;
  const size = 340;
  const pad = 34;
  const plot = size - pad * 2;
  const spanX = Math.max(1, xMax - xMin);
  const spanY = Math.max(1, yMax - yMin);
  const unitPx = plot / Math.max(spanX, spanY);
  const plotW = spanX * unitPx;
  const plotH = spanY * unitPx;
  const offsetX = pad + (plot - plotW) / 2;
  const offsetY = pad + (plot - plotH) / 2;
  const toX = (x) => offsetX + (x - xMin) * unitPx;
  const toY = (y) => offsetY + (yMax - y) * unitPx;
  const xTicks = [];
  for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += 1) {
    if (x !== 0) xTicks.push(x);
  }
  const yTicks = [];
  for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += 1) {
    if (y !== 0) yTicks.push(y);
  }
  const axisY = toY(0);
  const axisX = toX(0);
  const labelEvery = xMax - xMin > 10 ? 2 : 1;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "figure",
    {
      "data-mpm2d-graph": "true",
      "data-graph-theme": theme,
      style: {
        margin: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "8px"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "svg",
          {
            viewBox: `0 0 ${size} ${size}`,
            role: "img",
            "aria-label": caption ?? "Coordinate plane graph",
            style: {
              width: "100%",
              maxWidth: "340px",
              aspectRatio: "1 / 1",
              borderRadius: "14px",
              border: "1px solid var(--border)",
              background: palette.bg,
              display: "block"
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { "data-graph-layer": "grid", children: [
                xTicks.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "line",
                  {
                    x1: toX(x),
                    y1: offsetY,
                    x2: toX(x),
                    y2: offsetY + plotH,
                    stroke: palette.grid,
                    strokeWidth: 1
                  },
                  `gx-${x}`
                )),
                yTicks.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "line",
                  {
                    x1: offsetX,
                    y1: toY(y),
                    x2: offsetX + plotW,
                    y2: toY(y),
                    stroke: palette.grid,
                    strokeWidth: 1
                  },
                  `gy-${y}`
                ))
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { "data-graph-layer": "axes", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "line",
                  {
                    x1: offsetX,
                    y1: axisY,
                    x2: offsetX + plotW + 6,
                    y2: axisY,
                    stroke: palette.axis,
                    strokeWidth: 1.75,
                    "data-graph-axis": "x"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "line",
                  {
                    x1: axisX,
                    y1: offsetY + plotH,
                    x2: axisX,
                    y2: offsetY - 6,
                    stroke: palette.axis,
                    strokeWidth: 1.75,
                    "data-graph-axis": "y"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { x: offsetX + plotW + 12, y: axisY + 4, fill: palette.axis, fontSize: 12, fontWeight: 700, children: "x" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", { x: axisX - 4, y: offsetY - 12, fill: palette.axis, fontSize: 12, fontWeight: 700, children: "y" }),
                xTicks.filter((x) => x % labelEvery === 0).map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "text",
                  {
                    x: toX(x),
                    y: axisY + 15,
                    textAnchor: "middle",
                    fill: palette.tick,
                    fontSize: 10,
                    children: x
                  },
                  `tx-${x}`
                )),
                yTicks.filter((y) => y % labelEvery === 0).map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "text",
                  {
                    x: axisX - 10,
                    y: toY(y) + 3.5,
                    textAnchor: "end",
                    fill: palette.tick,
                    fontSize: 10,
                    children: y
                  },
                  `ty-${y}`
                ))
              ] }),
              riseRun && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { "data-graph-layer": "rise-run", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "line",
                  {
                    x1: toX(riseRun.from[0]),
                    y1: toY(riseRun.from[1]),
                    x2: toX(riseRun.to[0]),
                    y2: toY(riseRun.from[1]),
                    stroke: palette.blue,
                    strokeWidth: 1.6,
                    strokeDasharray: "4 4"
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "line",
                  {
                    x1: toX(riseRun.to[0]),
                    y1: toY(riseRun.from[1]),
                    x2: toX(riseRun.to[0]),
                    y2: toY(riseRun.to[1]),
                    stroke: palette.blue,
                    strokeWidth: 1.6,
                    strokeDasharray: "4 4"
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { "data-graph-layer": "lines", children: lines.map((line, i) => {
                const seg = clipLine(line, xMin, xMax, yMin, yMax);
                if (!seg) return null;
                const stroke = palette[line.color];
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "line",
                    {
                      x1: toX(seg[0][0]),
                      y1: toY(seg[0][1]),
                      x2: toX(seg[1][0]),
                      y2: toY(seg[1][1]),
                      stroke,
                      strokeOpacity: line.dim ? 0.55 : 1,
                      strokeWidth: line.dim ? 1.8 : 2.6,
                      strokeDasharray: line.dashed ? "6 5" : void 0,
                      strokeLinecap: "round",
                      "data-graph-line": line.color
                    }
                  ),
                  line.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "text",
                    {
                      x: Math.min(offsetX + plotW - 4, Math.max(offsetX + 4, toX(seg[1][0]) - 6)),
                      y: Math.min(offsetY + plotH - 8, Math.max(offsetY + 14, toY(seg[1][1]) - 8)),
                      textAnchor: "end",
                      fill: stroke,
                      fillOpacity: line.dim ? 0.85 : 1,
                      fontSize: 11.5,
                      fontWeight: 700,
                      children: line.label
                    }
                  )
                ] }, i);
              }) }),
              rightAngleAt && (() => {
                const [vx, vy] = rightAngleAt.vertex;
                const u1Len = Math.hypot(rightAngleAt.dir1[0], rightAngleAt.dir1[1]) || 1;
                const u2Len = Math.hypot(rightAngleAt.dir2[0], rightAngleAt.dir2[1]) || 1;
                const s = 0.55;
                const p1 = [vx + rightAngleAt.dir1[0] / u1Len * s, vy + rightAngleAt.dir1[1] / u1Len * s];
                const p2 = [vx + rightAngleAt.dir2[0] / u2Len * s, vy + rightAngleAt.dir2[1] / u2Len * s];
                const p3 = [p1[0] + p2[0] - vx, p1[1] + p2[1] - vy];
                return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "polyline",
                  {
                    points: `${toX(p1[0])},${toY(p1[1])} ${toX(p3[0])},${toY(p3[1])} ${toX(p2[0])},${toY(p2[1])}`,
                    fill: "none",
                    stroke: palette.green,
                    strokeWidth: 2,
                    "data-graph-right-angle": "true"
                  }
                );
              })(),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { "data-graph-layer": "points", children: points.map((pt) => {
                const fill = palette[pt.color];
                return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { "data-graph-point": pt.label, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: toX(pt.x), cy: toY(pt.y), r: 5.5, fill, stroke: palette.bg, strokeWidth: 2 }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                    "text",
                    {
                      x: toX(pt.x) + 9,
                      y: toY(pt.y) - 7,
                      fill,
                      fontSize: 12,
                      fontWeight: 700,
                      children: [
                        pt.label,
                        "(",
                        pt.x,
                        ", ",
                        pt.y,
                        ")"
                      ]
                    }
                  )
                ] }, pt.label);
              }) })
            ]
          }
        ),
        caption && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", { style: { fontSize: "13px", color: "var(--muted)", textAlign: "center" }, children: caption })
      ]
    }
  );
}

// index.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var COURSE_ID = "syntax.mpm2d-analytic-geometry";
var FORMULA_PLAYBOOK_URL = "https://raw.githubusercontent.com/syntax-platform/syntax-official-extensions/b95da21145bc80361597001b1f480606067e9bea/extensions/formula-playbook/releases/v1.0.0/manifest.json";
function readCourseState(raw) {
  if (raw && typeof raw === "object" && !Array.isArray(raw) && Array.isArray(raw.completedLessons)) {
    return {
      completedLessons: raw.completedLessons.filter((v) => typeof v === "string"),
      lastStep: typeof raw.lastStep === "number" ? raw.lastStep : 0
    };
  }
  return { completedLessons: [], lastStep: 0 };
}
var EXPLORE_PRESETS = [
  { id: "3/4", label: "m = 3/4", dx: 4, dy: 3, perp: "-4/3" },
  { id: "1/2", label: "m = 1/2", dx: 2, dy: 1, perp: "-2" },
  { id: "-3", label: "m = -3", dx: 1, dy: -3, perp: "1/3" }
];
var STEP2_OPTIONS = [
  { id: "a", label: "4/3", detail: "Flipped the fraction only" },
  { id: "b", label: "-3/4", detail: "Switched the sign only" },
  { id: "c", label: "-4/3", detail: "Negative reciprocal" },
  { id: "d", label: "3/4", detail: "Same slope (parallel)" }
];
var STEP3_OPTIONS = [
  { id: "a", label: "y = (1/3)x - 1" },
  { id: "b", label: "y = -(1/3)x + 3" },
  { id: "c", label: "y = (1/3)x + 1" }
];
function createMpm2dLessonScreen(context) {
  return function Mpm2dLessonScreen() {
    const [step, setStep] = (0, import_react.useState)(0);
    const [presetId, setPresetId] = (0, import_react.useState)("3/4");
    const [step2Selected, setStep2Selected] = (0, import_react.useState)([]);
    const [step2Eval, setStep2Eval] = (0, import_react.useState)("idle");
    const [step3Selected, setStep3Selected] = (0, import_react.useState)([]);
    const [step3Eval, setStep3Eval] = (0, import_react.useState)("idle");
    const [completed, setCompleted] = (0, import_react.useState)(false);
    const [saveStatus, setSaveStatus] = (0, import_react.useState)("idle");
    const [saveError, setSaveError] = (0, import_react.useState)();
    const [attempts, setAttempts] = (0, import_react.useState)(0);
    const courseTools = (0, import_api2.useCourseTools)(COURSE_ID);
    const [openToolKey, setOpenToolKey] = (0, import_react.useState)(null);
    const activeTool = courseTools.find((t) => `${t.ownerId}:${t.id}` === openToolKey);
    (0, import_react.useEffect)(() => {
      if (openToolKey && !activeTool) {
        setOpenToolKey(null);
      }
    }, [openToolKey, activeTool]);
    (0, import_react.useEffect)(() => {
      let alive = true;
      void context.loadData().then((raw) => {
        if (!alive || context.signal.aborted) return;
        const saved = readCourseState(raw);
        if (saved.completedLessons.includes("u2-l1-slopes")) {
          setCompleted(true);
          setSaveStatus("saved");
        }
      }).catch(() => void 0);
      return () => {
        alive = false;
      };
    }, []);
    async function markLessonComplete() {
      setStep(3);
      setSaveStatus("saving");
      setSaveError(void 0);
      context.playSound("complete");
      const nextState = {
        completedLessons: ["u2-l1-slopes"],
        lastStep: 3
      };
      try {
        await context.saveData(nextState);
        await context.reportProgress({
          completed: 1,
          total: 1,
          label: "1 / 1 lesson complete"
        });
        if (context.signal.aborted) return;
        setCompleted(true);
        setSaveStatus("saved");
      } catch (err) {
        if (context.signal.aborted) return;
        setSaveError(err instanceof Error ? err.message : String(err));
        setSaveStatus("error");
      }
    }
    function restartLesson() {
      setStep(0);
      setStep2Selected([]);
      setStep2Eval("idle");
      setStep3Selected([]);
      setStep3Eval("idle");
      setAttempts(0);
    }
    const preset = EXPLORE_PRESETS.find((p) => p.id === presetId) ?? EXPLORE_PRESETS[0];
    if (step === 3) {
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.LessonShell, { children: [
        saveStatus === "error" && saveError && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.Card, { tone: "secondary", role: "alert", style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
            "Could not save lesson progress: ",
            saveError
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_ui.Button, { variant: "secondary", size: "sm", onClick: () => void markLessonComplete(), children: "Retry save" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_ui.CompletionCard,
          {
            title: "Lesson 1 Complete: Slopes & Perpendicular Lines",
            subtitle: "You verified how perpendicular lines flip the slope fraction and switch the sign, and solved for a perpendicular line through P(6, 1).",
            stats: [
              { label: "Lesson", value: "1 / 1" },
              { label: "Checks", value: `${Math.max(2, attempts)} tries` },
              { label: "Status", value: saveStatus === "saved" ? "Saved" : saveStatus === "error" ? "Save failed" : "Saving..." }
            ],
            primaryLabel: "Practice again",
            onPrimary: restartLesson
          }
        )
      ] });
    }
    const step2Hint = step2Selected[0] === "a" ? "You flipped 3/4 to 4/3. Now also switch the sign to negative." : step2Selected[0] === "b" ? "You switched the sign to negative. Now also flip 3/4 upside down." : step2Selected[0] === "d" ? "Equal slopes are parallel, not perpendicular." : void 0;
    const step3Hint = step3Selected[0] === "b" ? "Remember to negate AND flip: m = -3 becomes m_perp = +1/3." : step3Selected[0] === "c" ? "Check b using P(6, 1): 1 = (1/3)(6) + b gives 1 = 2 + b, so b = -1." : void 0;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
      import_ui.LessonShell,
      {
        header: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_ui.LessonHeader,
          {
            title: "Slopes & Perpendicular Lines",
            subtitle: "MPM2D Analytic Geometry \xB7 Unit 2, Lesson 1",
            stepIndex: step,
            stepCount: 3,
            rightSlot: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              courseTools.map((tool) => {
                const key = `${tool.ownerId}:${tool.id}`;
                const isOpen = openToolKey === key;
                return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  import_ui.Button,
                  {
                    variant: isOpen ? "primary" : "secondary",
                    size: "sm",
                    "data-course-tool-trigger": tool.ownerId,
                    onClick: () => setOpenToolKey(isOpen ? null : key),
                    children: tool.buttonLabel
                  },
                  key
                );
              }),
              completed && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_ui.Badge, { tone: "success", children: "Completed" })
            ] })
          }
        ),
        footer: step === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_ui.CheckBar,
          {
            status: "info",
            feedback: `Given slope ${preset.id} pairs with perpendicular slope ${preset.perp}.`,
            hint: "Switch slopes above to see the 90 degree angle stay locked.",
            primaryLabel: "Continue to question",
            onPrimary: () => {
              context.playSound("click");
              setStep(1);
            }
          }
        ) : step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_ui.CheckBar,
          {
            status: step2Eval,
            feedback: step2Eval === "correct" ? "Correct! Flip 3/4 to 4/3 and negate it to get -4/3." : step2Eval === "incorrect" ? "Not quite. Look closely at both the fraction and the sign." : "Choose the perpendicular slope, then press Check.",
            hint: step2Eval === "incorrect" ? step2Hint : void 0,
            primaryLabel: step2Eval === "correct" ? "Continue to worked example" : step2Eval === "incorrect" ? "Try again" : "Check answer",
            primaryDisabled: step2Eval === "idle" && step2Selected.length === 0,
            onPrimary: () => {
              if (step2Eval === "correct") {
                context.playSound("click");
                setStep(2);
                return;
              }
              if (step2Eval === "incorrect") {
                setStep2Eval("idle");
                setStep2Selected([]);
                return;
              }
              setAttempts((a) => a + 1);
              if (step2Selected[0] === "c") {
                context.playSound("correct");
                setStep2Eval("correct");
              } else {
                context.playSound("incorrect");
                setStep2Eval("incorrect");
              }
            }
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          import_ui.CheckBar,
          {
            status: step3Eval,
            feedback: step3Eval === "correct" ? "Exact match! y = (1/3)x - 1 is perpendicular to 3x + y = -3 and passes through P(6, 1)." : step3Eval === "incorrect" ? "Double check the slope and y-intercept using the worked steps above." : "Reveal the worked steps if helpful, then select the final equation.",
            hint: step3Eval === "incorrect" ? step3Hint : void 0,
            primaryLabel: step3Eval === "correct" ? "Finish lesson" : step3Eval === "incorrect" ? "Try again" : "Check answer",
            primaryDisabled: step3Eval === "idle" && step3Selected.length === 0,
            onPrimary: () => {
              if (step3Eval === "correct") {
                void markLessonComplete();
                return;
              }
              if (step3Eval === "incorrect") {
                setStep3Eval("idle");
                setStep3Selected([]);
                return;
              }
              setAttempts((a) => a + 1);
              if (step3Selected[0] === "a") {
                context.playSound("correct");
                setStep3Eval("correct");
              } else {
                context.playSound("incorrect");
                setStep3Eval("incorrect");
              }
            }
          }
        ),
        children: [
          activeTool && /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(activeTool.component, { courseId: COURSE_ID, onClose: () => setOpenToolKey(null) }),
          step === 0 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.Card, { style: { display: "flex", flexDirection: "column", gap: "16px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("p", { className: "mpm2d-callout", style: { fontSize: "16px", margin: 0 }, children: [
              "Explore how a ",
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "perpendicular line (90 degrees)" }),
              " always flips the slope fraction and switches its sign."
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                import_ui.Segmented,
                {
                  label: "Choose a slope to explore",
                  value: presetId,
                  options: EXPLORE_PRESETS.map((p) => ({ value: p.id, label: p.label })),
                  onChange: (next) => {
                    context.playSound("click");
                    setPresetId(next);
                  }
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.Badge, { tone: "accent", children: [
                "Perpendicular: m_perp = ",
                preset.perp
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              CoordinateGraph,
              {
                xMin: -5,
                xMax: 5,
                yMin: -5,
                yMax: 5,
                lines: [
                  { a: preset.dy, b: -preset.dx, c: 0, color: "blue", label: preset.label },
                  { a: preset.dx, b: preset.dy, c: 0, color: "teal", label: `m_perp = ${preset.perp}` }
                ],
                points: [
                  { x: 0, y: 0, label: "O", color: "amber" },
                  { x: preset.dx, y: preset.dy, label: "B", color: "blue" }
                ],
                riseRun: { from: [0, 0], to: [preset.dx, preset.dy] },
                rightAngleAt: {
                  vertex: [0, 0],
                  dir1: [preset.dx, preset.dy],
                  dir2: [-preset.dy, preset.dx]
                },
                caption: `Slope ${preset.id} (blue) meets perpendicular slope ${preset.perp} (teal) at 90 degrees.`
              }
            )
          ] }),
          step === 1 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.Card, { style: { display: "flex", flexDirection: "column", gap: "16px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { fontSize: "17px", fontWeight: 600, margin: 0 }, children: "A line has slope 3/4. What is the slope of a line perpendicular to it?" }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              CoordinateGraph,
              {
                xMin: -5,
                xMax: 5,
                yMin: -4,
                yMax: 5,
                lines: step2Eval === "correct" ? [
                  { a: 3, b: -4, c: 0, color: "blue", dim: true, label: "m = 3/4" },
                  { a: 4, b: 3, c: 0, color: "teal", label: "m_perp = -4/3" }
                ] : [{ a: 3, b: -4, c: 0, color: "blue", label: "m = 3/4" }],
                points: [{ x: 4, y: 3, label: "A", color: "blue" }],
                riseRun: step2Eval === "correct" ? void 0 : { from: [0, 0], to: [4, 3] },
                rightAngleAt: step2Eval === "correct" ? { vertex: [0, 0], dir1: [4, 3], dir2: [-3, 4] } : void 0,
                caption: step2Eval === "correct" ? "Solved: m = 3/4 and m_perp = -4/3 intersect at a 90 degree angle." : "Given line with rise 3 and run 4 (m = 3/4)."
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              import_ui.ChoiceGroup,
              {
                label: "Perpendicular slope options",
                options: STEP2_OPTIONS,
                selected: step2Selected,
                evaluation: step2Eval,
                correctIds: ["c"],
                onToggle: (id) => setStep2Selected([id])
              }
            )
          ] }),
          step === 2 && /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.Card, { style: { display: "flex", flexDirection: "column", gap: "12px" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_ui.Badge, { tone: "neutral", children: "Worked example" }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(import_ui.Button, { variant: "ghost", size: "sm", onClick: () => setStep(1), children: "Back to step 2" })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { fontSize: "17px", fontWeight: 600, margin: 0 }, children: "Find the equation of the line perpendicular to 3x + y = -3 that passes through P(6, 1)." }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                CoordinateGraph,
                {
                  xMin: -4,
                  xMax: 8,
                  yMin: -5,
                  yMax: 5,
                  lines: step3Eval === "correct" ? [
                    { a: 3, b: 1, c: 3, color: "blue", dim: true, label: "3x + y = -3" },
                    { a: 1, b: -3, c: -3, color: "teal", label: "y = (1/3)x - 1" }
                  ] : [{ a: 3, b: 1, c: 3, color: "blue", label: "3x + y = -3" }],
                  points: [{ x: 6, y: 1, label: "P", color: "amber" }],
                  rightAngleAt: step3Eval === "correct" ? { vertex: [-0.6, -1.2], dir1: [1, -3], dir2: [3, 1] } : void 0,
                  caption: "Given line 3x + y = -3 (blue) and point P(6, 1) (amber)."
                }
              )
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              import_ui.WorkedSteps,
              {
                steps: [
                  {
                    heading: "Isolate y to read slope m",
                    summary: "y = -3x - 3 (m = -3)",
                    body: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                      "Subtract 3x from both sides: ",
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "y = -3x - 3" }),
                      ", so the slope is ",
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "m = -3" }),
                      "."
                    ] })
                  },
                  {
                    heading: "Take the negative reciprocal",
                    summary: "m_perp = +1/3",
                    body: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                      "Flip -3/1 to -1/3 and switch the sign to get ",
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "m_perp = +1/3" }),
                      "."
                    ] })
                  },
                  {
                    heading: "Substitute P(6, 1) into y = mx + b",
                    summary: "b = -1 -> y = (1/3)x - 1",
                    body: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
                      "1 = (1/3)(6) + b gives 1 = 2 + b, so ",
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "b = -1" }),
                      " and ",
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("strong", { children: "y = (1/3)x - 1" }),
                      "."
                    ] })
                  }
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_ui.Card, { style: { display: "flex", flexDirection: "column", gap: "12px" }, children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { style: { fontWeight: 600, margin: 0 }, children: "Select the final perpendicular equation:" }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                import_ui.ChoiceGroup,
                {
                  label: "Final equation options",
                  options: STEP3_OPTIONS,
                  selected: step3Selected,
                  evaluation: step3Eval,
                  correctIds: ["a"],
                  onToggle: (id) => setStep3Selected([id])
                }
              )
            ] })
          ] })
        ]
      }
    );
  };
}
var activate = async (context) => {
  await context.registerEmbedded({
    id: "slope-graph-engine",
    title: "Interactive Slope Graph Engine",
    setup: () => {
      if (typeof document !== "undefined") {
        document.documentElement.dataset.mpm2dEmbedded = "1.1.0";
      }
      return () => {
        if (typeof document !== "undefined") {
          delete document.documentElement.dataset.mpm2dEmbedded;
        }
      };
    }
  });
  context.registerStyles({
    id: "mpm2d-course-styles",
    scope: "scoped",
    css: ".mpm2d-callout { border-left: 3px solid #1d4ed8; padding-left: 12px; }"
  });
  context.registerScreen({
    id: "lesson-1",
    title: "Analytic Geometry (MPM2D)",
    kind: "course",
    subtitle: "Unit 2, Lesson 1 \xB7 Slopes & Perpendicular Lines",
    recommendedTools: [
      {
        id: "syntax.formula-playbook",
        name: "Formula Playbook",
        description: "Quick slope, midpoint, distance, and perpendicular formula sheet inside MPM2D lessons.",
        manifestUrl: FORMULA_PLAYBOOK_URL
      }
    ],
    component: createMpm2dLessonScreen(context)
  });
  context.registerCommand({
    id: "open-mpm2d",
    title: "Open Analytic Geometry (MPM2D)",
    run: () => context.openScreen("lesson-1")
  });
};
