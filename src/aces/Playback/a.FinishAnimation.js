export const config = {
  listName: "Finish animation",
  displayText: "Finish current animation instantly",
  description:
    "Jump the current animation to its end state immediately and fire the complete trigger.",
  params: [],
};

export const expose = true;

export default function () {
  this._finishAnimation();
}
