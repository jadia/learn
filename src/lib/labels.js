/**
 * In <label>Ease <output/> <input/></label> the browser ties the label to the
 * output, because it comes first, and a screen reader finds the slider unnamed.
 * This ties each label to the control inside it.
 */
export function tieLabels(el, prefix) {
  let n = 0;
  for (const label of el.querySelectorAll('label:not([for])')) {
    const control = label.querySelector('input, select, textarea');
    if (!control) continue;
    control.id ||= `${prefix}-${++n}`;
    label.htmlFor = control.id;
  }
}
