export const config = {
  listName: "Set slide distance",
  displayText: "Set slide distance to {0} pixels",
  description:
    "Set how far the slide animations move the object.",
  params: [
    {
      id: "pixels",
      name: "Pixels",
      desc: "Distance in pixels. 0 = automatic: the size of the object plus 100.",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (pixels) {
  this._slideDistance = Math.max(pixels, 0);
}
