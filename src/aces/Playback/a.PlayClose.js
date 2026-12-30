export const config = {
  highlight: true,
  listName: "Close",
  displayText: "Close",
  description:
    "Hide the object with its close animation. Does nothing if it is already closed. On a UIDirector layer this happens by itself.",
  params: [],
};

export const expose = true;

export default function () {
  this._playClose(null);
}
