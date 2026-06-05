export const config = {
  listName: "Play open",
  displayText: "Play open animation",
  description: "Play the open animation. For standalone use without UIDirector.",
  params: [],
};

export const expose = true;

export default function () {
  this._playOpen(null);
}
