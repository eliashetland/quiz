<script>
  import { embedImage } from './files.js'
  import { SIZE } from './quiz.js'
  import { app } from './state.svelte.js'

  let { open = $bindable() } = $props()

  const position = $derived(open.r * SIZE + open.c)
  const row = $derived(app.quiz.rows[open.r])
  const q = $derived(row.questions[open.c])
  let error = $state('')
  let dragging = $state(false)

  const touch = () => (app.dirty = true)

  function go(step) {
    const next = position + step
    error = ''
    open = { r: Math.floor(next / SIZE), c: next % SIZE }
  }

  async function setImage(file) {
    if (!file) return
    const target = q // the user may move on to another tile while a big photo is converted
    error = ''
    try {
      target.image = await embedImage(file)
      touch()
    } catch (problem) {
      error = problem.message
    }
  }

  function onpaste(event) {
    const file = [...event.clipboardData.files].find((f) => f.type.startsWith('image/'))
    if (!file) return
    event.preventDefault()
    setImage(file)
  }

  function ondrop(event) {
    event.preventDefault()
    dragging = false
    setImage(event.dataTransfer.files[0])
  }
</script>

<dialog
  aria-label="Edit question"
  {@attach (node) => node.showModal()}
  onclose={() => (open = null)}
  {onpaste}
  {ondrop}
  ondragover={(event) => {
    event.preventDefault()
    dragging = true
  }}
  ondragleave={() => (dragging = false)}
>
  <div class="bar level-{open.r}">
    <strong>{row.points}</strong>
    <span>{app.quiz.categories[open.c] || `Column ${open.c + 1}`}</span>
  </div>

  {#key position}
    <label>
      Question
      <textarea rows="4" bind:value={q.question} oninput={touch} {@attach (node) => node.focus()}></textarea>
    </label>
    <label>
      Answer (optional, hidden until you reveal it)
      <textarea rows="2" bind:value={q.answer} oninput={touch}></textarea>
    </label>
  {/key}

  <div class="image" class:dragging>
    {#if q.image}
      <img src={q.image} alt="Attached to this question" />
      <button
        class="button"
        onclick={() => {
          q.image = ''
          touch()
        }}>Remove image</button
      >
    {:else}
      <p>Drop or paste an image here, or</p>
      <label class="button file">
        Choose image
        <input
          type="file"
          accept="image/*"
          onchange={(event) => {
            setImage(event.target.files[0])
            event.target.value = ''
          }}
        />
      </label>
    {/if}
  </div>
  {#if error}<p class="error" role="alert">{error}</p>{/if}

  <div class="actions">
    <button class="button" disabled={position === 0} onclick={() => go(-1)}>Previous</button>
    <button class="button" disabled={position === SIZE * SIZE - 1} onclick={() => go(1)}>Next</button>
    <button class="button primary" onclick={() => (open = null)}>Done</button>
  </div>
</dialog>

<style>
  dialog { width: min(46rem, 90vw); }
  dialog[open] { display: flex; flex-direction: column; gap: 1rem; }
  .bar { display: flex; align-items: baseline; gap: 0.8rem; margin: -1.5rem -1.5rem 0; padding: 0.9rem 1.5rem; background: var(--level); color: var(--on-level); font-weight: 600; }
  strong { font-size: 1.5rem; font-weight: 800; font-stretch: 118%; }
  label { display: grid; gap: 0.35rem; font-weight: 600; }
  textarea {
    padding: 0.6rem 0.7rem;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--ground);
    font-size: 1.15rem;
    font-weight: 450;
    line-height: 1.35;
    resize: none;
  }
  .image { height: 13rem; display: flex; align-items: center; justify-content: center; gap: 1rem; padding: 0.7rem; border: 2px dashed var(--line); border-radius: 10px; }
  .image.dragging { border-color: var(--cream); background: var(--ground); }
  .image img { max-height: 100%; max-width: 70%; object-fit: contain; }
  .file { position: relative; cursor: pointer; }
  .file input { position: absolute; inset: 0; opacity: 0; cursor: pointer; font-size: 0; }
  .file:focus-within { outline: 3px solid var(--cream); outline-offset: 2px; }
  .error { color: #ffb59c; }
  .actions { display: flex; gap: 0.6rem; }
  .actions .primary { margin-left: auto; }
</style>
