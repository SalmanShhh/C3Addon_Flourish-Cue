export const config = {
  listName: "Skip animation",
  displayText: "Skip animation",
  description:
    "Jump to the end of the animation that is playing. On opened or On closed still triggers.",
  params: [],
};

export const expose = true;

export default function () {
  this._finishAnimation();
}
