// Deprecated in 1.1: hidden in the editor, kept so existing projects still work. Replaced by Set animation.
export const config = {
  isDeprecated: true,
  listName: "Set close animation (deprecated)",
  displayText: "Set close animation {0} easing {1} duration {2} {3}",
  description: "Use Set animation instead.",
  params: [
    {
      id: "type",
      name: "Type",
      desc: "Animation type for the close phase.",
      type: "combo",
      initialValue: "scale_down",
      items: [
        { fade: "Fade" },
        { scale_up: "Scale Up" },
        { scale_down: "Scale Down" },
        { slide_left: "Slide Left" },
        { slide_right: "Slide Right" },
        { slide_up: "Slide Up" },
        { slide_down: "Slide Down" },
        { pop: "Pop" },
        { none: "None" },
      ],
    },
    {
      id: "easing",
      name: "Easing",
      desc: "Easing curve for the close animation.",
      type: "combo",
      initialValue: "ease_in",
      items: [
        { linear: "Linear" },
        { ease_in: "Ease In" },
        { ease_out: "Ease Out" },
        { ease_in_out: "Ease In/Out" },
        { quadratic_out: "Quadratic Out" },
        { quartic_out: "Quartic Out" },
        { exponential_out: "Exponential Out" },
        { circular_out: "Circular Out" },
        { back_out: "Back Out" },
        { elastic_out: "Elastic Out" },
        { bounce_out: "Bounce Out" },
      ],
    },
    {
      id: "duration",
      name: "Duration",
      desc: "Close animation duration, in the unit chosen below.",
      type: "number",
      initialValue: "0.2",
    },
    {
      id: "unit",
      name: "Unit",
      desc: "Whether the duration value is given in seconds or milliseconds.",
      type: "combo",
      initialValue: "seconds",
      items: [{ seconds: "seconds" }, { ms: "ms" }],
    },
  ],
};

export const expose = true;

export default function (type, easing, duration, unit) {
  // Combo param: 0 = seconds, 1 = ms.
  const ms = (unit === 1 || unit === "ms") ? duration : duration * 1000;
  this._setCloseAnimation(type, easing, ms);
}
