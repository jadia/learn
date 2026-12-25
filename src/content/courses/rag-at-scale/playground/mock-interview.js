// A random question, 60 seconds to say your answer aloud, then the points to compare with.
export const QUESTIONS = [
  ['What is RAG, and what problem does it solve?', ['Search, put the passages in the prompt, answer from them', 'Private, new and traceable facts', 'It lowers made-up answers, never to zero']],
  ['How did you decide on your chunk size?', ['Follow the structure of the document', 'Compare sizes on a golden set', 'A failure that changed your mind']],
  ['Why run BM25 when you have embeddings?', ['Codes, names and rare words', 'Joined with RRF', 'You can see why something matched']],
  ['How does HNSW work?', ['A graph in layers, like a skip list', 'Best-first search with two heaps', 'efSearch trades speed for recall', 'Deletes are the weak spot']],
  ['What does a reranker do that embeddings can\'t?', ['Reads question and chunk together', 'Too slow for the whole library', 'Can\'t bring back what search missed']],
  ['An answer is wrong. What do you do first?', ['Open the trace', 'Was the right passage in the prompt?', 'Retrieval problem or generation problem', 'Add the case to the golden set']],
  ['How do you know your system is good?', ['Golden set with right passages', 'Recall@k and MRR for the search', 'Faithfulness for the answer', 'A judge model checked against people']],
  ['How do you stop people seeing documents they shouldn\'t?', ['Filter inside the search', 'Identity from the sign-in, not from the model', 'Access groups in the cache key']],
  ['When would you use an agent and not a fixed pipeline?', ['The next search depends on the last result', 'Costs more time and money', 'Limits on steps in code', 'Fixed path stays the default']],
  ['Models read a million tokens. Why retrieve at all?', ['20 billion tokens don\'t fit', 'Cost per question', 'Similar facts get mixed up', 'Access differs per person']],
  ['How much memory do 60 million vectors need?', ['60 million x 1,024 x 4 bytes is about 250 GB', 'One bit per number is about 8.5 GB', 'Links add about 8 GB', 'Re-score from SSD']],
  ['The model says "I don\'t know" too often. What now?', ['Look at logged refusals', 'Missing document, failed search or strict cut-off?', 'Tune the cut-off on labelled questions']],
  ['How do you handle a document that changes every day?', ['Hash to skip what is the same', 'New version hidden, then switch', 'Clear saved answers', 'Alert on the oldest waiting change']],
  ['What would you improve in a system you built?', ['One honest weakness', 'How you noticed it', 'What you\'d measure to prove the fix']],
];
export default function mount(el) {
  let order = [];
  let q = null;
  let timer = null;
  let end = 0;
  el.innerHTML = `
    <div style="display:grid;gap:12px">
      <p data-q style="margin:0;font-weight:600;min-height:3em">Press the button and answer aloud.</p>
      <p data-t style="margin:0;font-size:1.4rem;font-variant-numeric:tabular-nums">1:00</p>
      <div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-new>Ask me something</button><button type="button" data-show disabled>Compare</button></div>
      <div data-a aria-live="polite"></div>
    </div>`;
  const $ = (s) => el.querySelector(s);
  const stop = () => { clearInterval(timer); timer = null; };
  function tick() {
    if (!el.isConnected) { stop(); return; }
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    $('[data-t]').textContent = left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Time. Finish your sentence.';
    if (!left) stop();
  }
  $('[data-new]').addEventListener('click', () => {
    if (!order.length) order = QUESTIONS.map((_, i) => i).sort(() => Math.random() - 0.5);
    q = QUESTIONS[order.pop()];
    $('[data-q]').textContent = q[0];
    $('[data-a]').innerHTML = '';
    $('[data-new]').textContent = 'Another one';
    $('[data-show]').disabled = false;
    end = Date.now() + 60000;
    stop();
    timer = setInterval(tick, 250);
    tick();
  });
  $('[data-show]').addEventListener('click', () => {
    stop();
    $('[data-a]').innerHTML = `<div>Did you mention:</div>${q[1].map((p) =>
      `<label style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:22px;height:22px;flex:none"> ${p}</label>`).join('')}`;
    $('[data-show]').disabled = true;
  });
}
