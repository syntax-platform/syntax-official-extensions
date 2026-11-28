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
var import_jsx_runtime = require("react/jsx-runtime");
function readSavedText(raw) {
  if (raw && typeof raw === "object" && !Array.isArray(raw) && typeof raw.text === "string") {
    return {
      text: raw.text,
      updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : void 0
    };
  }
  return { text: "" };
}
function formatError(error) {
  return error instanceof Error ? error.message : String(error);
}
function createQuickNotesScreen(context) {
  return function QuickNotesScreen() {
    const [text, setText] = (0, import_react.useState)("");
    const [phase, setPhase] = (0, import_react.useState)("loading");
    const [errorMessage, setErrorMessage] = (0, import_react.useState)();
    const [updatedAt, setUpdatedAt] = (0, import_react.useState)();
    const timerRef = (0, import_react.useRef)();
    const dirtyRef = (0, import_react.useRef)(false);
    const latestTextRef = (0, import_react.useRef)("");
    const seqRef = (0, import_react.useRef)(0);
    const loadNotes = (0, import_react.useCallback)(async () => {
      if (context.signal.aborted) return;
      setPhase("loading");
      setErrorMessage(void 0);
      try {
        const raw = await context.loadData();
        if (context.signal.aborted) return;
        const loaded = readSavedText(raw);
        latestTextRef.current = loaded.text;
        dirtyRef.current = false;
        setText(loaded.text);
        setUpdatedAt(loaded.updatedAt);
        setPhase(loaded.updatedAt ? "saved" : "ready");
      } catch (error) {
        if (context.signal.aborted) return;
        setErrorMessage(formatError(error));
        setPhase("load-error");
      }
    }, []);
    const persist = (0, import_react.useCallback)(async (nextText) => {
      if (context.signal.aborted) return;
      const seq = ++seqRef.current;
      setPhase("saving");
      setErrorMessage(void 0);
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const payload = { text: nextText, updatedAt: now };
      try {
        await context.saveData(payload);
        if (seq !== seqRef.current || nextText !== latestTextRef.current || context.signal.aborted) return;
        dirtyRef.current = false;
        setUpdatedAt(now);
        setPhase("saved");
      } catch (error) {
        if (seq !== seqRef.current || context.signal.aborted) return;
        setErrorMessage(formatError(error));
        setPhase("save-error");
      }
    }, []);
    const flushPending = (0, import_react.useCallback)(() => {
      if (timerRef.current !== void 0) {
        window.clearTimeout(timerRef.current);
        timerRef.current = void 0;
      }
      if (dirtyRef.current && !context.signal.aborted) {
        void persist(latestTextRef.current);
      }
    }, [persist]);
    (0, import_react.useEffect)(() => {
      void loadNotes();
      const onVisibilityChange = () => {
        if (document.visibilityState === "hidden") flushPending();
      };
      window.addEventListener("pagehide", flushPending);
      document.addEventListener("visibilitychange", onVisibilityChange);
      return () => {
        window.removeEventListener("pagehide", flushPending);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        if (timerRef.current !== void 0) {
          window.clearTimeout(timerRef.current);
          timerRef.current = void 0;
        }
        if (dirtyRef.current && !context.signal.aborted) {
          void context.saveData({
            text: latestTextRef.current,
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }).catch(() => void 0);
        }
      };
    }, [loadNotes, flushPending]);
    function handleChange(nextText) {
      seqRef.current += 1;
      setText(nextText);
      latestTextRef.current = nextText;
      dirtyRef.current = true;
      setPhase("saving");
      setErrorMessage(void 0);
      if (timerRef.current !== void 0) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = void 0;
        void persist(latestTextRef.current);
      }, 250);
    }
    const statusLabel = phase === "loading" ? "Loading notes..." : phase === "load-error" ? "Could not load" : phase === "saving" ? "Saving..." : phase === "saved" ? "Saved" : phase === "save-error" ? "Save failed" : "Ready";
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const isError = phase === "load-error" || phase === "save-error";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "section",
      {
        "aria-label": "Quick Notes",
        style: {
          maxWidth: "760px",
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          gap: "16px"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "header",
            {
              style: {
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { style: { fontSize: "24px", fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }, children: "Quick Notes" }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { style: { color: "var(--muted)", fontSize: "14px", marginTop: "4px" }, children: "Plain-text scratchpad stored locally on this device." })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "div",
                  {
                    role: "status",
                    "aria-live": "polite",
                    style: {
                      fontSize: "13px",
                      fontWeight: 600,
                      color: isError ? "color-mix(in srgb, #ef4444 75%, var(--text))" : "var(--muted)"
                    },
                    children: [
                      statusLabel,
                      updatedAt && phase === "saved" ? ` \xB7 ${wordCount} ${wordCount === 1 ? "word" : "words"}` : ""
                    ]
                  }
                )
              ]
            }
          ),
          phase === "load-error" && errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              role: "alert",
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
                padding: "12px 14px",
                borderRadius: "12px",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                background: "rgba(239, 68, 68, 0.1)",
                fontSize: "13.5px"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  "Could not load your saved notes: ",
                  errorMessage
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "sx-btn-secondary sx-btn-sm",
                    onClick: () => void loadNotes(),
                    children: "Retry load"
                  }
                )
              ]
            }
          ),
          phase === "save-error" && errorMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              role: "alert",
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "12px",
                flexWrap: "wrap",
                padding: "12px 14px",
                borderRadius: "12px",
                border: "1px solid rgba(239, 68, 68, 0.4)",
                background: "rgba(239, 68, 68, 0.1)",
                fontSize: "13.5px"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
                  "Could not save your notes: ",
                  errorMessage
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: "sx-btn-secondary sx-btn-sm",
                    onClick: () => void persist(latestTextRef.current),
                    children: "Retry save"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "textarea",
            {
              "aria-label": "Quick Notes scratchpad",
              placeholder: "Write your notes here...",
              value: text,
              disabled: phase === "loading" || phase === "load-error",
              onChange: (event) => handleChange(event.target.value),
              onBlur: flushPending,
              rows: 14,
              style: {
                width: "100%",
                minHeight: "320px",
                padding: "16px 18px",
                borderRadius: "14px",
                border: "1px solid var(--border)",
                background: "var(--surface)",
                color: "var(--text)",
                fontFamily: "var(--font-sans)",
                fontSize: "15px",
                lineHeight: 1.6,
                resize: "vertical",
                outlineOffset: "2px"
              }
            }
          )
        ]
      }
    );
  };
}
var activate = (context) => {
  context.registerScreen({
    id: "notes",
    title: "Quick Notes",
    component: createQuickNotesScreen(context)
  });
  context.registerCommand({
    id: "open-notes",
    title: "Open Quick Notes",
    run: () => context.openScreen("notes")
  });
};
