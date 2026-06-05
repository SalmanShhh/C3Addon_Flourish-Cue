export const config = {
  listName: "On open complete",
  displayText: "On open complete",
  description: "Triggered when the open animation finishes and the object is at its resting state.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
