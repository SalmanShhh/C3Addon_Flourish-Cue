export const config = {
  listName: "On close started",
  displayText: "On close started",
  description:
    "Triggered when the close animation begins (after any close delay elapses). Wire Audio: Play here for frame-accurate sound.",
  isTrigger: true,
  params: [],
};

export const expose = false;

export default function () {
  return true;
}
