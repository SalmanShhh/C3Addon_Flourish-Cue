export const config = {
  listName: "Recapture resting state",
  displayText: "Recapture resting state",
  description:
    "Re-record the object's current position, size, and opacity as the resting target. Call after repositioning an object at runtime.",
  params: [],
};

export const expose = true;

export default function () {
  this._captureRestingState();
}
