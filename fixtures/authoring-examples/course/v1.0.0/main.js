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
var import_ui = require("@syntax/ui");
var import_jsx_runtime = require("react/jsx-runtime");
var CHOICES = [
  { id: "a", label: "Always double every number in the sequence" },
  { id: "b", label: "Add the next consecutive step size each time (+1, +2, +3, +4)" },
  { id: "c", label: "Repeat the first two numbers forever" }
];
var WORKED_STEPS = [
  { heading: "Compare neighboring values", body: "From 1 to 2 adds +1. From 2 to 4 adds +2. From 4 to 7 adds +3." },
  { heading: "Predict the next jump", body: "The jump grows by 1 each time, so the next jump is +4." },
  { heading: "Compute the next value", body: "7 + 4 = 11. Checking the jump rule works across numbers, layouts, and schedules." }
];
function PatternDiagram() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figure", { style: { margin: 0 }, "data-starter-course-asset": "bundled-svg", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "svg",
    {
      viewBox: "0 0 420 120",
      role: "img",
      "aria-label": "Sequence nodes 1, 2, 4, 7 with jumps +1, +2, +3 leading to ?",
      style: { width: "100%", maxWidth: 420, height: "auto", display: "block" },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "2", y: "2", width: "416", height: "116", rx: "14", fill: "var(--surface-2, #f3f5f8)", stroke: "var(--border, #d8dee6)" }),
        [
          { x: 48, label: "1" },
          { x: 132, label: "2" },
          { x: 216, label: "4" },
          { x: 300, label: "7" },
          { x: 376, label: "?" }
        ].map((node, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "circle",
            {
              cx: node.x,
              cy: 68,
              r: 20,
              fill: index === 4 ? "var(--accent, #2563eb)" : "var(--surface, #ffffff)",
              stroke: "var(--accent, #2563eb)",
              strokeWidth: "2"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "text",
            {
              x: node.x,
              y: 74,
              textAnchor: "middle",
              fontSize: "15",
              fontWeight: "700",
              fill: index === 4 ? "#ffffff" : "var(--ink, #111827)",
              children: node.label
            }
          )
        ] }, node.label)),
        [
          { x: 90, label: "+1" },
          { x: 174, label: "+2" },
          { x: 258, label: "+3" },
          { x: 338, label: "+4" }
        ].map((jump) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "text",
          {
            x: jump.x,
            y: 34,
            textAnchor: "middle",
            fontSize: "13",
            fontWeight: "600",
            fill: "var(--accent, #2563eb)",
            children: jump.label
          },
          jump.label
        ))
      ]
    }
  ) });
}
function StarterLesson({ ctx }) {
  const [stage, setStage] = (0, import_react.useState)(0);
  const [choice, setChoice] = (0, import_react.useState)(null);
  const [status, setStatus] = (0, import_react.useState)("idle");
  const [saved, setSaved] = (0, import_react.useState)({ completed: false, bestStep: 0 });
  const [saveError, setSaveError] = (0, import_react.useState)(null);
  (0, import_react.useEffect)(() => {
    let active = true;
    void ctx.loadData().then((raw) => {
      if (!active || !raw || typeof raw !== "object") return;
      const data = raw;
      setSaved({
        completed: Boolean(data.completed),
        bestStep: typeof data.bestStep === "number" ? data.bestStep : 0
      });
    }).catch(() => void 0);
    return () => {
      active = false;
    };
  }, [ctx]);
  async function persistCompletion() {
    setSaveError(null);
    const next = { completed: true, bestStep: 2 };
    try {
      await ctx.saveData(next);
      await ctx.reportProgress({ completed: 1, total: 1, label: "1 / 1 lesson complete" });
      setSaved(next);
      setStage(2);
      ctx.playSound("complete");
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Could not save lesson progress.");
    }
  }
  function handleCheck() {
    if (!choice) return;
    if (choice === "b") {
      setStatus("correct");
      ctx.playSound("correct");
    } else {
      setStatus("incorrect");
      ctx.playSound("incorrect");
    }
  }
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    import_ui.LessonShell,
    {
      header: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        import_ui.LessonHeader,
        {
          title: "Spotting Growing Patterns",
          subtitle: "Starter Course",
          stepIndex: stage,
          stepCount: 3
        }
      ),
      footer: stage === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        import_ui.CheckBar,
        {
          status,
          feedback: status === "correct" ? "Right. Checking differences between neighbors reveals the +1, +2, +3, +4 rule." : status === "incorrect" ? "Look at the gap between 1 and 2 (+1), 2 and 4 (+2), and 4 and 7 (+3)." : void 0,
          primaryLabel: status === "correct" ? "Finish lesson" : "Check answer",
          primaryDisabled: !choice,
          onPrimary: () => {
            if (status === "correct") {
              void persistCompletion();
            } else {
              handleCheck();
            }
          },
          secondaryLabel: status === "incorrect" ? "Try again" : void 0,
          onSecondary: status === "incorrect" ? () => setStatus("idle") : void 0
        }
      ) : void 0,
      children: [
        saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Card, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { role: "alert", style: { margin: 0 }, children: saveError }) }),
        stage === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Card, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 8, alignItems: "center", marginBottom: 12 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Badge, { tone: "accent", children: "Lesson 1" }),
            saved.completed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Badge, { tone: "success", children: "Completed" })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { marginTop: 0 }, children: "Many real-world systems do not grow by the same fixed amount every step. Comparing the difference between neighboring steps makes changing growth easy to spot." }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PatternDiagram, {}),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: 16 }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Button, { variant: "primary", onClick: () => setStage(1), children: "Continue to question" }) })
        ] }),
        stage === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "grid", gap: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Card, { children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { marginTop: 0, fontWeight: 600 }, children: "Which rule explains the pattern 1, 2, 4, 7, 11?" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              import_ui.ChoiceGroup,
              {
                label: "Pattern rule choices",
                options: CHOICES,
                selected: choice ? [choice] : [],
                onToggle: (value) => {
                  setChoice(value);
                  if (status !== "idle") setStatus("idle");
                },
                evaluation: status,
                correctIds: ["b"]
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.WorkedSteps, { steps: WORKED_STEPS })
        ] }),
        stage === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          import_ui.CompletionCard,
          {
            title: "Lesson complete",
            subtitle: "You spotted the growing-step rule and recorded 1 / 1 lesson progress in Library.",
            stats: [{ label: "Lessons", value: "1 / 1" }],
            primaryLabel: "Review lesson",
            onPrimary: () => {
              setStage(0);
              setChoice(null);
              setStatus("idle");
            }
          }
        )
      ]
    }
  );
}
function activate(ctx) {
  ctx.registerScreen({
    id: "lesson-1",
    title: "Spotting Growing Patterns",
    kind: "course",
    subtitle: "A subject-neutral starter course with one interactive lesson and bundled diagram.",
    component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StarterLesson, { ctx })
  });
  ctx.registerCommand({
    id: "open-starter-course",
    title: "Open Starter Course",
    run: () => ctx.openScreen("lesson-1")
  });
}
