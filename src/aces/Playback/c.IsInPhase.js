export const config = {
  isInvertible: true,
  listName: "Is animating",
  displayText: "Is {0}",
  description:
    "Check whether the object is opening, closing or not animating.",
  params: [
    {
      id: "phase",
      name: "State",
      desc: "What to check for.",
      type: "combo",
      initialValue: "any",
      items: [
        { opening: "opening" },
        { closing: "closing" },
        { idle: "not animating" },
        { any: "opening or closing" },
      ],
    },
  ],
};

export const expose = true;

export default function (phase) {
  return this._isInPhase(phase);
}
