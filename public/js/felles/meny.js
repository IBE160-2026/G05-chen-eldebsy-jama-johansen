// Mobilmenyen «☰ Meny» (story 7-1, DESIGN.md «Toppmeny», EXPERIENCE.md «Interaction Primitives»).
// Menyen er progressiv: HTML-en har lenkene, og uten JavaScript vises de som før. Dette skriptet setter inn
// knappen og klassen `har-menyknapp` på nav. Under 600 px skjuler CSS-en lista til knappen åpner den.
// Esc lukker den åpne lista, også når fokus er utenfor menyen, og gir fokus tilbake til knappen.
const nav = document.querySelector('nav[aria-label="Hovedmeny"]');
const liste = nav?.querySelector('.meny');

if (nav && liste) {
  liste.id ||= 'hovedmeny-lenker';

  const knapp = document.createElement('button');
  knapp.type = 'button';
  knapp.className = 'menyknapp';
  knapp.setAttribute('aria-expanded', 'false');
  knapp.setAttribute('aria-controls', liste.id);
  const ikon = document.createElement('span');
  ikon.setAttribute('aria-hidden', 'true');
  ikon.textContent = '☰';
  knapp.append(ikon, ' Meny');

  const settApen = (apen) => {
    knapp.setAttribute('aria-expanded', String(apen));
    liste.classList.toggle('apen', apen);
  };

  knapp.addEventListener('click', () => settApen(knapp.getAttribute('aria-expanded') !== 'true'));
  // På document, så Esc også lukker lista når fokus har gått videre fra menyen.
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || knapp.getAttribute('aria-expanded') !== 'true') return;
    settApen(false);
    knapp.focus();
  });

  liste.before(knapp);
  nav.classList.add('har-menyknapp');
}
