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
var BIT_VALUES = [8, 4, 2, 1];
var BINARY_OPTIONS = [
  { id: "a", label: "8", detail: "1000 in binary" },
  { id: "b", label: "10", detail: "8 + 2 = 10" },
  { id: "c", label: "12", detail: "1100 in binary" },
  { id: "d", label: "15", detail: "1111 in binary" }
];
function createBinaryBasicsScreen(context) {
  return function BinaryBasicsScreen() {
    const [step, setStep] = (0, import_react.useState)(0);
    const [bits, setBits] = (0, import_react.useState)([false, false, false, false]);
    const [bitEval, setBitEval] = (0, import_react.useState)("idle");
    const [choiceSelected, setChoiceSelected] = (0, import_react.useState)([]);
    const [choiceEval, setChoiceEval] = (0, import_react.useState)("idle");
    const [completed, setCompleted] = (0, import_react.useState)(false);
    const [saveStatus, setSaveStatus] = (0, import_react.useState)("idle");
    const [saveError, setSaveError] = (0, import_react.useState)();
    (0, import_react.useEffect)(() => {
      let alive = true;
      void context.loadData().then((raw) => {
        if (!alive || context.signal.aborted) return;
        if (raw && typeof raw === "object" && !Array.isArray(raw) && raw.completed === true) {
          setCompleted(true);
          setSaveStatus("saved");
        }
      }).catch(() => void 0);
      return () => {
        alive = false;
      };
    }, []);
    const decimalValue = bits.reduce((sum, on, idx) => sum + (on ? BIT_VALUES[idx] : 0), 0);
    const binaryText = bits.map((on) => on ? "1" : "0").join("");
    async function completeCourse() {
      setStep(2);
      setSaveStatus("saving");
      setSaveError(void 0);
      context.playSound("complete");
      try {
        await context.saveData({ completed: true });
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
    if (step === 2) {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.LessonShell, { children: [
        saveStatus === "error" && saveError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Card, { tone: "secondary", role: "alert", style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
            "Could not save lesson progress: ",
            saveError
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Button, { variant: "secondary", size: "sm", onClick: () => void completeCourse(), children: "Retry save" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          import_ui.CompletionCard,
          {
            title: "Lesson Complete: Binary & Logic Basics",
            subtitle: "You built a 4-bit binary number using place values and converted 1010 to decimal 10.",
            stats: [
              { label: "Subject", value: "Computer Science" },
              { label: "Progress", value: "1 / 1" },
              { label: "Status", value: saveStatus === "saved" ? "Saved" : saveStatus === "error" ? "Save failed" : "Saving..." }
            ],
            primaryLabel: "Review lesson",
            onPrimary: () => {
              setStep(0);
              setBits([false, false, false, false]);
              setBitEval("idle");
              setChoiceSelected([]);
              setChoiceEval("idle");
            }
          }
        )
      ] });
    }
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      import_ui.LessonShell,
      {
        header: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          import_ui.LessonHeader,
          {
            title: "Binary & Logic Basics",
            subtitle: "Computer Science \xB7 4-bit place values",
            stepIndex: step,
            stepCount: 2,
            rightSlot: completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_ui.Badge, { tone: "success", children: "Completed" }) : void 0
          }
        ),
        footer: step === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          import_ui.CheckBar,
          {
            status: bitEval,
            feedback: bitEval === "correct" ? "Correct! 0101 equals 4 + 1 = 5." : bitEval === "incorrect" ? `Current total is ${decimalValue} (${binaryText}). Aim for 5.` : `Toggle the bits to make decimal 5 (currently ${decimalValue}).`,
            primaryLabel: bitEval === "correct" ? "Continue" : "Check bits",
            onPrimary: () => {
              if (bitEval === "correct") {
                context.playSound("click");
                setStep(1);
                return;
              }
              if (decimalValue === 5) {
                context.playSound("correct");
                setBitEval("correct");
              } else {
                context.playSound("incorrect");
                setBitEval("incorrect");
              }
            }
          }
        ) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          import_ui.CheckBar,
          {
            status: choiceEval,
            feedback: choiceEval === "correct" ? "Correct! 1010 in binary is 8 + 0 + 2 + 0 = 10." : choiceEval === "incorrect" ? "Add the place values where a 1 appears: 8 and 2." : "Choose the decimal value of 1010.",
            primaryLabel: choiceEval === "correct" ? "Finish lesson" : choiceEval === "incorrect" ? "Try again" : "Check answer",
            primaryDisabled: choiceEval === "idle" && choiceSelected.length === 0,
            onPrimary: () => {
              if (choiceEval === "correct") {
                void completeCourse();
                return;
              }
              if (choiceEval === "incorrect") {
                setChoiceEval("idle");
                setChoiceSelected([]);
                return;
              }
              if (choiceSelected[0] === "b") {
                context.playSound("correct");
                setChoiceEval("correct");
              } else {
                context.playSound("incorrect");
                setChoiceEval("incorrect");
              }
            }
          }
        ),
        children: step === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Card, { style: { display: "flex", flexDirection: "column", gap: "16px" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { style: { fontSize: "16px", margin: 0 }, children: [
            "Each bit represents a power of 2. Flip the switches below to build the decimal number ",
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "5" }),
            "."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: "14px", flexWrap: "wrap" }, children: BIT_VALUES.map((val, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              style: {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
                padding: "12px 16px",
                borderRadius: "12px",
                border: "1px solid var(--border)",
                background: "var(--secondary)",
                minWidth: "88px"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { fontSize: "12px", color: "var(--muted)", fontWeight: 600 }, children: [
                  "Place ",
                  val
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  import_ui.Toggle,
                  {
                    label: `Bit ${val}`,
                    checked: bits[idx],
                    onChange: (checked) => {
                      setBitEval("idle");
                      setBits((prev) => {
                        const next = [...prev];
                        next[idx] = checked;
                        return next;
                      });
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontFamily: "var(--font-mono)" }, children: bits[idx] ? "1" : "0" })
              ]
            },
            val
          )) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Badge, { tone: "neutral", children: [
              "Binary: ",
              binaryText
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Badge, { tone: "accent", children: [
              "Decimal: ",
              decimalValue
            ] })
          ] })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            import_ui.WorkedSteps,
            {
              steps: [
                {
                  heading: "Write the 4-bit place values",
                  summary: "8, 4, 2, 1",
                  body: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "From left to right, a 4-bit binary number uses place values ",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "8, 4, 2, 1" }),
                    "."
                  ] })
                },
                {
                  heading: "Add only the active bits in 1010",
                  summary: "8 + 2 = 10",
                  body: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                    "The 1s sit in the 8s place and the 2s place, giving ",
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "8 + 2 = 10" }),
                    "."
                  ] })
                }
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_ui.Card, { style: { display: "flex", flexDirection: "column", gap: "14px" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { fontSize: "17px", fontWeight: 600, margin: 0 }, children: "What decimal value does the binary number 1010 represent?" }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              import_ui.ChoiceGroup,
              {
                label: "Binary to decimal options",
                options: BINARY_OPTIONS,
                selected: choiceSelected,
                evaluation: choiceEval,
                correctIds: ["b"],
                onToggle: (id) => setChoiceSelected([id])
              }
            )
          ] })
        ] })
      }
    );
  };
}
var activate = (context) => {
  context.registerScreen({
    id: "binary-lesson",
    title: "Binary & Logic Basics",
    kind: "course",
    subtitle: "Computer Science \xB7 4-bit binary numbers",
    component: createBinaryBasicsScreen(context)
  });
  context.registerCommand({
    id: "open-binary-basics",
    title: "Open Binary & Logic Basics",
    run: () => context.openScreen("binary-lesson")
  });
};
