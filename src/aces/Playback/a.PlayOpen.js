export const config = {
  highlight: true,
  listName: "Open",
  displayText: "Open",
  description:
    "Show the object with its open animation. An object that is already open plays the animation again. On a UIDirector layer this happens by itself.",
  params: [],
};

export const expose = true;

export default function () {
  this._playOpen(null);
}
