import { id, addonType } from "../../config.caw.js";
import AddonTypeMap from "../../template/addonTypeMap.js";

// Combo item keys in declaration order, so a 0-based combo index (which is what both properties
// and ACE params actually deliver at runtime) can be turned into the key strings that
// _getAnimStartState / _getAnimEndState / _applyEasing switch on. Order must match config.caw.js
// and the matching ACE param item lists. Kept module-private: ACEs go through the
// _setOpenAnimation / _setCloseAnimation / _isInPhase methods rather than importing these.
const ANIM_KEYS = [
  "fade", "scale_up", "scale_down", "slide_left", "slide_right",
  "slide_up", "slide_down", "pop", "none",
];
const EASING_KEYS = [
  "linear", "ease_in", "ease_out", "ease_in_out", "quadratic_out", "quartic_out",
  "exponential_out", "circular_out", "back_out", "elastic_out", "bounce_out",
];
const PHASE_KEYS = ["opening", "closing", "idle"];

export default function (parentClass) {
  return class extends parentClass {
    constructor() {
      super();
      
      const properties = this._getInitProperties();
      // 0=startHidden
      // 1=openAnimation 2=openEasing 3=openDuration 4=openDelay
      // 5=closeAnimation 6=closeEasing 7=closeDuration 8=closeDelay
      // COMBO properties arrive as 0-based INDICES, not the item keys. Everything downstream
      // (_getAnimStartState, _applyEasing) switches on the key strings, so they are mapped here
      // — without this every switch falls through to its default and the animation silently
      // degrades to "no visible change".
      this._startHidden = properties[0];
      this._openAnim = ANIM_KEYS[properties[1]] ?? properties[1];
      this._openEasing = EASING_KEYS[properties[2]] ?? properties[2];
      this._openDuration = properties[3];
      this._openDelay = properties[4];
      this._closeAnim = ANIM_KEYS[properties[5]] ?? properties[5];
      this._closeEasing = EASING_KEYS[properties[6]] ?? properties[6];
      this._closeDuration = properties[7];
      this._closeDelay = properties[8];

      // Runtime config overrides
      this._slideDistance = 0; // 0 = auto (object dimension + 100 px)
      this._mirrorClose = false;

      // Resting state (captured in _postCreate). Position is stored in PARENT-LOCAL
      // space so the animation stays correct when an anchored or moving parent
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
      // Set when UIDirector plays this with { unscaled: true }: UI transitions run on real time so
      // a screen that pauses the game (timescale 0) still animates.
      this._unscaledTime = false;
      this._lastTickMs = undefined;
    }

    // ─── Lifecycle ────────────────────────────────────────────────────────────

    // _postCreate runs once the host instance (this.instance) is fully constructed,
    // including its scene-graph parent link. That is the correct moment to read the
    // hierarchy and capture the resting state; the behavior constructor (and onCreate)
    // can run before this.instance is fully ready.
    _postCreate() {
      this._captureRestingState();
      if (this._startHidden) {
        // Begin in the closed (pre-open) state, ready to be played open.
        this._applyState(this._getAnimStartState(this._openAnim));
        this._openState = false;
      } else {
        // Begin visible at the resting (open) state. Standalone elements that
        // should show on load just work; UIDirector still snaps to the start
        // pose when it plays the object open.
        this._applyState(this._getRestState());
        this._openState = true;
      }
    }

    _release() {
      super._release();
    }

    // ─── Per-frame update ─────────────────────────────────────────────────────

    _tick() {
      if (this._phase === "idle") return;

      const dtMs = this._frameDeltaMs();

      if (this._inDelay) {
        this._delayElapsed += dtMs;
        if (this._delayElapsed < this._currentDelay) return;
        // Delay elapsed — start the visible animation
        this._inDelay = false;
        this._elapsed = 0;
        if (this._phase === "opening") {
          this._trigger("OnOpenStarted");
        } else {
          this._trigger("OnCloseStarted");
        }
        // Fall through to process the first animation frame this same tick
      }

      this._elapsed += dtMs;
      const t = Math.min(this._elapsed / this._currentDuration, 1);

      if (this._phase === "opening") {
        const from = this._getAnimStartState(this._openAnim);
        const to = this._getRestState();
        if (this._openAnim === "pop") {
          const scaleT = this._applyPopEasing(t);
          const opacityT = this._applyEasing(t, this._currentEasing);
          this._applyState({
            opacity: this._lerp(0, to.opacity, opacityT),
            x: to.x,
            y: to.y,
            width: this._lerp(0, to.width, scaleT),
            height: this._lerp(0, to.height, scaleT),
          });
        } else {
          this._applyState(this._lerpState(from, to, this._applyEasing(t, this._currentEasing)));
        }
      } else {
        // closing
        const from = this._getRestState();
        const to = this._mirrorClose
          ? this._getAnimStartState(this._openAnim)
          : this._getAnimEndState(this._closeAnim);
        this._applyState(this._lerpState(from, to, this._applyEasing(t, this._currentEasing)));
      }

      if (t >= 1) this._completeAnimation();
    }

    _frameDeltaMs() {
      const scaledMs = this.runtime.dt * 1000;
      if (!this._unscaledTime) return scaledMs;
      const now = performance.now();
      const prev = this._lastTickMs;
      this._lastTickMs = now;
      if (prev === undefined) {
        const ts = this.runtime.timeScale;
        return ts > 0 ? scaledMs / ts : 1000 / 60;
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
      if (wasOpening) {
        this._applyState(this._getRestState());
        this._openState = true;
      } else {
        const endState = this._mirrorClose
          ? this._getAnimStartState(this._openAnim)
          : this._getAnimEndState(this._closeAnim);
        this._applyState(endState);
        this._openState = false;
      }

      this._phase = "idle";
      this._setTicking(false);

      const cb = this._onCompleteCallback;
      this._onCompleteCallback = null;

      if (wasOpening) {
        this._trigger("OnOpenComplete");
      } else {
        this._trigger("OnCloseComplete");
      }
      this._trigger("OnAnyComplete");

      if (cb) cb();
    }

    // ─── Public interface (duck-typed for UIDirector) ─────────────────────────

    _playOpen(onComplete, options) {
      this._onCompleteCallback = onComplete || null;
      this._setTimeMode(options);

      if (this._openAnim === "none") {
        this._applyState(this._getRestState());
        this._openState = true;
        this._trigger("OnOpenStarted");
        this._trigger("OnOpenComplete");
        this._trigger("OnAnyComplete");
        if (onComplete) onComplete();
        return;
      }

      this._phase = "opening";
      this._openState = false;
      this._currentDuration = Math.max(this._openDuration, 1);
      this._currentEasing = this._openEasing;
      this._applyState(this._getAnimStartState(this._openAnim));

      if (this._openDelay > 0) {
        this._inDelay = true;
        this._delayElapsed = 0;
        this._currentDelay = this._openDelay;
      } else {
        this._inDelay = false;
        this._elapsed = 0;
        this._trigger("OnOpenStarted");
      }
      this._setTicking(true);
    }

    _playClose(onComplete, options) {
      this._onCompleteCallback = onComplete || null;
      this._setTimeMode(options);

      const effectiveCloseAnim = this._mirrorClose ? this._openAnim : this._closeAnim;

      if (effectiveCloseAnim === "none") {
        const endState = this._mirrorClose
          ? this._getAnimStartState(this._openAnim)
          : this._getAnimEndState(this._closeAnim);
        this._applyState(endState);
        this._openState = false;
        this._trigger("OnCloseStarted");
        this._trigger("OnCloseComplete");
        this._trigger("OnAnyComplete");
        if (onComplete) onComplete();
        return;
      }

      this._phase = "closing";
      this._openState = false;
      this._currentDuration = Math.max(this._closeDuration, 1);
      this._currentEasing = this._closeEasing;
      this._applyState(this._getRestState());

      if (this._closeDelay > 0) {
        this._inDelay = true;
        this._delayElapsed = 0;
        this._currentDelay = this._closeDelay;
      } else {
        this._inDelay = false;
        this._elapsed = 0;
        this._trigger("OnCloseStarted");
      }
      this._setTicking(true);
    }

    _snapOpen() {
      this._phase = "idle";
      this._inDelay = false;
      this._openState = true;
      this._onCompleteCallback = null;
      this._setTicking(false);
      this._applyState(this._getRestState());
    }

    _snapClose() {
      this._phase = "idle";
      this._inDelay = false;
      this._openState = false;
      this._onCompleteCallback = null;
      this._setTicking(false);
      const endState = this._mirrorClose
        ? this._getAnimStartState(this._openAnim)
        : this._getAnimEndState(this._closeAnim);
      this._applyState(endState);
    }

    _isAnimating() {
      return this._phase !== "idle";
    }

    _isInPhase(phase) {
      return this._phase === (PHASE_KEYS[phase] ?? phase);
    }

    // ─── Runtime config setters ───────────────────────────────────────────────
    // Called from the Config ACEs. Combo params arrive as 0-based indices, so the
    // key mapping lives here alongside the switches that consume the key strings.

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

    _finishAnimation() {
      if (this._phase === "idle") return;
      if (this._inDelay) {
        this._inDelay = false;
        // Fire the started trigger that was held by the delay
        if (this._phase === "opening") {
          this._trigger("OnOpenStarted");
        } else {
          this._trigger("OnCloseStarted");
        }
      }
      this._elapsed = this._currentDuration; // force t = 1
      this._completeAnimation();
    }

    // ─── Resting state capture ────────────────────────────────────────────────

    _captureRestingState() {
      const inst = this.instance;
      const parent = this._getParent();
      if (parent) {
        // Store the resting position as an offset in the parent's local frame so it
        // follows the parent wherever its Anchor behavior places it. (Resizing a
        // parent does not move its origin, so anchored resizes stay correct too.)
        const dx = inst.x - parent.x;
        const dy = inst.y - parent.y;
        const pa = parent.angle || 0;
        const cos = Math.cos(pa);
        const sin = Math.sin(pa);
        this._restLocalX = dx * cos + dy * sin;
        this._restLocalY = -dx * sin + dy * cos;
      } else {
        // No parent: local space is world space.
        this._restLocalX = inst.x;
        this._restLocalY = inst.y;
      }
      this._restWidth = inst.width;
      this._restHeight = inst.height;
      this._restOpacity = inst.opacity;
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
          return { ...r, opacity: 0, width: 0.001, height: 0.001 };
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
          return { ...r, opacity: 0, width: 0.001, height: 0.001 };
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

    _getSlideDistance(axis) {
      if (this._slideDistance > 0) return this._slideDistance;
      return (axis === "h" ? this._restWidth : this._restHeight) + 100;
    }

    // ─── Apply / interpolate state ────────────────────────────────────────────

    _applyState(state) {
      const inst = this.instance;
      inst.opacity = state.opacity;
      // state.x / state.y are parent-local; convert to world before writing so the
      // host stays correctly placed under a moving or anchored parent.
      const world = this._localToWorld(state.x, state.y);
      inst.x = world.x;
      inst.y = world.y;
      inst.width = Math.max(state.width, 0.001);
      inst.height = Math.max(state.height, 0.001);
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
        mirrorClose: this._mirrorClose,
        openState: this._openState,
        restLocalX: this._restLocalX,
        restLocalY: this._restLocalY,
        restWidth: this._restWidth,
        restHeight: this._restHeight,
        restOpacity: this._restOpacity,
      };
    }

    _loadFromJson(o) {
      this._startHidden = o.startHidden ?? this._startHidden;
      this._openAnim = o.openAnim ?? this._openAnim;
      this._openEasing = o.openEasing ?? this._openEasing;
      this._openDuration = o.openDuration ?? this._openDuration;
      this._openDelay = o.openDelay ?? this._openDelay;
      this._closeAnim = o.closeAnim ?? this._closeAnim;
      this._closeEasing = o.closeEasing ?? this._closeEasing;
      this._closeDuration = o.closeDuration ?? this._closeDuration;
      this._closeDelay = o.closeDelay ?? this._closeDelay;
      this._slideDistance = o.slideDistance ?? 0;
      this._mirrorClose = o.mirrorClose ?? false;
      this._openState = o.openState ?? false;
      this._restLocalX = o.restLocalX ?? this._restLocalX;
      this._restLocalY = o.restLocalY ?? this._restLocalY;
      this._restWidth = o.restWidth ?? this._restWidth;
      this._restHeight = o.restHeight ?? this._restHeight;
      this._restOpacity = o.restOpacity ?? this._restOpacity;
    }
  };
}
