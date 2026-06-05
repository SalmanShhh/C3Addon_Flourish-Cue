import {
  ADDON_CATEGORY,
  ADDON_TYPE,
  PLUGIN_TYPE,
  PROPERTY_TYPE,
} from "./template/enums.js";
import _version from "./version.js";
export const addonType = ADDON_TYPE.BEHAVIOR;
export const type = PLUGIN_TYPE.OBJECT;
export const id = "salmanshh_flourishcue";
export const name = "FlourishCue";
export const version = _version;
export const minConstructVersion = undefined;
export const author = "SalmanShh";
export const website = "https://www.construct.net";
export const documentation = "https://www.construct.net";
export const description = "Per-object open/close animations that play in time with UIDirector page transitions. Animate each UI object independently with its own type, easing, duration, and delay.";
export const category = ADDON_CATEGORY.GENERAL;

export const hasDomside = false;
export const files = {
  extensionScript: {
    enabled: false, // set to false to disable the extension script
    watch: true, // set to true to enable live reload on changes during development
    targets: ["x86", "x64"],
    // you don't need to change this, the build step will rename the dll for you. Only change this if you change the name of the dll exported by Visual Studio
    name: "MyExtension",
  },
  fileDependencies: [],
  remoteFileDependencies: [
    // {
    //   src: "https://example.com/api.js", // Must use https:// or same-protocol // URLs. http:// is not allowed.
    //   type: "" // Optional: "" or "module". Empty string or omit for classic script.
    // }
  ],
  cordovaPluginReferences: [],
  cordovaResourceFiles: [],
};

// categories that are not filled will use the folder name
export const aceCategories = {
  Playback: "Playback",
  Config: "Config",
};

export const info = {
  // icon: "icon.svg",
  // PLUGIN world only
  // defaultImageUrl: "default-image.png",
  Set: {
    // COMMON to all
    CanBeBundled: true,
    IsDeprecated: false,
    GooglePlayServicesEnabled: false,

    // BEHAVIOR only
    IsOnlyOneAllowed: true,

    // PLUGIN world only
    IsResizable: false,
    IsRotatable: false,
    Is3D: false,
    HasImage: false,
    IsTiled: false,
    SupportsZElevation: false,
    SupportsColor: false,
    SupportsEffects: false,
    MustPreDraw: false,

    // PLUGIN object only
    IsSingleGlobal: true,
  },
  // PLUGIN only
  AddCommonACEs: {
    Position: false,
    SceneGraph: false,
    Size: false,
    Angle: false,
    Appearance: false,
    ZOrder: false,
  },
};

// Property indices: 0=startHidden
//  1=openAnimation 2=openEasing 3=openDuration 4=openDelay
//  5=closeAnimation 6=closeEasing 7=closeDuration 8=closeDelay
export const properties = [
  {
    type: PROPERTY_TYPE.CHECK,
    id: "startHidden",
    name: "Start Hidden",
    desc: "Begin in the closed state at layout start, ready to be played open. Set true for popups/dialogs; leave false for elements that should be visible on load.",
    options: {
      initialValue: false,
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "openAnimation",
    name: "Open Animation",
    desc: "Animation type played when the object opens.",
    options: {
      initialValue: "scale_up",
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
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "openEasing",
    name: "Open Easing",
    desc: "Easing curve for the open animation.",
    options: {
      initialValue: "back_out",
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
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "openDuration",
    name: "Open Duration (ms)",
    desc: "Length of the open animation in milliseconds.",
    options: {
      initialValue: 300,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "openDelay",
    name: "Open Delay (ms)",
    desc: "Wait before the open animation starts. Stagger objects on a page by incrementing this.",
    options: {
      initialValue: 0,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "closeAnimation",
    name: "Close Animation",
    desc: "Animation type played when the object closes.",
    options: {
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
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "closeEasing",
    name: "Close Easing",
    desc: "Easing curve for the close animation.",
    options: {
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
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "closeDuration",
    name: "Close Duration (ms)",
    desc: "Length of the close animation in milliseconds.",
    options: {
      initialValue: 200,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "closeDelay",
    name: "Close Delay (ms)",
    desc: "Wait before the close animation starts.",
    options: {
      initialValue: 0,
      minValue: 0,
    },
  },
];
