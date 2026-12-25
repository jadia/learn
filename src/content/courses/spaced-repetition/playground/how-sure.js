// Ten claims about learning. Say whether each is true and how sure you are, then see how well the two match.
export default function mount(el) {
  const CLAIMS = [
    ['You learn more when teaching matches your style, such as visual or auditory.', false, 'Careful tests don’t find it. People do have preferences, but matching them didn’t improve results.'],
    ['A large review rated highlighting and rereading as low in usefulness.', true, 'Both were rated low. Practice tests and spacing were the only two rated high.'],
    ['People remember 10% of what they read and 90% of what they do.', false, 'Nobody has found a study behind those round numbers.'],
    ['Reading a text 3 times and recalling it 3 times can beat reading it 14 times.', true, 'A week later it was 61% against 40%, in a study with students.'],
    ['Gaps between reviews must keep growing, or the method fails.', false, 'Even gaps did about as well in a review of many studies. Growing gaps mostly save you time.'],
    ['Mixing topics works better than one at a time for every kind of material.', false, 'It helps when you must tell similar things apart. For lists of words, one at a time did better.'],
    ['Testing yourself helps little if you miss most answers and never check them.', true, 'In studies with no feedback and few right answers, the benefit was close to zero.'],
    ['With 10,000 hours of practice, anyone becomes an expert.', false, 'Practice explained about a quarter of the differences in games, and very little in education and most jobs.'],
    ['If studying feels harder, you are learning more.', false, 'Only some difficulty helps. If you lack the basics to answer at all, it’s just hard.'],
    ['Students who mostly reread expect to remember more than they do.', true, 'The rereading group gave the highest predictions and had the lowest scores a week later.'],
  ];
  const CHOICES = [['Sure it’s true', true, 90], ['Probably true', true, 65], ['Probably false', false, 65], ['Sure it’s false', false, 90]];
  let at, log;
  el.innerHTML = `
    <p data-count style="margin:0 0 .2rem;color:var(--muted)"></p>
    <p data-q aria-live="polite" style="margin:0 0 .8rem;font-weight:600;font-size:1.08rem;min-height:4.6em"></p>
    <div data-opts role="group" aria-label="Your answer" style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem"></div>
    <div data-out aria-live="polite" style="margin-top:.8rem"></div>`;
  const $ = (n) => el.querySelector(`[data-${n}]`);
  function button(text, act, wide) {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
    b.style.cssText = `min-height:52px;padding:.3rem .5rem;line-height:1.3;${wide ? 'grid-column:span 2' : ''}`;
    b.addEventListener('click', act);
    return b;
  }
  function start() { at = 0; log = []; ask(); }
  function ask() {
    $('count').textContent = `${at + 1} of ${CLAIMS.length}`;
    $('q').textContent = CLAIMS[at][0];
    $('out').innerHTML = '';
    $('opts').replaceChildren(...CHOICES.map(([text, says, sure]) => button(text, () => answer(says, sure))));
  }
  function answer(says, sure) {
    const [, truth, why] = CLAIMS[at];
    const ok = says === truth;
    log.push([sure, ok]);
    $('out').innerHTML = `<p style="margin:0"><strong style="color:var(--${ok ? 'good' : 'bad'})">${ok ? 'Right' : 'Wrong'}, it’s ${truth}.</strong> ${why}</p>`;
    $('opts').replaceChildren(button(at + 1 === CLAIMS.length ? 'See how sure you were' : 'Next claim', () => { if (++at === CLAIMS.length) finish(); else ask(); }, true));
  }
  function finish() {
    $('count').textContent = 'Done';
    $('q').textContent = `${log.filter(([, ok]) => ok).length} of ${CLAIMS.length} right`;
    const rows = [[90, 'When you were sure'], [65, 'When you said probably']].map(([sure, text]) => {
      const mine = log.filter(([s]) => s === sure);
      if (!mine.length) return `<p style="margin:.5rem 0 0"><strong>${text}:</strong> you never picked this.</p>`;
      const hits = mine.filter(([, ok]) => ok).length;
      return `<p style="margin:.5rem 0 0"><strong>${text}:</strong> ${hits} of ${mine.length} right. About ${Math.max(1, Math.round((mine.length * sure) / 100))} would fit those words.</p>`;
    });
    $('out').innerHTML = `${rows.join('')}<p style="margin:.7rem 0 0">Ten claims are too few for a verdict. Keep the habit: say how sure you are before you look.</p>`;
    $('opts').replaceChildren(button('Start again', start, true));
  }
  start();
}
