// Keyboard and mouse input. The game reads this one object; the loop
// consumes the edge-triggered actions (jumpPressed, duckPressed) each
// frame so a single press never fires twice.

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    duckHeld: false,
    jumpPressed: false,
    actionPressed: false,
    pausePressed: false,
    clickX: -1,
    clickY: -1,
    clicked: false,
  };

  function pressJump() {
    input.jumpPressed = true;
    input.actionPressed = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      pressJump();
      event.preventDefault();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      input.duckHeld = true;
      event.preventDefault();
    } else if (event.code === 'Enter' || event.code === 'KeyR') {
      input.actionPressed = true;
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      input.pausePressed = true;
    } else if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
      input.left = true;
    } else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
      input.right = true;
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') input.duckHeld = false;
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') input.left = false;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') input.right = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.clickX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.clickY = ((event.clientY - rect.top) / rect.height) * canvas.height;
    input.clicked = true;
    pressJump();
  });

  input.endFrame = function endFrame() {
    input.jumpPressed = false;
    input.actionPressed = false;
    input.pausePressed = false;
    input.clicked = false;
    input.clickX = -1;
    input.clickY = -1;
  };

  return input;
}
