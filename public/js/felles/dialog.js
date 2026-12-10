// Bekreftelse før sletting (EXPERIENCE.md, «Bekreftelse før sletting», DESIGN.md, dialog).
// En <dialog> med showModal(). Fokus starter på «Avbryt», og Esc betyr avbryt.
// Etterpå går fokus tilbake til knappen som åpnet dialogen. Brukes av D3 (2-3), og av D1 og D2 (6-1).

let teller = 0;

/** Viser dialogen og gir et løfte som blir true når brukeren bekrefter, ellers false. */
export function bekreft({ tittel, tekst, avbryt, bekreft: bekreftTekst }, utloser) {
  teller += 1;
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby', `dialog-tittel-${teller}`);
  dialog.setAttribute('aria-describedby', `dialog-tekst-${teller}`);

  const h2 = document.createElement('h2');
  h2.id = `dialog-tittel-${teller}`;
  h2.textContent = tittel;
  const p = document.createElement('p');
  p.id = `dialog-tekst-${teller}`;
  p.textContent = tekst;

  const knapper = document.createElement('div');
  knapper.className = 'actions';
  const nei = document.createElement('button');
  nei.type = 'button';
  nei.className = 'btn btn-secondary';
  nei.textContent = avbryt;
  const ja = document.createElement('button');
  ja.type = 'button';
  ja.className = 'btn btn-danger';
  ja.textContent = bekreftTekst;
  knapper.append(nei, ja);

  dialog.append(h2, p, knapper);
  document.body.append(dialog);

  return new Promise((resolve) => {
    nei.addEventListener('click', () => dialog.close('avbryt'));
    ja.addEventListener('click', () => dialog.close('ok'));
    // Esc lukker dialogen med tom returnValue, altså avbryt.
    dialog.addEventListener('close', () => {
      const ok = dialog.returnValue === 'ok';
      dialog.remove();
      if (!ok) utloser?.focus();
      resolve(ok);
    });
    dialog.showModal();
    nei.focus();
  });
}
