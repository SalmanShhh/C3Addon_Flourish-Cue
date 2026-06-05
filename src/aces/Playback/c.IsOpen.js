export const config = {
  listName: "Is open",
  displayText: "Is open",
  description:
    "True when the object is at or animating toward the resting (open) state.",
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._phase === "opening" || (this._phase === "idle" && this._openState);
}
