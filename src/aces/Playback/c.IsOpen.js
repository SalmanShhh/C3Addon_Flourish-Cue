export const config = {
  isInvertible: true,
  listName: "Is open",
  displayText: "Is open",
  description:
    "True while the object is open or opening. Invert it for closed or closing.",
  params: [],
};

export const expose = true;

export default function () {
  return this._isOpenOrOpening();
}
