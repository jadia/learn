// See how the ease changes the review days.
export default function mount(el) {
  el.innerHTML = `<label for="ease">Ease: <output>2.5</output></label>
    <input id="ease" type="range" min="1.3" max="3.5" step="0.1" value="2.5"><p>Reviews on day <output data-days></output></p>`;
  const input = el.querySelector('input');
  const draw = () => {
    const ease = Number(input.value);
    let gap = 2, day = 0;
    const days = [];
    for (let n = 0; n < 5; n++) { day += gap; days.push(day); gap = Math.max(gap + 1, Math.round(gap * ease)); }
    el.querySelector('output').textContent = ease.toFixed(1);
    el.querySelector('[data-days]').textContent = days.join(', ');
  };
  input.addEventListener('input', draw);
  draw();
}
