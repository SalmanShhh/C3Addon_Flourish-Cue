import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";

// Combo item keys in declaration order, so a 0-based combo index (which is what both properties
// and ACE params actually deliver at runtime) can be turned into the key strings that
// _getAnimStartState / _getAnimEndState / _applyEasing switch on. Order must match config.caw.js
// and the matching ACE param item lists. Kept module-private: ACEs go through methods rather than
// importing these.
const ANIM_KEYS = [
  "fade", "scale_up", "scale_down", "slide_left", "slide_right",
  "slide_up", "slide_down", "pop", "none",
  "reverse_open", // closing only: play the open animation backwards
];
const EASING_KEYS = [
  "linear", "ease_in", "ease_out", "ease_in_out", "quadratic_out", "quartic_out",
  "exponential_out", "circular_out", "back_out", "elastic_out", "bounce_out",
];
const PHASE_KEYS = ["opening", "closing", "idle", "any"];
const WHEN_KEYS = ["opening", "closing", "both"];

const MIN_SIZE = 0.001;

// ── Contract with the other UI addons ─────────────────────────────────────────
// Found by method name, never by addon id. Do not rename or change the arguments of:
//   _playOpen(onComplete, { unscaled }), _playClose(onComplete, { unscaled }),
//   _isAnimating(), _finishAnimation(), _snapOpen(), _snapClose()
// UIDirector calls all six. ButtonKit waits while _isAnimating() is true.

