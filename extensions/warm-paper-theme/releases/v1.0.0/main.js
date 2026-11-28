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
var THEME_CSS = `
:root {
  --surface: #faf6ee;
  --secondary: #f1eadc;
  --accent-blue: #9a3412;
}
:root[data-theme='dark'] {
  --surface: #1b1917;
  --secondary: #26221e;
  --accent-blue: #fb923c;
}
:root[data-warm-paper-accent='high'] {
  --border: color-mix(in srgb, #9a3412 28%, transparent);
}
`;
var activate = (context) => {
  context.registerStyles({
    id: "warm-paper",
    scope: "global",
    css: THEME_CSS
  });
  let highContrast = false;
  context.registerCommand({
    id: "toggle-paper-contrast",
    title: "Warm Paper: Toggle Accent Border",
    run: () => {
      highContrast = !highContrast;
      if (typeof document !== "undefined") {
        if (highContrast) document.documentElement.dataset.warmPaperAccent = "high";
        else delete document.documentElement.dataset.warmPaperAccent;
      }
    }
  });
  context.onDispose(() => {
    if (typeof document !== "undefined") {
      delete document.documentElement.dataset.warmPaperAccent;
    }
  });
};
