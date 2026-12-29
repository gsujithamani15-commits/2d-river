/**
 * Initializes the canvas element with devicePixelRatio scaling
 * and keeps its internal resolution synchronized with the viewport.
 */
export function initCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    throw new Error(`Canvas element with id "${canvasId}" not found.`);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D rendering context is not supported.');
  }

  const state = {
    canvas,
    ctx,
    width: 0,
    height: 0,
    dpr: window.devicePixelRatio || 1,
  };

  function resize() {
    state.dpr = window.devicePixelRatio || 1;
    state.width = window.innerWidth;
    state.height = window.innerHeight;

    canvas.width = Math.floor(state.width * state.dpr);
    canvas.height = Math.floor(state.height * state.dpr);

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    ...state,
    get width() {
      return state.width;
    },
    get height() {
      return state.height;
    },
    destroy() {
      window.removeEventListener('resize', resize);
    },
  };
}
