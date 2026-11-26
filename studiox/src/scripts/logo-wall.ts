/**
 * Logos on the client wall are CSS masks (Clients.astro), so a logo uploaded with a solid
 * background shows as a filled box. For each mark with a cleaned copy, load a 64 px probe and look
 * at its corners: all opaque means a solid background, so use the copy with it removed.
 */
export function initLogoWall() {
  document
    .querySelectorAll<HTMLElement>("[data-logo-clean][data-logo-probe]")
    .forEach(async (mark) => {
      const probe = new Image();
      probe.crossOrigin = "anonymous";
      probe.src = mark.dataset.logoProbe!;
      try {
        await probe.decode();
        const w = probe.naturalWidth;
        const h = probe.naturalHeight;
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const g = canvas.getContext("2d", { willReadFrequently: true });
        if (!g) return;
        g.drawImage(probe, 0, 0);
        const corners: [number, number][] = [
          [0, 0],
          [w - 1, 0],
          [0, h - 1],
          [w - 1, h - 1],
        ];
        const opaque = corners.every(
          ([x, y]) => g.getImageData(x, y, 1, 1).data[3] > 250,
        );
        if (opaque)
          mark.style.setProperty("--mask", `url(${mark.dataset.logoClean})`);
      } catch {
        // probe blocked or failed: keep the logo as uploaded
      }
    });
}
