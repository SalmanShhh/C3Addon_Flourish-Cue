export const config = {
  listName: "Set slide distance",
  displayText: "Set slide distance to {0} px",
  description:
    "Override the slide distance for slide animations. Set to 0 for auto (object size + 100 px buffer).",
  params: [
    {
      id: "pixels",
      name: "Pixels",
      desc: "Slide distance in pixels. 0 = auto (object bounding-box + 100 px).",
      type: "number",
      initialValue: "0",
    },
  ],
};

export const expose = true;

export default function (pixels) {
  this._slideDistance = Math.max(pixels, 0);
}
