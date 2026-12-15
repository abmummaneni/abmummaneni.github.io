// One complete counterclockwise revolution every twelve seconds.
function mountCircle(figure) {
  const find = (selector) => figure.querySelector(selector);
  const slider = find("input");
  const play = find("[data-play]");
  const radius = find("[data-radius]");
  const sector = find("[data-sector]");
  const dot = find("[data-point]");
  const real = find("[data-cos]");
  const imaginary = find("[data-sin]");
  const initial = Number(slider.defaultValue);
  let angle = initial;
  let request = null;
  let previousTime;

  const decimal = (n) => (Math.abs(n) < 0.0005 ? 0 : n).toFixed(3);

  function draw(degrees) {
    angle = degrees;
    const theta = (degrees * Math.PI) / 180;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    // In SVG the positive y axis points down.
    const x = 100 * c,
      y = -100 * s;
    real.setAttribute("x2", x);
    imaginary.setAttribute("x1", x);
    imaginary.setAttribute("x2", x);
    imaginary.setAttribute("y2", y);
    radius.setAttribute("x2", x);
    radius.setAttribute("y2", y);
    dot.setAttribute("cx", x);
    dot.setAttribute("cy", y);
    sector.setAttribute(
      "d",
      degrees === 360
        ? "M28 0A28 28 0 1 0 -28 0A28 28 0 1 0 28 0Z"
        : `M0 0L28 0A28 28 0 ${degrees > 180 ? 1 : 0} 0 ${28 * c} ${-28 * s}Z`,
    );
    slider.value = String(degrees);
    slider.setAttribute("aria-valuetext", degrees + " degrees");
    find("[data-angle]").textContent = degrees + "°";
    find("[data-real]").textContent = decimal(c);
    find("[data-imag]").textContent = decimal(s);
  }
  function pause() {
    if (request !== null) cancelAnimationFrame(request);
    request = null;
    play.textContent = "Play";
  }
  function frame(time) {
    if (previousTime === undefined) previousTime = time;
    const steps = Math.floor((time - previousTime) * 0.03);
    if (steps > 0) {
      previousTime += steps / 0.03;
      draw((angle + steps) % 360);
    }
    request = requestAnimationFrame(frame);
  }
  play.addEventListener("click", () => {
    if (request !== null) return pause();
    previousTime = undefined;
    play.textContent = "Pause";
    request = requestAnimationFrame(frame);
  });
  slider.addEventListener("input", () => {
    pause();
    draw(Number(slider.value));
  });
  find("[data-reset]").addEventListener("click", () => {
    pause();
    draw(initial);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  window.addEventListener("pagehide", pause);
  window.addEventListener("hashchange", () => {
    if (figure.closest("[hidden]")) pause();
  });
  draw(initial);
  find(".controls").hidden = false;
}
// An MDX post can embed more than one instance of the same component.
document.querySelectorAll(".circle-demo").forEach(mountCircle);
