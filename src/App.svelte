<script>
  import { tick } from 'svelte'
  import Board from './lib/Board.svelte'
  import QuestionEditor from './lib/QuestionEditor.svelte'
  import QuestionView from './lib/QuestionView.svelte'
  import Teams from './lib/Teams.svelte'
  import { openFile, saveFile } from './lib/files.js'
  import { blankQuiz, isWritten, parse, serialise } from './lib/quiz.js'
  import { app, key } from './lib/state.svelte.js'
  import { store } from './lib/storage.js'

  const written = $derived(app.quiz.rows.flatMap((row) => row.questions).filter(isWritten).length)

  // Start on the board once there are questions, so a reload never shows the answers to the room.
  let editing = $state(app.quiz.rows.every((row) => !row.questions.some(isWritten)))
  let open = $state(null) // { r, c } of the question on screen, or being edited
  let morphing = $state(null) // key of the tile that grows into, or shrinks from, the question
  let fullscreen = $state(false)
  let notice = $state('')
  let question = $state(null) // pending confirmation: { text, action, resolve }
  let fileHandle = $state.raw(null)

  $effect(() => {
    const snapshot = $state.snapshot(app)
    const timer = setTimeout(() => {
      store(snapshot).catch((error) => say(`Autosave failed: ${error.message}`))
    }, 200)
    return () => clearTimeout(timer)
  })

  let noticeTimer
  function say(text) {
    notice = text
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => (notice = ''), 5000)
  }

  // An in-page dialog, because the browser's own confirm() drops out of full screen.
  const confirm = (text, action) =>
    new Promise((resolve) => (question = { text, action, resolve }))
  function answer(result) {
    question?.resolve(result)
    question = null
  }

  async function show(r, c) {
    if (editing) {
      open = { r, c }
      return
    }
    await morph(key(r, c), () => (open = { r, c }))
  }

  function closeQuestion(played) {
    const id = key(open.r, open.c)
    return morph(id, () => {
      app.used = app.used.filter((other) => other !== id)
      if (played) app.used.push(id)
      open = null
    })
  }

  async function morph(id, change) {
    if (!document.startViewTransition) return change()
    morphing = id
    await tick()
    const transition = document.startViewTransition(async () => {
      change()
      await tick()
    })
    await transition.finished
    if (morphing === id) morphing = null
  }

  const okToReplace = async () =>
    !app.dirty || (await confirm('This quiz has changes that are not saved to a file.', 'Discard changes'))

  function replaceQuiz(quiz, handle) {
    app.quiz = quiz
    app.used = []
    app.dirty = false
    fileHandle = handle
  }

  async function newQuiz() {
    if (await okToReplace()) replaceQuiz(blankQuiz(), null)
  }

  async function openQuiz() {
    if (!(await okToReplace())) return
    try {
      const file = await openFile()
      if (file) replaceQuiz(parse(file.text), file.handle)
    } catch (error) {
      say(error.message)
    }
  }

  async function saveQuiz(handle) {
    try {
      const saved = await saveFile(serialise(app.quiz), app.quiz.title, handle)
      if (!saved) return
      fileHandle = saved.handle
      app.dirty = false
      say('Quiz saved.')
    } catch (error) {
      say(`Could not save: ${error.message}`)
    }
  }

  async function restart() {
    if (!(await confirm('Set every score to 0 and bring back all the tiles?', 'Restart game'))) return
    app.used = []
    for (const team of app.teams) team.score = 0
  }

  async function removeTeam(team) {
    if (team.score && !(await confirm(`Remove ${team.name} and its ${team.score} points?`, 'Remove team'))) return
    app.teams = app.teams.filter((other) => other.id !== team.id)
  }

  function toggleFullscreen() {
    const change = fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen()
    change.catch((error) => say(`Full screen failed: ${error.message}`))
  }

  function onkeydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      if (!event.repeat) saveQuiz(fileHandle)
    }
  }
</script>

<svelte:window {onkeydown} />
<svelte:document onfullscreenchange={() => (fullscreen = Boolean(document.fullscreenElement))} />
<svelte:head><title>{app.quiz.title || 'Quiz board'}</title></svelte:head>

<div class="screen">
  {#if open && !editing}
    <QuestionView
      row={app.quiz.rows[open.r]}
      level={open.r}
      column={open.c}
      category={app.quiz.categories[open.c]}
      onclose={closeQuestion}
    />
  {:else}
    <header>
      {#if editing}
        <input
          class="title"
          aria-label="Quiz title"
          placeholder="Name this quiz"
          bind:value={app.quiz.title}
          oninput={() => (app.dirty = true)}
        />
        <span class="status">{written} of 25 written{app.dirty ? ', not saved to a file' : ''}</span>
        <button class="button" onclick={newQuiz}>New quiz</button>
        <button class="button" onclick={openQuiz}>Open…</button>
        <button class="button" onclick={() => saveQuiz(fileHandle)}>Save</button>
        {#if fileHandle}<button class="button" onclick={() => saveQuiz(null)}>Save as…</button>{/if}
        <button class="button primary" onclick={() => (editing = false)}>Play</button>
      {:else}
        <h1 class="title">{app.quiz.title}</h1>
        <button class="button" onclick={() => (editing = true)}>Edit quiz</button>
        <button class="button" onclick={openQuiz}>Open…</button>
        <button class="button" onclick={restart}>Restart game</button>
        <button class="button" onclick={toggleFullscreen}>{fullscreen ? 'Exit full screen' : 'Full screen'}</button>
      {/if}
    </header>
    <Board {editing} {morphing} onpick={show} />
  {/if}
  <Teams {editing} points={open && !editing ? app.quiz.rows[open.r].points : null} onremove={removeTeam} />
</div>

{#if open && editing}
  <QuestionEditor bind:open />
{/if}

{#if question}
  <dialog class="confirm" {@attach (node) => node.showModal()} onclose={() => answer(false)}>
    <p>{question.text}</p>
    <div>
      <button class="button" onclick={() => answer(false)}>Cancel</button>
      <button class="button primary" onclick={() => answer(true)}>{question.action}</button>
    </div>
  </dialog>
{/if}

<div class="notice" role="status">{#if notice}<p>{notice}</p>{/if}</div>

<style>
  .screen {
    height: 100%;
    min-width: 960px;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1.1rem 1.5rem 1.25rem;
  }
  header { display: flex; align-items: center; gap: 0.6rem; }
  .title {
    flex: 1;
    min-width: 0;
    font-size: 1.5rem;
    font-weight: 750;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  input.title {
    padding: 0.25rem 0;
    border: 0;
    border-bottom: 2px solid var(--line);
    background: none;
  }
  input::placeholder { color: var(--muted); }
  .status { color: var(--muted); margin: 0 0.6rem; }
  .confirm { max-width: 28rem; font-size: 1.15rem; line-height: 1.45; }
  .confirm div { display: flex; justify-content: flex-end; gap: 0.6rem; margin-top: 1.5rem; font-size: 1rem; }
  .notice { position: fixed; top: 1rem; left: 50%; translate: -50%; z-index: 2; }
  .notice p { padding: 0.7rem 1.1rem; border-radius: 8px; background: var(--cream); color: var(--ink); font-weight: 600; }
</style>
