<script>
  import { cubicOut } from 'svelte/easing'
  import { Tween } from 'svelte/motion'

  let { team } = $props()

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Only the number on screen is animated. team.score changes at once, so quick clicks always add up.
  const rolling = Tween.of(() => team.score, { duration: calm ? 0 : 700, easing: cubicOut })
  let typing = $state(false)

  function onblur(event) {
    typing = false
    team.score = event.target.valueAsNumber || 0
    rolling.set(team.score, { duration: 0 })
    event.target.value = team.score // an emptied field shows 0 again
  }
</script>

<input
  type="number"
  step="50"
  aria-label="Score for {team.name}"
  value={typing ? team.score : Math.round(rolling.current)}
  onfocus={(event) => {
    typing = true
    event.target.value = team.score
    event.target.select()
  }}
  onmousedown={(event) => {
    // Focus by hand: Safari would otherwise place the caret and lose the selection made on focus.
    if (document.activeElement === event.target) return
    event.preventDefault()
    event.target.focus()
  }}
  oninput={(event) => {
    // Empty or half-typed ("-") is not a number yet.
    if (!Number.isNaN(event.target.valueAsNumber)) team.score = event.target.valueAsNumber
  }}
  {onblur}
  onkeydown={(event) => event.key === 'Enter' && event.target.blur()}
/>

<style>
  input {
    width: 100%;
    border: 0;
    border-radius: 6px;
    background: none;
    text-align: center;
    font-size: clamp(1.6rem, 2.6vw, 3rem);
    line-height: 1.1;
    font-weight: 800;
    font-stretch: 112%;
    font-variant-numeric: tabular-nums;
    appearance: textfield;
  }
  input:hover { background: rgb(255 244 217 / 0.08); }
  input::-webkit-inner-spin-button { display: none; }
</style>
