// Felles hjelp for skjemaene «Logg inn» og «Opprett konto» (story 2-1).
// Tekstene kommer fra serveren (lib/messages.js), så de står bare ett sted.

const NETTVERKSFEIL = 'Noe gikk galt. Prøv igjen.';

/** POST med JSON. Gir `{ ok, status, feil }`, der `feil` er feilobjektet fra API-et. */
export async function postJson(url, data) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) return { ok: true, status: res.status };
    const body = await res.json().catch(() => ({}));
    return { ok: false, status: res.status, feil: body.feil ?? { melding: NETTVERKSFEIL } };
  } catch {
    return { ok: false, status: 0, feil: { melding: NETTVERKSFEIL } };
  }
}

/** Fjerner alle feilmeldinger i skjemaet. Feilboksen kan mangle (skjemaet «Ny analyse» i 3-1). */
export function nullstillFeil(form, feilboks = null) {
  if (feilboks) {
    feilboks.textContent = '';
    feilboks.classList.remove('alert');
  }
  for (const felt of form.querySelectorAll('[aria-invalid]')) {
    felt.removeAttribute('aria-invalid');
    const feilId = `${felt.id}-feil`;
    felt.setAttribute('aria-describedby', (felt.getAttribute('aria-describedby') ?? '').replace(feilId, '').trim());
    if (!felt.getAttribute('aria-describedby')) felt.removeAttribute('aria-describedby');
    document.getElementById(feilId)?.remove();
  }
}

/** Feilmelding under feltet med «⚠», rød kant og fokus på feltet (DESIGN.md, field). */
export function visFeltfeil(felt, melding) {
  const feilId = `${felt.id}-feil`;
  const p = document.createElement('p');
  p.className = 'err';
  p.id = feilId;
  const ikon = document.createElement('span');
  ikon.setAttribute('aria-hidden', 'true');
  ikon.textContent = '⚠ ';
  p.append(ikon, melding);
  felt.after(p);
  felt.setAttribute('aria-invalid', 'true');
  felt.setAttribute('aria-describedby', `${felt.getAttribute('aria-describedby') ?? ''} ${feilId}`.trim());
  felt.focus();
}

/** Feilboks med role="alert" over knappen. */
export function visFeilboks(feilboks, melding) {
  feilboks.textContent = melding;
  feilboks.classList.add('alert');
}