export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();

      const properties = this._getInitProperties();
      // 0=startHidden
      // 1=openAnimation 2=openEasing 3=openDuration 4=openDelay
      // 5=closeAnimation 6=closeEasing 7=closeDuration 8=closeDelay
      // 9=slideDistance 10=hideWhenClosed
      // COMBO properties arrive as 0-based INDICES, not the item keys, so they are mapped here.
      this._startHidden = properties[0];
      this._openAnim = ANIM_KEYS[properties[1]] ?? properties[1];
      this._openEasing = EASING_KEYS[properties[2]] ?? properties[2];
      this._openDuration = properties[3];
      this._openDelay = properties[4];
      this._closeAnim = ANIM_KEYS[properties[5]] ?? properties[5];
      this._closeEasing = EASING_KEYS[properties[6]] ?? properties[6];
      this._closeDuration = properties[7];
      this._closeDelay = properties[8];
      this._slideDistance = Math.max(properties[9] ?? 0, 0); // 0 = auto (object size + 100 px)
      this._hideWhenClosed = properties[10] ?? true;

      // Set only by the deprecated Set mirror close action; same as closeAnim "reverse_open".
      this._mirrorClose = false;

      // Open position, size and opacity (captured in _postCreate). Position is stored in
      // PARENT-LOCAL space so the animation stays correct when an anchored or moving parent
      // repositions the child (e.g. across different screen aspect ratios).
      this._restLocalX = 0;
      this._restLocalY = 0;
      this._restWidth = 100;
      this._restHeight = 100;
      this._restOpacity = 1;

      // Animation state
      this._phase = "idle"; // "idle" | "opening" | "closing"
      this._inDelay = false;
      this._delayElapsed = 0;
      this._currentDelay = 0;
      this._elapsed = 0;
      this._currentDuration = 1;
      this._currentEasing = "linear";
      this._onCompleteCallback = null;
      this._openState = false;
      this._pose = null; // the state last written to the object
      this._fromPose = null; // where to start from when the opposite animation was interrupted
      this._settleAfterLoad = false;
      // Set when UIDirector plays this with { unscaled: true }: UI transitions run on real time so
      // a screen that pauses the game (timescale 0) still animates.
      this._unscaledTime = false;
      this._lastTickMs = undefined;
    }

    // ─── Triggers and script events ───────────────────────────────────────────

    // The SDK wants the condition function, not its name.
    _trigger(method) {
      this.dispatch(method);
      super._trigger(self.C3[AddonTypeMap[addonType]][id].Cnds[method]);
    }

    on(tag, callback, options) {
      (this.events[tag] ??= []).push({ callback, options });
    }

    off(tag, callback) {
      if (this.events[tag]) this.events[tag] = this.events[tag].filter((e) => e.callback !== callback);
    }

    dispatch(tag) {
      for (const event of [...(this.events[tag] ?? [])]) {
        if (event.options?.once) this.off(tag, event.callback);
        event.callback();
      }
    }

    // ─── Lifecycle ────────────────────────────────────────────────────────────

    // _postCreate runs once the host instance (this.instance) is fully constructed,
    // including its scene-graph parent link. That is the correct moment to read the
    // hierarchy and capture the open position; the behavior constructor (and onCreate)
    // can run before this.instance is fully ready.
    _postCreate() {
      this._captureRestingState();
      if (this._startHidden) {
        // Begin in the closed (pre-open) state, ready to be played open.
        this._applyState(this._getAnimStartState(this._openAnim));
        this._setShown(false);
        this._openState = false;
      } else {
        // Begin visible at the open position. Standalone elements that should show on load
        // just work; UIDirector still snaps to the start pose when it plays the object open.
        this._applyState(this._getRestState());
        this._openState = true;
      }
    }

    _release() {
      this._onCompleteCallback = null;
      super._release();
    }

    // ─── Per-frame update ─────────────────────────────────────────────────────

    _tick() {
      if (this._settleAfterLoad) {
        this._settleAfterLoad = false;
        if (this._phase === "idle") {
          if (this._openState) this._snapOpen();
          else this._snapClose();
          return;
        }
      }
      if (this._phase === "idle") return;

      const dtMs = this._frameDeltaMs();

      if (this._inDelay) {
        this._delayElapsed += dtMs;
        if (this._delayElapsed < this._currentDelay) return;
        // Delay elapsed — start the visible animation
        this._inDelay = false;
        this._elapsed = 0;
        this._trigger(this._phase === "opening" ? "OnOpenStarted" : "OnCloseStarted");
        // An event may have closed, finished or replaced the animation from inside the trigger.
        if (this._phase === "idle" || this._inDelay) return;
        // Fall through to process the first animation frame this same tick
      }

      this._elapsed += dtMs;
      const t = Math.min(this._elapsed / this._currentDuration, 1);
      const eased = this._applyEasing(t, this._currentEasing);

      if (this._phase === "opening") {
        const from = this._fromPose ?? this._getAnimStartState(this._openAnim);
        const to = this._getRestState();
        const state = this._lerpState(from, to, eased);
        if (this._openAnim === "pop") {
          const scaleT = this._applyPopEasing(t);
          state.width = this._lerp(from.width, to.width, scaleT);
          state.height = this._lerp(from.height, to.height, scaleT);
        }
        this._applyState(state);
      } else {
        const from = this._fromPose ?? this._getRestState();
        this._applyState(this._lerpState(from, this._getClosedState(), eased));
      }

      if (t >= 1) this._completeAnimation();
    }

    _frameDeltaMs() {
      // The instance's own delta time, so System: Set object time scale works on it. That is how
      // events animate a menu while the game is paused.
      if (!this._unscaledTime) return (this.instance.dt ?? this.runtime.dt) * 1000;
      const now = performance.now();
      const prev = this._lastTickMs;
      this._lastTickMs = now;
      if (prev === undefined) {
        const ts = this.runtime.timeScale;
        return ts > 0 ? (this.runtime.dt * 1000) / ts : 1000 / 60;
      }
      // Capped so a suspended tab does not finish the animation in one jump.
      return Math.min(Math.max(now - prev, 0), 250);
    }

    _setTimeMode(options) {
      this._unscaledTime = !!options?.unscaled;
      this._lastTickMs = undefined;
    }

    _completeAnimation() {
      const wasOpening = this._phase === "opening";

      // Snap to exact final state
      this._applyState(wasOpening ? this._getRestState() : this._getClosedState());
      if (!wasOpening) this._setShown(false);
      this._openState = wasOpening;

      this._phase = "idle";
      this._fromPose = null;
      this._setTicking(false);

      const cb = this._onCompleteCallback;
      this._onCompleteCallback = null;

      this._trigger(wasOpening ? "OnOpenComplete" : "OnCloseComplete");
      this._trigger("OnAnyComplete");

      if (cb) cb();
    }

    // ─── Public interface (duck-typed for UIDirector) ─────────────────────────

    // Whoever waits for the running animation (UIDirector) also waits for the one that replaces it,
    // unless the replacement brings its own callback.
    _adoptCaller(onComplete, options) {
      if (onComplete) {
        this._onCompleteCallback = onComplete;
        this._setTimeMode(options);
      } else if (!this._onCompleteCallback) {
        this._setTimeMode(options);
      }
    }

    _playOpen(onComplete, options) {
      this._adoptCaller(onComplete, options);
      if (this._phase === "opening") return; // already on its way

      // Turning back halfway through closing: continue from here instead of jumping.
      this._fromPose = this._phase === "closing" ? this._pose : null;
      this._phase = "opening";
      this._openState = false;
      this._currentDuration = this._openAnim === "none" ? 1 : Math.max(this._openDuration, 1);
      this._currentEasing = this._openEasing;
      this._setShown(true);

      if (!this._fromPose) {
        const start = this._getAnimStartState(this._openAnim);
        // Not every start pose is invisible (slides, scale from large), so wait transparent.
        if (this._hideWhenClosed && this._openDelay > 0) start.opacity = 0;
        this._applyState(start);
      }
      this._begin(this._openDelay, this._openAnim === "none", "OnOpenStarted");
    }

    _playClose(onComplete, options) {
      if (this._phase === "idle" && !this._openState) {
        // Already closed: nothing to animate, and showing it just to hide it again would flash.
        if (onComplete) onComplete();
        return;
      }
      this._adoptCaller(onComplete, options);
      if (this._phase === "closing") return; // already on its way

      this._fromPose = this._phase === "opening" ? this._pose : null;
      this._phase = "closing";
      this._openState = false;
      const instant = this._getCloseAnim() === "none";
      this._currentDuration = instant ? 1 : Math.max(this._closeDuration, 1);
      this._currentEasing = this._closeEasing;

      if (!this._fromPose) this._applyState(this._getRestState());
      this._begin(this._closeDelay, instant, "OnCloseStarted");
    }

    _begin(delay, instant, startedTrigger) {
      this._elapsed = 0;
      this._delayElapsed = 0;
      this._currentDelay = delay;
      this._inDelay = delay > 0;
      this._setTicking(true);
      if (this._inDelay) return;

      const phase = this._phase;
      this._trigger(startedTrigger);
      if (instant && this._phase === phase) this._completeAnimation();
    }

    _snapOpen() {
      this._stop();
      this._openState = true;
      this._setShown(true);
      this._applyState(this._getRestState());
    }

    _snapClose() {
      this._stop();
      this._openState = false;
      this._applyState(this._getClosedState());
      this._setShown(false);
    }

    _stop() {
      this._phase = "idle";
      this._inDelay = false;
      this._fromPose = null;
      this._onCompleteCallback = null;
      this._setTicking(false);
    }

    _isAnimating() {
      return this._phase !== "idle";
    }

    _finishAnimation() {
      if (this._phase === "idle") return;
      if (this._inDelay) {
        this._inDelay = false;
        // Fire the started trigger that was held by the delay
        this._trigger(this._phase === "opening" ? "OnOpenStarted" : "OnCloseStarted");
        if (this._phase === "idle") return;
      }
      this._completeAnimation();
    }

    // ─── Used by the ACEs ─────────────────────────────────────────────────────
    // Combo params arrive as 0-based indices, so the key mapping lives here alongside the
    // switches that consume the key strings.

    _isOpenOrOpening() {
      return this._phase === "opening" || (this._phase === "idle" && this._openState);
    }

    _toggle() {
      if (this._isOpenOrOpening()) this._playClose(null);
      else this._playOpen(null);
    }

    _setInstantly(open) {
      const cb = this._onCompleteCallback;
      if (open) this._snapOpen();
      else this._snapClose();
      if (cb) cb(); // UIDirector was waiting for the animation this replaced
    }

    _isInPhase(phase) {
      const key = PHASE_KEYS[phase] ?? phase;
      return key === "any" ? this._phase !== "idle" : this._phase === key;
    }

    _setAnimation(when, type, easing, seconds) {
      const w = WHEN_KEYS[when] ?? when;
      const ms = seconds * 1000;
      if (w !== "closing") {
        // "Reverse of opening" says nothing about opening, so keep the current animation.
        const key = ANIM_KEYS[type] ?? type;
        this._setOpenAnimation(key === "reverse_open" ? this._openAnim : key, easing, ms);
      }
      if (w !== "opening") {
        this._mirrorClose = false;
        this._setCloseAnimation(type, easing, ms);
      }
    }

    _setOpenAnimation(type, easing, durationMs) {
      this._openAnim = ANIM_KEYS[type] ?? type;
      this._openEasing = EASING_KEYS[easing] ?? easing;
      this._openDuration = Math.max(durationMs, 0);
    }

    _setCloseAnimation(type, easing, durationMs) {
      this._closeAnim = ANIM_KEYS[type] ?? type;
      this._closeEasing = EASING_KEYS[easing] ?? easing;
      this._closeDuration = Math.max(durationMs, 0);
    }

    _setDelay(when, seconds) {
      const w = WHEN_KEYS[when] ?? when;
      const ms = Math.max(seconds * 1000, 0);
      if (w !== "closing") this._openDelay = ms;
      if (w !== "opening") this._closeDelay = ms;
    }

    // ─── Open position ────────────────────────────────────────────────────────

    _captureRestingState() {
      const live = this._readLiveState();
      this._restLocalX = live.x;
      this._restLocalY = live.y;
      this._restWidth = live.width;
      this._restHeight = live.height;
      this._restOpacity = live.opacity;
    }

    // Take over what events changed since this behavior last wrote to the object, and only that.
    // A closed object is still transparent or tiny because of its close animation; that must not
    // become its open look.
    _updateRestingState() {
      const pose = this._pose;
      if (!pose) return this._captureRestingState();
      const live = this._readLiveState();
      const changed = (a, b, eps) => Math.abs(a - b) > eps;
      const moved = changed(live.x, pose.x, 0.01) || changed(live.y, pose.y, 0.01);
      if (moved) {
        this._restLocalX = live.x;
        this._restLocalY = live.y;
      }
      if (changed(live.width, pose.width, 0.01)) this._restWidth = live.width;
      if (changed(live.height, pose.height, 0.01)) this._restHeight = live.height;
      if (changed(live.opacity, pose.opacity, 0.005)) this._restOpacity = live.opacity;

      if (this._phase === "idle") {
        this._applyState(this._openState ? this._getRestState() : this._getClosedState());
      }
    }

    // The object's position (parent-local), size and opacity, without ButtonKit's hover or press
    // motion on top.
    _readLiveState() {
      const inst = this.instance;
      const motion = this._getButtonMotion();
      const { x, y } = this._worldToLocal(inst.x - motion.x, inst.y - motion.y);
      return {
        opacity: inst.opacity,
        x,
        y,
        width: inst.width / motion.scale,
        height: inst.height / motion.scale,
      };
    }

    // ButtonKit adds its motion to the live size and position and later takes off exactly what it
    // added. Whatever is written while it has something applied must therefore include it, or the
    // button ends up smaller or shifted. (While _isAnimating() ButtonKit 1.2+ applies nothing.)
    _getButtonMotion() {
      if (this._buttonBehavior === undefined) {
        const behaviors = this.instance.behaviors ?? {};
        // The runtime defines these entries as non-enumerable.
        this._buttonBehavior =
          Object.getOwnPropertyNames(behaviors)
            .map((name) => behaviors[name])
            .find((b) => b && b !== this && typeof b._appliedScaleFactor === "number") ?? null;
      }
      const b = this._buttonBehavior;
      return {
        scale: b?._appliedScaleFactor || 1,
        x: b?._appliedOffsetX || 0,
        y: b?._appliedOffsetY || 0,
      };
    }

    /** The scene-graph parent of the host instance, or null if it has none. */
    _getParent() {
      const inst = this.instance;
      const p =
        inst && typeof inst.getParent === "function" ? inst.getParent() : null;
      return p || null;
    }

    /** Convert a parent-local position to world space using the parent's live transform. */
    _localToWorld(lx, ly) {
      const parent = this._getParent();
      if (!parent) return { x: lx, y: ly };
      const pa = parent.angle || 0;
      const cos = Math.cos(pa);
      const sin = Math.sin(pa);
      return {
        x: parent.x + (lx * cos - ly * sin),
        y: parent.y + (lx * sin + ly * cos),
      };
    }

    /** The reverse. An offset in the parent's frame follows the parent wherever it is moved. */
    _worldToLocal(x, y) {
      const parent = this._getParent();
      if (!parent) return { x, y };
      const dx = x - parent.x;
      const dy = y - parent.y;
      const pa = parent.angle || 0;
      const cos = Math.cos(pa);
      const sin = Math.sin(pa);
      return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos };
    }

    // ─── Animation state helpers ──────────────────────────────────────────────

    _getRestState() {
      return {
        opacity: this._restOpacity,
        x: this._restLocalX,
        y: this._restLocalY,
        width: this._restWidth,
        height: this._restHeight,
      };
    }

    /** State the object is in before the open animation begins (pre-open / hidden). */
    _getAnimStartState(animType) {
      const r = this._getRestState();
      switch (animType) {
        case "fade":
          return { ...r, opacity: 0 };
        case "scale_up":
        case "pop":
          return { ...r, opacity: 0, width: 0, height: 0 };
        case "scale_down":
          return { ...r, width: r.width * 2, height: r.height * 2 };
        case "slide_left":
          return { ...r, x: r.x + this._getSlideDistance("h") };
        case "slide_right":
          return { ...r, x: r.x - this._getSlideDistance("h") };
        case "slide_up":
          return { ...r, y: r.y + this._getSlideDistance("v") };
        case "slide_down":
          return { ...r, y: r.y - this._getSlideDistance("v") };
        case "none":
        default:
          return { ...r };
      }
    }

    /** State the object is in after the close animation ends (hidden / out-of-frame). */
    _getAnimEndState(animType) {
      const r = this._getRestState();
      switch (animType) {
        case "fade":
          return { ...r, opacity: 0 };
        case "scale_up":
        case "pop":
          return { ...r, opacity: 0, width: 0, height: 0 };
        case "scale_down":
          return { ...r, width: r.width * 2, height: r.height * 2 };
        case "slide_left":
          return { ...r, x: r.x - this._getSlideDistance("h") };
        case "slide_right":
          return { ...r, x: r.x + this._getSlideDistance("h") };
        case "slide_up":
          return { ...r, y: r.y - this._getSlideDistance("v") };
        case "slide_down":
          return { ...r, y: r.y + this._getSlideDistance("v") };
        case "none":
        default:
          return { ...r, opacity: 0 };
      }
    }

    _isReverseClose() {
      return this._mirrorClose || this._closeAnim === "reverse_open";
    }

    /** The animation type that closing really plays. */
    _getCloseAnim() {
      return this._isReverseClose() ? this._openAnim : this._closeAnim;
    }

    /** Where the close animation ends. */
    _getClosedState() {
      return this._isReverseClose() && this._openAnim !== "none"
        ? this._getAnimStartState(this._openAnim)
        : this._getAnimEndState(this._getCloseAnim());
    }

    _getSlideDistance(axis) {
      if (this._slideDistance > 0) return this._slideDistance;
      return Math.abs(axis === "h" ? this._restWidth : this._restHeight) + 100;
    }

    // ─── Apply / interpolate state ────────────────────────────────────────────

    _applyState(state) {
      this._pose = state;
      const inst = this.instance;
      const motion = this._getButtonMotion();
      inst.opacity = state.opacity;
      // state.x / state.y are parent-local; convert to world before writing so the
      // host stays correctly placed under a moving or anchored parent.
      const world = this._localToWorld(state.x, state.y);
      inst.x = world.x + motion.x;
      inst.y = world.y + motion.y;
      inst.width = this._safeSize(state.width) * motion.scale;
      inst.height = this._safeSize(state.height) * motion.scale;
    }

    // Never exactly 0, but negative sizes (mirrored or flipped objects) are kept.
    _safeSize(size) {
      return Math.abs(size) < MIN_SIZE ? MIN_SIZE : size;
    }

    // Slides and Scale to large end in plain sight, so a closed object is also made invisible.
    _setShown(shown) {
      if (this._hideWhenClosed) this.instance.isVisible = shown;
    }

    _lerp(a, b, t) {
      return a + (b - a) * t;
    }

    _lerpState(from, to, t) {
      return {
        opacity: this._lerp(from.opacity, to.opacity, t),
        x: this._lerp(from.x, to.x, t),
        y: this._lerp(from.y, to.y, t),
        width: this._lerp(from.width, to.width, t),
        height: this._lerp(from.height, to.height, t),
      };
    }

    // ─── Easing functions ─────────────────────────────────────────────────────

    _applyEasing(t, easing) {
      switch (easing) {
        case "linear":
          return t;
        case "ease_in":
          return t * t * t;
        case "ease_out": {
          const u = 1 - t;
          return 1 - u * u * u;
        }
        case "ease_in_out":
          return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        case "quadratic_out": {
          const u = 1 - t;
          return 1 - u * u;
        }
        case "quartic_out": {
          const u = 1 - t;
          return 1 - u * u * u * u;
        }
        case "exponential_out":
          return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        case "circular_out":
          return Math.sqrt(1 - Math.pow(t - 1, 2));
        case "back_out": {
          const c1 = 1.70158,
            c3 = c1 + 1;
          return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
        }
        case "elastic_out": {
          if (t === 0 || t === 1) return t;
          const c4 = (2 * Math.PI) / 3;
          return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
        }
        case "bounce_out": {
          const n1 = 7.5625,
            d1 = 2.75;
          if (t < 1 / d1) return n1 * t * t;
          else if (t < 2 / d1) {
            const tt = t - 1.5 / d1;
            return n1 * tt * tt + 0.75;
          } else if (t < 2.5 / d1) {
            const tt = t - 2.25 / d1;
            return n1 * tt * tt + 0.9375;
          } else {
            const tt = t - 2.625 / d1;
            return n1 * tt * tt + 0.984375;
          }
        }
        default:
          return t;
      }
    }

    /**
     * back_out applied to scale for the pop animation. The standard back_out
     * constant (c1 = 1.70158) peaks at ~1.1, giving the spec's 1.1 overshoot
     * (scale 0 → 1.1 → resting).
     */
    _applyPopEasing(t) {
      const c1 = 1.70158,
        c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    // ─── Save / Load ──────────────────────────────────────────────────────────

    _saveToJson() {
      return {
        startHidden: this._startHidden,
        openAnim: this._openAnim,
        openEasing: this._openEasing,
        openDuration: this._openDuration,
        openDelay: this._openDelay,
        closeAnim: this._closeAnim,
        closeEasing: this._closeEasing,
        closeDuration: this._closeDuration,
        closeDelay: this._closeDelay,
        slideDistance: this._slideDistance,
        hideWhenClosed: this._hideWhenClosed,
        mirrorClose: this._mirrorClose,
        openState: this._isOpenOrOpening(),
        animating: this._isAnimating(),
        pose: this._pose,
        restLocalX: this._restLocalX,
        restLocalY: this._restLocalY,
        restWidth: this._restWidth,
        restHeight: this._restHeight,
        restOpacity: this._restOpacity,
      };
    }

    _loadFromJson(o) {
      this._stop(); // an animation from before the load does not belong to the loaded game
      this._startHidden = o.startHidden ?? this._startHidden;
      this._openAnim = o.openAnim ?? this._openAnim;
      this._openEasing = o.openEasing ?? this._openEasing;
      this._openDuration = o.openDuration ?? this._openDuration;
      this._openDelay = o.openDelay ?? this._openDelay;
      this._closeAnim = o.closeAnim ?? this._closeAnim;
      this._closeEasing = o.closeEasing ?? this._closeEasing;
      this._closeDuration = o.closeDuration ?? this._closeDuration;
      this._closeDelay = o.closeDelay ?? this._closeDelay;
      this._slideDistance = o.slideDistance ?? this._slideDistance;
      this._hideWhenClosed = o.hideWhenClosed ?? this._hideWhenClosed;
      this._mirrorClose = o.mirrorClose ?? false;
      this._openState = o.openState ?? false;
      this._pose = o.pose ?? null;
      this._restLocalX = o.restLocalX ?? this._restLocalX;
      this._restLocalY = o.restLocalY ?? this._restLocalY;
      this._restWidth = o.restWidth ?? this._restWidth;
      this._restHeight = o.restHeight ?? this._restHeight;
      this._restOpacity = o.restOpacity ?? this._restOpacity;
      // Saved halfway: go to the end of that animation. On the next tick, because the other
      // instances (this object's parent among them) may not be loaded yet.
      if (o.animating) {
        this._settleAfterLoad = true;
        this._setTicking(true);
      }
    }
  };
}
