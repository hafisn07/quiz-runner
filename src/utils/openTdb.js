export const CATEGORIES_URL = 'https://opentdb.com/api_category.php'

export function buildQuestionsUrl({ category, difficulty, amount }) {
  const params = new URLSearchParams({
    amount: String(amount),
    category: String(category),
    difficulty,
    type: 'multiple',
    encode: 'url3986',
  })
  return `https://opentdb.com/api.php?${params.toString()}`
}

// OpenTDB's text arrives HTML-URL-encoded, because of &encode=url3986.
export function decodeQuestion(raw) {
  return {
    question: decodeURIComponent(raw.question),
    correctAnswer: decodeURIComponent(raw.correct_answer),
    incorrectAnswers: raw.incorrect_answers.map(decodeURIComponent),
    category: decodeURIComponent(raw.category),
    difficulty: raw.difficulty,
  }
}

// OpenTDB always responds with HTTP 200, so success/failure lives in this
// body field instead of the HTTP status.
export function mapResponseCode(code) {
  switch (code) {
    case 1:
      return 'Not enough questions available for these settings. Please go back and choose different options.'
    case 2:
      return 'Invalid quiz settings. Please go back and try again.'
    case 5:
      return 'Too many requests. The trivia service allows one request every few seconds, please wait a moment and try again.'
    default:
      return 'Something went wrong loading questions. Please try again.'
  }
}
