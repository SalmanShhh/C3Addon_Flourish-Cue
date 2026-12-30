export const config = {
  highlight: true,
  isTrigger: true,
  listName: "On closed",
  displayText: "On closed",
  description:
    "Triggered when the close animation has finished and the object is hidden. Destroy the object here if you no longer need it.",
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
