export const SIZE = 5
const FORMAT = 'quiz-board'

const range = (fn) => Array.from({ length: SIZE }, (_, i) => fn(i))
const text = (value) => (typeof value === 'string' ? value : '')

/** Build a complete quiz from whatever is in `source`, filling gaps with blanks. */
function normalise(source) {
  return {
    title: text(source.title),
    categories: range((c) => text(source.categories?.[c])),
    rows: range((r) => {
      const row = source.rows?.[r]
      return {
        points: row?.points > 0 ? Number(row.points) : (r + 1) * 250,
        questions: range((c) => {
          const q = row?.questions?.[c]
          return { question: text(q?.question), answer: text(q?.answer), image: text(q?.image) }
        }),
      }
    }),
  }
}

export const blankQuiz = () => normalise({})

export const isWritten = (q) => Boolean(q.question.trim() || q.image)

export const serialise = (quiz) =>
  JSON.stringify({ format: FORMAT, version: 1, ...quiz }, null, 2)

export function parse(json) {
  let data
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('That file is not valid JSON.')
  }
  if (data?.format !== FORMAT || !Array.isArray(data.rows)) {
    throw new Error('That JSON file is not a quiz saved from this app.')
  }
  return normalise(data)
}
