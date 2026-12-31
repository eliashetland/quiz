import { blankQuiz } from './quiz.js'
import { load } from './storage.js'

export const newTeam = (n) => ({ id: crypto.randomUUID(), name: `Team ${n}`, score: 0 })

export const app = $state({
  quiz: blankQuiz(),
  /** Quiz has edits that are not in a file yet. */
  dirty: false,
  teams: [newTeam(1), newTeam(2)],
  /** Keys ("row-column") of tiles already played. */
  used: [],
})

export const key = (r, c) => `${r}-${c}`

export async function restore() {
  try {
    Object.assign(app, await load())
  } catch (error) {
    console.error('Could not restore the last session', error)
  }
}
