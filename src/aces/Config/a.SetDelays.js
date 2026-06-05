export const config = {
  listName: "Set delays",
  displayText: "Set open delay {0} s  close delay {1} s",
  description:
    "Set the open and close delays. Stagger objects on a page by giving each an incrementing open delay.",
  params: [
    {
      id: "openDelay",
      name: "Open Delay (s)",
      desc: "Seconds to wait before the open animation starts.",
      type: "number",
      initialValue: "0",
    },
    {
      id: "closeDelay",
      name: "Close Delay (s)",
      desc: "Seconds to wait before the close animation starts.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (openDelay, closeDelay) {
  this._openDelay = Math.max(openDelay * 1000, 0);
  this._closeDelay = Math.max(closeDelay * 1000, 0);
}
