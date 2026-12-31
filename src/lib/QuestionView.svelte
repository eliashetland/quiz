<script>
  import { onDestroy } from 'svelte'
  import { fit } from './fit.js'
  import { isWritten } from './quiz.js'

  let { row, level, column, category, onclose } = $props()

  const q = $derived(row.questions[column])
  const hasAnswer = $derived(Boolean(q.answer.trim()))
  const body = $derived(isWritten(q) ? q.question.trim() : 'No question written for this tile.')
  // 'building' is a list appearing one entry at a time.
  let phase = $state('hidden') // hidden, building, shown
  let count = $state(0) // list entries on screen
  // A multi-line answer is a list: once shown it takes over the screen and the question shrinks.
  const lines = $derived(q.answer.trim().split('\n'))
  const listing = $derived(phase !== 'hidden' && lines.length > 1)
  const revealed = $derived(phase === 'shown' || listing)
  // List entries never wrap, so the text shrinks instead. Only real sentences may break.
  const wraps = $derived(lines.some((line) => line.length > 45))

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  let timer
  onDestroy(() => clearTimeout(timer))

  /** Start the reveal, skip to the end of it, or hide the answer again. */
  function advance() {
    if (phase === 'shown') phase = 'hidden'
    else if (phase === 'building' || calm || lines.length === 1) finish()
    else {
      phase = 'building'
      count = 0
      timer = setTimeout(next, 700)
    }
  }

  function next() {
    if (count === lines.length - 1) return finish()
    count += 1
    // Hold back the last entry.
    timer = setTimeout(next, count === lines.length - 1 ? 1600 : 450)
  }

  function finish() {
    clearTimeout(timer)
    count = lines.length
    phase = 'shown'
  }

  function onkeydown(event) {
    // Leave typing, and buttons reached with Tab, alone.
    if (event.target.closest('input, button, dialog')) return
    if (event.key === ' ' && hasAnswer) {
      event.preventDefault()
      if (!event.repeat) advance()
    } else if (event.key === 'Backspace') {
      event.preventDefault()
      onclose(true)
    }
  }
</script>

<svelte:window {onkeydown} />

<main class={[`level-${level}`, { listing }]}>
  <div class="top">
    <strong>{row.points}</strong>
    <span>{category}</span>
    <button onclick={() => onclose(false)}>Put tile back</button>
    <button onclick={() => onclose(true)}>Back to board</button>
  </div>

  <div class="content">
    {#if q.image}<img src={q.image} alt="" />{/if}
    {#if body}
      <div class="text" {@attach fit(body, listing ? 0.05 : 0.13)}><p>{body}</p></div>
    {/if}
  </div>

  {#if hasAnswer}
    <div class="answer">
      {#if revealed}
        <div class="text" {@attach fit(q.answer, 0.09)}>
          {#if listing}
            <div class={['list', { wraps }]} style:--rows={lines.length > 6 ? Math.ceil(lines.length / 2) : lines.length}>
              {#each lines as line, i}<span class={{ in: i < count, last: i === lines.length - 1 }}>{line}</span>{/each}
            </div>
          {:else}
            <p class="slam">{q.answer.trim()}</p>
          {/if}
        </div>
      {:else}
        <button
          class="reveal"
          onmousedown={(event) => event.preventDefault()}
          onclick={advance}>Show answer</button
        >
      {/if}
    </div>
  {/if}
</main>

<style>
  main {
    view-transition-name: tile;
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 1.5vh;
    padding: 1.4rem 1.8rem;
    border-radius: 14px;
    background: var(--level);
    color: var(--on-level);
  }
  main :focus-visible { outline-color: currentColor; }
  .top { display: flex; align-items: center; gap: 1rem; font-size: 1.5rem; }
  strong { font-weight: 800; font-stretch: 118%; font-size: 2.2rem; line-height: 1; }
  .top span { flex: 1; font-weight: 600; }
  button {
    padding: 0.55rem 0.95rem;
    border: 1.5px solid currentColor;
    border-radius: 8px;
    background: none;
    font-size: 1rem;
    font-weight: 650;
  }
  button:hover { background: rgb(0 0 0 / 0.1); }

  .content { flex: 1; min-height: 0; display: flex; gap: 2.5vw; }
  img { flex: 1.25; min-width: 0; height: 100%; object-fit: contain; }
  .text { flex: 1; min-width: 0; height: 100%; display: flex; overflow-y: auto; }
  p {
    margin: auto;
    max-width: 100%;
    font-weight: 700;
    line-height: 1.14;
    text-align: center;
    text-wrap: balance;
    white-space: pre-wrap;
    overflow-wrap: break-word;
  }

  .answer { height: 17vh; display: grid; place-items: center; border-top: 2px solid currentColor; padding-top: 1.5vh; }
  .answer .text { width: 100%; min-height: 0; }
  .listing .content { flex: 0 0 13vh; }
  .listing .answer { flex: 1; min-height: 0; grid-template-rows: minmax(0, 1fr); }
  .list {
    margin: auto;
    width: max-content;
    display: grid;
    grid-template-rows: repeat(var(--rows), auto);
    grid-auto-flow: column;
    column-gap: 1.5em;
    font-weight: 700;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    white-space: pre;
  }
  .list.wraps { width: auto; max-width: 100%; white-space: pre-wrap; }
  .list span { opacity: 0; justify-self: start; }
  .list .in { opacity: 1; animation: drop 0.35s cubic-bezier(0.2, 1.5, 0.4, 1); }
  .list .in.last {
    background: var(--on-level);
    color: var(--level);
    border-radius: 0.12em;
    padding: 0 0.15em;
    margin: 0 -0.15em;
    animation: slam 0.5s cubic-bezier(0.2, 1.4, 0.4, 1);
  }

  .answer .text { overflow: visible; }
  .slam { animation: slam 0.5s cubic-bezier(0.2, 1.4, 0.4, 1); }
  @keyframes slam { from { opacity: 0; transform: scale(2.6) rotate(-7deg); } }
  @keyframes drop { from { opacity: 0; transform: translateY(-0.6em); } }
  @media (prefers-reduced-motion: reduce) {
    .slam, .list .in, .list .in.last { animation: none; }
  }
  .reveal { padding: 0.8rem 1.6rem; font-size: 1.4rem; }
</style>
