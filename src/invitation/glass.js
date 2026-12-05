// A small displacement map bends the real backdrop. The sixth-power outline
// follows the reference shader, while the links and labels stay in the DOM.
(() => {
  if (!window.ResizeObserver || !window.SVGFEImageElement) return;
  const canvas = document.createElement("canvas");
  const size = 96;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const pixels = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) * 2 / size - 1;
      const v = (y + 0.5) * 2 / size - 1;
      const radius = (u ** 6 + v ** 6) ** (1 / 6);
      const bend = radius < 1 ? Math.sin(Math.PI * radius ** 3) : 0;
      const i = 4 * (size * y + x);
      pixels.data.set([128 - 126 * u * bend, 128 - 126 * v * bend, 128, 255], i);
    }
  }
  ctx.putImageData(pixels, 0, 0);
  const profile = canvas.toDataURL();
  const defs = document.querySelector(".symbols defs");
  const still = matchMedia("(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce)");

  function svgChild(parent, tag, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    parent.append(el);
    return el;
  }

  function attachLens(surface, id) {
    const filter = svgChild(defs, "filter", {
      id, x:"0%", y:"0%", width:"100%", height:"100%", "color-interpolation-filters":"sRGB"
    });
    // Mid-grey samples the original pixel everywhere outside the moving lens.
    svgChild(filter, "feFlood", {"flood-color":"#808080", result:"neutral"});
    const lens = svgChild(filter, "feImage", {href:profile, preserveAspectRatio:"none", result:"profile"});
    const map = svgChild(filter, "feMerge", {result:"map"});
    svgChild(map, "feMergeNode", {in:"neutral"});
    svgChild(map, "feMergeNode", {in:"profile"});
    svgChild(filter, "feDisplacementMap", {
      in:"SourceGraphic", in2:"map", xChannelSelector:"R", yChannelSelector:"G", scale:24
    });
    let point = null;
    let frame = 0;
    function paint() {
      frame = 0;
      const rect = surface.getBoundingClientRect();
      const width = Math.min(rect.width, rect.height * 2.8);
      const height = rect.height;
      const cx = point && !still.matches ? point.x - rect.left : rect.width / 2;
      const cy = point && !still.matches ? point.y - rect.top : height / 2;
      lens.setAttribute("x", cx - width / 2);
      lens.setAttribute("y", cy - height / 2);
      lens.setAttribute("width", width);
      lens.setAttribute("height", height);
      surface.style.setProperty("--lens-x", cx + "px");
      surface.style.setProperty("--lens-y", cy + "px");
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
    function track(event) {
      if (still.matches) return;
      point = {x:event.clientX, y:event.clientY};
      schedule();
    }
    function center() { point = null; schedule(); }
    surface.addEventListener("pointermove", track, {passive:true});
    surface.addEventListener("pointerdown", track, {passive:true});
    surface.addEventListener("pointerleave", center);
    surface.addEventListener("pointercancel", center);
    const observer = new ResizeObserver(schedule);
    observer.observe(surface);
    paint();
    surface.classList.add("has-lens");
  }
  attachLens(document.querySelector(".masthead"), "glass-header");
  attachLens(document.querySelector(".guest-tools"), "glass-toolbar");
  attachLens(document.querySelector(".language-tools"), "glass-language");
})();
