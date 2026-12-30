export const config = {
  isTrigger: true,
  listName: "On opening",
  displayText: "On opening",
  description:
    "Triggered when the open animation starts, after its delay. A good place to play a sound.",
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
