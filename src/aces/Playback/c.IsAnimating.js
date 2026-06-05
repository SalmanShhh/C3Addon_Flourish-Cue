export const config = {
  listName: "Is animating",
  displayText: "Is animating",
  description: "True while an open or close animation is currently running.",
  isInvertible: true,
  params: [],
};

export const expose = true;

export default function () {
  return this._phase !== "idle";
}
