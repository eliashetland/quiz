<script>
  import { isWritten } from './quiz.js'
  import { app, key } from './state.svelte.js'

  let { editing, morphing, onpick } = $props()

  const showHeadings = $derived(editing || app.quiz.categories.some((name) => name.trim()))
</script>

<main>
  {#if showHeadings}
    <div class="headings">
      {#each app.quiz.categories as name, c}
        {#if editing}
          <input
            aria-label="Heading for column {c + 1}"
            placeholder="Heading (optional)"
            bind:value={app.quiz.categories[c]}
            oninput={() => (app.dirty = true)}
          />
        {:else}
          <h2>{name}</h2>
        {/if}
      {/each}
    </div>
  {/if}

  <div class="grid">
    {#each app.quiz.rows as row, r}
      {#each row.questions as q, c}
        {@const used = !editing && app.used.includes(key(r, c))}
        <button
          class="tile level-{r}"
          class:used
          class:editing
          class:blank={editing && !isWritten(q)}
          style:view-transition-name={morphing === key(r, c) ? 'tile' : null}
          aria-label="{app.quiz.categories[c] || `Column ${c + 1}`}, {row.points} points{used ? ', played' : ''}"
          onclick={() => onpick(r, c)}
        >
          <span class="points">{row.points}</span>
          {#if editing}
            <span class="preview">{q.question.trim() || (q.image ? 'Image only' : 'Add question')}</span>
            {#if q.image}<img src={q.image} alt="" />{/if}
          {/if}
        </button>
      {/each}
    {/each}
  </div>
</main>

<style>
  main { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 0.7rem; }
  .headings, .grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.7rem; }
  .grid { flex: 1; min-height: 0; grid-template-rows: repeat(5, minmax(0, 1fr)); }

  h2, input {
    width: 100%;
    text-align: center;
    font-size: clamp(1rem, 1.6vw, 2rem);
    font-weight: 700;
    line-height: 1.15;
    overflow-wrap: anywhere;
  }
  h2 { align-self: end; }
  input { padding: 0.3rem; border: 1px solid var(--line); border-radius: 8px; background: none; font-size: 1.05rem; }
  input::placeholder { color: var(--muted); font-weight: 500; }

  .tile {
    position: relative;
    display: grid;
    place-items: center;
    overflow: hidden;
    border: 0;
    border-radius: 10px;
    background: var(--level);
    color: var(--on-level);
  }
  .points {
    font-size: min(4.6vw, 8vh);
    font-weight: 800;
    font-stretch: 118%;
    font-variant-numeric: tabular-nums;
    letter-spacing: -0.02em;
    line-height: 1;
  }
  .tile:not(.used):hover { filter: brightness(1.08); }
  .used { background: var(--ground-deep); color: var(--cream); }
  .used .points { opacity: 0.22; }

  .editing { grid-template-rows: auto 1fr; place-items: start; gap: 0.3rem; padding: 0.7rem 0.8rem; text-align: left; }
  .editing .points { font-size: 1.05rem; letter-spacing: 0; }
  .preview {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    font-size: 0.95rem;
    line-height: 1.25;
    font-weight: 550;
    overflow-wrap: anywhere;
  }
  .editing img { position: absolute; top: 0.5rem; right: 0.5rem; height: 1.7rem; max-width: 3rem; object-fit: cover; border-radius: 4px; }
  .blank { background: none; border: 2px dashed var(--level); color: var(--cream); }
</style>
