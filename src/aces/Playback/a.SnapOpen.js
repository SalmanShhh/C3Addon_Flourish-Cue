export const config = {
  listName: "Snap open",
  displayText: "Snap to open (no animation)",
  description: "Instantly place the object at its resting state with no animation.",
  params: [],
};

export const expose = true;

export default function () {
  this._snapOpen();
}
