export const config = {
  listName: "Toggle open",
  displayText: "Toggle open",
  description:
    "Close the object if it is open, open it if it is closed. Useful for one button or key that does both.",
  params: [],
};

export const expose = true;

export default function () {
  this._toggle();
}
