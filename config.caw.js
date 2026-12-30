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
export const description = "Open and close animations for any object: popups, menus, buttons and messages. Works on its own or together with UIDirector screens and popups.";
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
  Playback: "Open and close",
  Config: "Animation settings",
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
//  9=slideDistance 10=hideWhenClosed
// Properties and combo items are read by position: only ever add new ones at the end.
export const properties = [
  {
    type: PROPERTY_TYPE.CHECK,
    id: "startHidden",
    name: "Start Hidden",
    desc: "Start closed, for things you open later such as a popup. Leave off for things that are on screen from the start.",
    options: {
      initialValue: false,
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "openAnimation",
    name: "Open Animation",
    desc: "How the object appears.",
    options: {
      initialValue: "scale_up",
      items: [
        { fade: "Fade" },
        { scale_up: "Scale from small" },
        { scale_down: "Scale from large" },
        { slide_left: "Slide left" },
        { slide_right: "Slide right" },
        { slide_up: "Slide up" },
        { slide_down: "Slide down" },
        { pop: "Pop" },
        { none: "None (instant)" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "openEasing",
    name: "Open Easing",
    desc: "How the open animation speeds up and slows down. Back, Elastic and Bounce overshoot or bounce.",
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
    desc: "Length of the open animation in milliseconds. 1000 = 1 second.",
    options: {
      initialValue: 300,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "openDelay",
    name: "Open Delay (ms)",
    desc: "Wait this long before the open animation starts. Give each object a longer delay to open them one after another.",
    options: {
      initialValue: 0,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "closeAnimation",
    name: "Close Animation",
    desc: "How the object disappears. Reverse of opening plays the open animation backwards.",
    options: {
      initialValue: "scale_up",
      items: [
        { fade: "Fade" },
        { scale_up: "Scale to small" },
        { scale_down: "Scale to large" },
        { slide_left: "Slide left" },
        { slide_right: "Slide right" },
        { slide_up: "Slide up" },
        { slide_down: "Slide down" },
        { pop: "Pop" },
        { none: "None (instant)" },
        { reverse_open: "Reverse of opening" },
      ],
    },
  },
  {
    type: PROPERTY_TYPE.COMBO,
    id: "closeEasing",
    name: "Close Easing",
    desc: "How the close animation speeds up and slows down.",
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
    desc: "Length of the close animation in milliseconds. 1000 = 1 second.",
    options: {
      initialValue: 200,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "closeDelay",
    name: "Close Delay (ms)",
    desc: "Wait this long before the close animation starts.",
    options: {
      initialValue: 0,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.INTEGER,
    id: "slideDistance",
    name: "Slide Distance (px)",
    desc: "How far the slide animations move the object. 0 = automatic: its size plus 100 pixels.",
    options: {
      initialValue: 0,
      minValue: 0,
    },
  },
  {
    type: PROPERTY_TYPE.CHECK,
    id: "hideWhenClosed",
    name: "Hide When Closed",
    desc: "Make the object invisible once it is closed. Turn off for a drawer that should stay partly on screen.",
    options: {
      initialValue: true,
    },
  },
];
