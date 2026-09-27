<img src="./src/icon.svg" width="100" /><br>
# FlourishCue
<i>Per-object open/close animations that play in time with UIDirector page transitions. Animate each UI object independently with its own type, easing, duration, and delay.</i> <br>
### Version 1.0.2.0

[<img src="https://placehold.co/200x50/4493f8/FFF?text=Download&font=montserrat" width="200"/>](https://github.com/SalmanShhh/C3Addon_Flourish-Cue/releases/download/salmanshh_flourishcue-1.0.2.0.c3addon/salmanshh_flourishcue-1.0.2.0.c3addon)
<br>
<sub> [See all releases](https://github.com/SalmanShhh/C3Addon_Flourish-Cue/releases) </sub> <br>

#### What's New in 1.0.2.0
- **Changed:** - When UIDirector plays an object ({ unscaled: true }), it animates on real time, so pause screens (timescale 0) still animate. Play open/close actions still follow game time.
- **Fixed:** - Animation and easing properties (and Set open/close animation) arrive as combo indices and silently fell back to no visible animation.
- **Fixed:** - The seconds/ms unit in Set open/close animation and Set delays was never recognised, so ms values were treated as seconds.
- **Fixed:** - Is in phase never matched, because the phase combo index was compared to a string.

<sub>[View full changelog](#changelog)</sub>

---
<b><u>Author:</u></b> SalmanShh <br>
<sub>Made using [CAW](https://marketplace.visualstudio.com/items?itemName=skymen.caw) </sub><br>

## Table of Contents
- [Usage](#usage)
- [Examples Files](#examples-files)
- [Properties](#properties)
- [Actions](#actions)
- [Conditions](#conditions)
- [Expressions](#expressions)
---
## Usage
To build the addon, run the following commands:

```
npm i
npm run build
```

To run the dev server, run

```
npm i
npm run dev
```

## Examples Files

---
## Properties
| Property Name | Description | Type |
| --- | --- | --- |
| Start Hidden | Begin in the closed state at layout start, ready to be played open. Set true for popups/dialogs; leave false for elements that should be visible on load. | check |
| Open Animation | Animation type played when the object opens. | combo |
| Open Easing | Easing curve for the open animation. | combo |
| Open Duration (ms) | Length of the open animation in milliseconds. | integer |
| Open Delay (ms) | Wait before the open animation starts. Stagger objects on a page by incrementing this. | integer |
| Close Animation | Animation type played when the object closes. | combo |
| Close Easing | Easing curve for the close animation. | combo |
| Close Duration (ms) | Length of the close animation in milliseconds. | integer |
| Close Delay (ms) | Wait before the close animation starts. | integer |


---
## Actions
| Action | Description | Params
| --- | --- | --- |
| Recapture resting state | Re-record the object's current position, size, and opacity as the resting target. Call after repositioning an object at runtime. |  |
| Set close animation | Override the close animation type, easing, and duration at runtime. | Type             *(combo)* <br>Easing             *(combo)* <br>Duration             *(number)* <br>Unit             *(combo)* <br> |
| Set delays | Set the open and close delays. Stagger objects on a page by giving each an incrementing open delay. | Open Delay             *(number)* <br>Close Delay             *(number)* <br>Unit             *(combo)* <br> |
| Set mirror close | When enabled, the close animation reverses the open animation direction instead of using the configured close animation. | Enabled             *(boolean)* <br> |
| Set open animation | Override the open animation type, easing, and duration at runtime. | Type             *(combo)* <br>Easing             *(combo)* <br>Duration             *(number)* <br>Unit             *(combo)* <br> |
| Set slide distance | Override the slide distance for slide animations. Set to 0 for auto (object size + 100 px buffer). | Pixels             *(number)* <br> |
| Finish animation | Jump the current animation to its end state immediately and fire the complete trigger. |  |
| Play close | Play the close animation. For standalone use without UIDirector. |  |
| Play open | Play the open animation. For standalone use without UIDirector. |  |
| Snap close | Instantly place the object in its hidden state with no animation. |  |
| Snap open | Instantly place the object at its resting state with no animation. |  |


---
## Conditions
| Condition | Description | Params
| --- | --- | --- |
| Is animating | True while an open or close animation is currently running. |  |
| Is in phase | True when the current animation phase matches the given value. | Phase *(combo)* <br> |
| Is open | True when the object is at or animating toward the resting (open) state. |  |
| On any complete | Triggered when either the open or close animation finishes. Check Phase expression to identify which. |  |
| On close complete | Triggered when the close animation finishes and the object is in its hidden state. |  |
| On close started | Triggered when the close animation begins (after any close delay elapses). Wire Audio: Play here for frame-accurate sound. |  |
| On open complete | Triggered when the open animation finishes and the object is at its resting state. |  |
| On open started | Triggered when the open animation begins (after any open delay elapses). Wire Audio: Play here for frame-accurate sound. |  |


---
## Expressions
| Expression | Description | Return Type | Params
| --- | --- | --- | --- |
| CloseDuration | Current close duration in seconds. | number |  | 
| CloseDurationMs | Current close duration in milliseconds. | number |  | 
| OpenDuration | Current open duration in seconds. | number |  | 
| OpenDurationMs | Current open duration in milliseconds. | number |  | 
| Phase | Current animation phase: "opening", "closing", or "idle". | string |  | 
| Progress | 0–1 progress of the current animation. 0 when idle or in delay. | number |  | 


---
## Changelog

**1.0.2.0**
- **Changed:** - When UIDirector plays an object ({ unscaled: true }), it animates on real time, so pause screens (timescale 0) still animate. Play open/close actions still follow game time.
- **Fixed:** - Animation and easing properties (and Set open/close animation) arrive as combo indices and silently fell back to no visible animation.
- **Fixed:** - The seconds/ms unit in Set open/close animation and Set delays was never recognised, so ms values were treated as seconds.
- **Fixed:** - Is in phase never matched, because the phase combo index was compared to a string.

**1.0.1.0**
- **Changed:** - update to take durations in seconds or ms

**1.0.0.0**

**0.0.0.0**
- **Added:** Initial release.
