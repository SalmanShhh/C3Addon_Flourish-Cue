export const config = {
  listName: "Update open position",
  displayText: "Use the current position and size when open",
  description:
    "Call this after your events move or resize the object, so that it opens there from now on. Also works while the object is closed.",
  params: [],
};

export const expose = true;

export default function () {
  this._updateRestingState();
}
