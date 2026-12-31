{
  // Videos open in a player on the page. Without JavaScript the links simply go to YouTube.
  const dlg = document.createElement('dialog');
  dlg.innerHTML = '<div class="bar"><span></span><button type="button">Close</button></div><div class="slot"></div>';
  document.body.append(dlg);
  const slot = dlg.querySelector('.slot'), label = dlg.querySelector('span');
  dlg.querySelector('button').onclick = () => dlg.close();
  dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  dlg.onclose = () => slot.replaceChildren();
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-yt]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const p = document.createElement('iframe');
    p.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0';
    p.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    p.referrerPolicy = 'strict-origin-when-cross-origin';
    p.title = label.textContent = a.dataset.title;
    slot.replaceChildren(p);
    dlg.showModal();
  });

  // The hero: perspective projection, live. Similar triangles set the size of the picture.
  const bug = document.getElementById('bug');
  if (bug) {
    const svg = bug.ownerSVGElement, eye = { x: 92, y: 170 }, plane = 214, el = id => document.getElementById(id);
    let x = 470, y = 120, grab = null;
    const draw = () => {
      x = Math.min(640, Math.max(330, x)); y = Math.min(238, Math.max(80, y));
      const k = (plane - eye.x) / (x - eye.x), py = eye.y + (y - eye.y) * k;
      bug.setAttribute('transform', `translate(${x} ${y})`);
      el('ray').setAttribute('d', `M${eye.x} ${eye.y}L${x} ${y}`);
      el('img').setAttribute('transform', `translate(${plane} ${py}) skewY(-14) scale(${k * 0.62} ${k})`);
      el('shade').setAttribute('cx', x); el('shade').setAttribute('rx', 30 + y / 9);
      // The agent watches the bug: six pictures in one file, far or near by up, level or down.
      const face = el('agent').firstElementChild;
      face.setAttribute('x', -480 * (y < 125 ? 0 : y < 185 ? 1 : 2));
      face.setAttribute('y', x < 520 ? 0 : -520);
    };
    const at = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    bug.onpointerdown = e => { const p = at(e); grab = { x: x - p.x, y: y - p.y }; bug.setPointerCapture(e.pointerId); };
    bug.onpointermove = e => { if (!grab) return; const p = at(e); x = p.x + grab.x; y = p.y + grab.y; draw(); };
    bug.onpointerup = bug.onpointercancel = () => { grab = null; };
    bug.onkeydown = e => {
      const d = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key];
      if (d) { e.preventDefault(); x += d[0]; y += d[1]; draw(); }
    };
    draw();
  }
}
