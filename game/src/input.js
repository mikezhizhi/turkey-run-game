// Keyboard, mouse and touch input, read once per frame.
// Jump: Space, ArrowUp, W, click or tap. Slide: ArrowDown or S.
// Enter / click confirms on the title and end screens. P pauses, M mutes, R restarts.

export const ACTION_CONFIRM = 1;
export const ACTION_JUMP = 2;
export const ACTION_SLIDE = 4;
export const ACTION_PAUSE = 8;
export const ACTION_MUTE = 16;
export const ACTION_RESTART = 32;

export function createInput(canvas) {
  let actions = 0;
  let slideHeld = false;
  let jumpQueued = false;
  let jumpPressedAt = -1;

  function pressJump() {
    jumpQueued = true;
    jumpPressedAt = performance.now();
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        pressJump();
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        slideHeld = true;
        actions |= ACTION_SLIDE;
        break;
      case 'Enter':
        actions |= ACTION_CONFIRM;
        break;
      case 'KeyP':
      case 'Escape':
        actions |= ACTION_PAUSE;
        break;
      case 'KeyM':
        actions |= ACTION_MUTE;
        break;
      case 'KeyR':
        actions |= ACTION_RESTART;
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') slideHeld = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    // Lower half of the screen slides; upper half (and any click) jumps.
    const rect = canvas.getBoundingClientRect();
    const y = (event.clientY - rect.top) / rect.height;
    if (y > 0.72) {
      slideHeld = true;
      actions |= ACTION_SLIDE;
    } else {
      pressJump();
    }
  }

  function onPointerUp() {
    slideHeld = false;
  }

  function onContextMenu(event) {
    event.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', onContextMenu);

  return {
    /** One-shot actions since the last call (confirm, jump, pause, mute, restart). */
    takeActions() {
      let out = actions;
      actions = 0;
      if (jumpQueued) {
        out |= ACTION_JUMP;
        jumpQueued = false;
      }
      return out;
    },
    /** Whether the slide key / touch zone is held right now. */
    sliding() {
      return slideHeld;
    },
    /** True while a jump pressed in the last 150 ms is still fresh (coyote-style buffering). */
    jumpFresh() {
      return jumpPressedAt >= 0 && performance.now() - jumpPressedAt < 150;
    },
    consumeJump() {
      jumpQueued = false;
      jumpPressedAt = -1;
    },
  };
}
