export const config = {
  listName: "Set delay",
  displayText: "Set {0} delay to {1} seconds",
  description:
    "Wait before the animation starts. To open objects one after another, use a different delay for each one, such as Self.IID * 0.1.",
  params: [
    {
      id: "when",
      name: "When",
      desc: "Which animation waits.",
      type: "combo",
      initialValue: "opening",
      items: [
        { opening: "opening" },
        { closing: "closing" },
        { both: "opening and closing" },
      ],
    },
    {
      id: "seconds",
      name: "Seconds",
      desc: "How long to wait, in seconds.",
      type: "number",
      initialValue: "0.1",
    },
  ],
};

export const expose = true;

export default function (when, seconds) {
  this._setDelay(when, seconds);
}
