<script>
  import Score from './Score.svelte'
  import { app, newTeam } from './state.svelte.js'

  let { editing, points, onremove } = $props()

  // Clicking must not leave the button focused, or the next Space would award the points again.
  const keepFocus = (event) => event.preventDefault()
</script>

<footer>
  {#each app.teams as team (team.id)}
    <section>
      <input class="name" aria-label="Team name" bind:value={team.name} />
      <Score {team} />
      {#if points}
        <div class="award">
          <button class="plus" aria-label="Give {team.name} {points} points" onmousedown={keepFocus} onclick={() => (team.score += points)}>+{points}</button>
          <button aria-label="Take {points} points from {team.name}" onmousedown={keepFocus} onclick={() => (team.score -= points)}>−{points}</button>
        </div>
      {:else if editing}
        <button class="remove" onclick={() => onremove(team)}>Remove</button>
      {/if}
    </section>
  {/each}
  {#if !points && app.teams.length < 8}
    <button class="add" onclick={() => app.teams.push(newTeam(app.teams.length + 1))}>Add team</button>
  {/if}
</footer>

<style>
  footer { display: flex; gap: 0.7rem; }
  section {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 0.6rem 0.7rem;
    border-radius: 10px;
    background: var(--ground-deep);
  }
  input { width: 100%; border: 0; border-radius: 6px; background: none; text-align: center; text-overflow: ellipsis; }
  input:hover { background: rgb(255 244 217 / 0.08); }
  .name { font-size: 1.15rem; font-weight: 600; }

  .award { display: flex; gap: 0.4rem; width: 100%; margin-top: 0.4rem; }
  .award button {
    flex: 1;
    min-width: 0;
    padding: 0.5rem 0;
    border: 1px solid var(--line);
    border-radius: 7px;
    background: none;
    font-size: clamp(0.85rem, 1.2vw, 1.15rem);
    font-weight: 700;
  }
  .award button:hover { background: rgb(255 244 217 / 0.12); }
  .award .plus { flex: 1.5; background: var(--cream); border-color: var(--cream); color: var(--ground-deep); }
  .award .plus:hover { background: #fff; }
  .award button:active { translate: 0 1px; }

  .remove { border: 0; background: none; color: var(--muted); font-size: 0.9rem; text-decoration: underline; }
  .remove:hover { color: var(--cream); }
  .add { padding: 0 1rem; border: 1px dashed var(--line); border-radius: 10px; background: none; color: var(--muted); font-weight: 600; }
  .add:hover { color: var(--cream); }
</style>
