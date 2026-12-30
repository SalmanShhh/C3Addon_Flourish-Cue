// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by Set delay.
export const config = {
  isDeprecated: true,
  listName: "Set delays (deprecated)",
  displayText: "Set open delay {0} close delay {1} {2}",
  description: "Use Set delay instead.",
  params: [
    {
      id: "openDelay",
      name: "Open Delay",
      desc: "Wait before the open animation starts, in the unit chosen below.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "closeDelay",
      name: "Close Delay",
      desc: "Wait before the close animation starts, in the unit chosen below.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "unit",
      name: "Unit",
      desc: "Whether the delay values are given in seconds or milliseconds.",
      type: "combo",
      initialValue: "seconds",
      items: [{ seconds: "seconds" }, { ms: "ms" }],
    },
  ],
};

export const expose = true;

export default function (openDelay, closeDelay, unit) {
  // Combo param: 0 = seconds, 1 = ms.
  const scale = (unit === 1 || unit === "ms") ? 1 : 1000;
  this._openDelay = Math.max(openDelay * scale, 0);
  this._closeDelay = Math.max(closeDelay * scale, 0);
}
