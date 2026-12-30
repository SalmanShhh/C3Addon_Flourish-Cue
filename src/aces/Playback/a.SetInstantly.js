export const config = {
  listName: "Set open or closed",
  displayText: "Set {0} (no animation)",
  description:
    "Show or hide the object at once, without an animation and without triggers.",
  params: [
    {
      id: "state",
      name: "State",
      desc: "Open shows the object, closed hides it.",
      type: "combo",
      initialValue: "open",
      items: [
        { open: "open" },
        { closed: "closed" },
      ],
    },
  ],
};

export const expose = true;

export default function (state) {
  // Combo param: 0 = open, 1 = closed.
  this._setInstantly(state === 0 || state === "open");
}
