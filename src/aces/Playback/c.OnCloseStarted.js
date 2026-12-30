export const config = {
  isTrigger: true,
  listName: "On closing",
  displayText: "On closing",
  description:
    "Triggered when the close animation starts, after its delay. A good place to play a sound.",
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
