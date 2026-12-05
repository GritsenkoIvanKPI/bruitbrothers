/* No "Save image / Copy image" menu and no dragging for pictures, including the dither canvases and the drawn brothers.
   This stops casual copying only: screenshots are made by the device and no website can block them. */
(() => {
  const PICTURE = 'img, picture, canvas, video, svg, [role="img"], [data-dither], .hero__media, .service__media, .trust__logo';
  const isPicture = t => t instanceof Element && !!t.closest(PICTURE);
  document.addEventListener('contextmenu', e => { if (isPicture(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', e => { if (isPicture(e.target)) e.preventDefault(); });
})();
