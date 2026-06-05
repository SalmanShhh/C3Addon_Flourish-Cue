export const config = {
  listName: "Play close",
  displayText: "Play close animation",
  description: "Play the close animation. For standalone use without UIDirector.",
  params: [],
};

export const expose = true;

export default function () {
  this._playClose(null);
}
