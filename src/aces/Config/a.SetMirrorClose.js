// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by Set animation (closing, Reverse of opening).
export const config = {
  isDeprecated: true,
  listName: "Set mirror close (deprecated)",
  displayText: "Set mirror close: {0}",
  description: "Use Set animation (closing, Reverse of opening) instead.",
  params: [
    {
      id: "enabled",
      name: "Enabled",
      desc: "Enable or disable mirror close.",
      type: "boolean",
      initialValue: "false",
    },
  ],
};

export const expose = true;

export default function (enabled) {
  this._mirrorClose = !!enabled;
}
