// Keyboard, mouse and touch input. Jump is a held button (the world reads it every step,
// so a press just before landing still jumps); slide is held too. Actions are edge-triggered
// (confirm / pause) and consumed once.

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;

  function pressJump() {
    keys.add('jump');
  }

  function releaseJump() {
    keys.delete('jump');
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      pressJump();
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      keys.add('slide');
      event.preventDefault();
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      keys.add('slow');
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      keys.add('fast');
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      actions |= ACTION_PAUSE;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') releaseJump();
    else if (event.code === 'ArrowDown' || event.code === 'KeyS') keys.delete('slide');
    else if (event.code === 'ArrowLeft' || event.code === 'KeyA') keys.delete('slow');
    else if (event.code === 'ArrowRight' || event.code === 'KeyD') keys.delete('fast');
  }

  function onPointerDown(event) {
    pressJump();
    actions |= ACTION_CONFIRM;
    event.preventDefault();
  }

  function onPointerUp() {
    releaseJump();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    jump() {
      return keys.has('jump');
    },
    slide() {
      return keys.has('slide');
    },
    /** -1 to slow down, 0 to run, 1 to speed up. */
    direction() {
      if (keys.has('fast')) return 1;
      if (keys.has('slow')) return -1;
      return 0;
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
