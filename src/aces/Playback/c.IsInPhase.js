export const config = {
  listName: "Is in phase",
  displayText: "Is in phase {0}",
  description: "True when the current animation phase matches the given value.",
  isInvertible: true,
  params: [
    {
      id: "phase",
      name: "Phase",
      desc: "The phase to check against.",
      type: "combo",
      initialValue: "opening",
      items: [
        { opening: "Opening" },
        { closing: "Closing" },
        { idle: "Idle" },
      ],
    },
  ],
};

export const expose = true;

export default function (phase) {
  return this._isInPhase(phase);
}
