// SPDX-License-Identifier: AGPL-3.0-or-later
// Shirmail website: light / dark switch of the screenshots and enlarged view.
document.documentElement.classList.add('js');
var dialog = null, opener = null;
function closeBox() { if (dialog && dialog.open) dialog.close(); }
document.addEventListener('click', function (e) {
  var zoom = e.target.closest('.zoom');
  if (zoom) {
    dialog = dialog || document.querySelector('.lightbox');
    if (!dialog || typeof dialog.showModal !== 'function') return;
    var picture = dialog.querySelector('.lightbox__img');
    var shown = zoom.querySelector('img');
    picture.src = zoom.dataset.full;
    picture.alt = shown.alt;
    picture.classList.toggle('lightbox__img--detail', zoom.classList.contains('zoom--detail'));
    opener = zoom;
    dialog.showModal();
    dialog.querySelector('.lightbox__close').focus();
    return;
  }
  if (dialog && (e.target === dialog || e.target.closest('.lightbox__close') || e.target.classList.contains('lightbox__img'))) {
    closeBox();
    return;
  }
  var button = e.target.closest('.modes button');
  if (!button) return;
  var figure = button.closest('.window');
  figure.setAttribute('data-mode', button.dataset.mode);
  figure.querySelectorAll('.modes button').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b === button));
  });
});
document.addEventListener('close', function (e) {
  if (e.target === dialog && opener) { opener.focus(); opener = null; }
}, true);
