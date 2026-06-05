export const config = {
  listName: "Snap close",
  displayText: "Snap to closed (no animation)",
  description: "Instantly place the object in its hidden state with no animation.",
  params: [],
};

export const expose = true;

export default function () {
  this._snapClose();
}
