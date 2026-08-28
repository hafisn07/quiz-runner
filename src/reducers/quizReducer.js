export const initialQuizState = {
  status: 'idle', // idle (waiting for questions) | playing | finished
  questions: [],
  currentIndex: 0,
  selectedAnswer: null,
  answers: [], // one entry per answered question: { question, correctAnswer, selectedAnswer, isCorrect }
  score: 0,
}

export default function quizReducer(state, action) {
  switch (action.type) {
    // Questions have arrived from the API: start a fresh run with them.
    case 'QUESTIONS_LOADED':
      return { ...initialQuizState, status: 'playing', questions: action.payload }

    // Player picked an answer for the current question: record it and score it.
    case 'ANSWER_SELECTED': {
      if (state.selectedAnswer !== null) return state // already answered, ignore extra clicks

      const currentQuestion = state.questions[state.currentIndex]
      const isCorrect = action.payload === currentQuestion.correctAnswer

      return {
        ...state,
        selectedAnswer: action.payload,
        score: isCorrect ? state.score + 1 : state.score,
        answers: [
          ...state.answers,
          {
            question: currentQuestion.question,
            correctAnswer: currentQuestion.correctAnswer,
            selectedAnswer: action.payload,
            isCorrect,
          },
        ],
      }
    }

    // Move on: either advance to the next question or finish the quiz if that was the last one.
    case 'NEXT_QUESTION': {
      const isLastQuestion = state.currentIndex + 1 >= state.questions.length
      if (isLastQuestion) return { ...state, status: 'finished' }
      return { ...state, currentIndex: state.currentIndex + 1, selectedAnswer: null }
    }

    default:
      return state
  }
}
