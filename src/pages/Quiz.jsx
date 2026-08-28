import { useEffect, useMemo, useReducer } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import useFetch from '../hooks/useFetch'
import shuffleArray from '../utils/shuffle'
import { buildQuestionsUrl, decodeQuestion, mapResponseCode } from '../utils/openTdb'
import quizReducer, { initialQuizState } from '../reducers/quizReducer'

export default function Quiz() {
  const location = useLocation()
  const navigate = useNavigate()
  const config = location.state // { category, difficulty, amount } | undefined

  const questionsUrl = config ? buildQuestionsUrl(config) : null
  const { data, status: fetchStatus, error: fetchError, refetch } = useFetch(questionsUrl)

  const [state, dispatch] = useReducer(quizReducer, initialQuizState)

  // OpenTDB always answers with HTTP 200, so "did this actually work" lives
  // in response_code, not in useFetch's own status.
  const openTdbError = data && data.response_code !== 0 ? mapResponseCode(data.response_code) : null

  useEffect(() => {
    if (data && data.response_code === 0) {
      dispatch({ type: 'QUESTIONS_LOADED', payload: data.results.map(decodeQuestion) })
    }
  }, [data])

  useEffect(() => {
    if (state.status !== 'finished') return
    navigate('/results', {
      replace: true,
      state: {
        score: state.score,
        total: state.questions.length,
        answers: state.answers,
        category: state.questions[0]?.category ?? '',
        difficulty: state.questions[0]?.difficulty ?? config?.difficulty ?? '',
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status])

  const currentQuestion = state.questions[state.currentIndex]

  // Shuffle only when the question itself changes, never on every render.
  // Otherwise the options would reorder on each click.
  const shuffledAnswers = useMemo(() => {
    if (!currentQuestion) return []
    return shuffleArray([...currentQuestion.incorrectAnswers, currentQuestion.correctAnswer])
  }, [currentQuestion])

  if (!config) return <Navigate to="/" replace />

  if (fetchStatus === 'loading' || fetchStatus === 'idle') {
    return (
      <div className="p-6 text-center">
        <p>Loading questions… (the trivia service allows one request every few seconds, so this can take a moment)</p>
      </div>
    )
  }

  if (fetchStatus === 'error' || openTdbError) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-600 mb-2">{fetchError || openTdbError}</p>
        <button onClick={refetch} className="px-3 py-2 bg-indigo-600 text-white rounded-md">
          Retry
        </button>
      </div>
    )
  }

  // Brief gap between the fetch succeeding and the QUESTIONS_LOADED effect
  // above actually running. Show the same loading UI until it catches up.
  if (state.status !== 'playing') {
    return (
      <div className="p-6 text-center">
        <p>Loading questions…</p>
      </div>
    )
  }

  if (state.questions.length === 0) {
    return <p className="p-6">No questions were returned for these settings.</p>
  }

  const isAnswered = state.selectedAnswer !== null
  const isLastQuestion = state.currentIndex + 1 === state.questions.length

  return (
    <div className="max-w-xl mx-auto p-6">
      <p className="text-sm text-gray-500 mb-2">
        Question {state.currentIndex + 1} of {state.questions.length}
      </p>
      <h2 className="text-lg font-semibold mb-4">{currentQuestion.question}</h2>
      <div className="flex flex-col gap-2">
        {shuffledAnswers.map((answer) => {
          const isCorrectAnswer = answer === currentQuestion.correctAnswer
          const isSelectedAnswer = answer === state.selectedAnswer

          // Default styling, then override once the player has answered.
          let buttonClass = 'text-left border rounded-md p-2 border-gray-300'
          if (isAnswered && isCorrectAnswer) {
            buttonClass = 'text-left border rounded-md p-2 bg-green-100 border-green-500'
          } else if (isAnswered && isSelectedAnswer) {
            buttonClass = 'text-left border rounded-md p-2 bg-red-100 border-red-500'
          }

          return (
            <button
              key={answer}
              disabled={isAnswered}
              onClick={() => dispatch({ type: 'ANSWER_SELECTED', payload: answer })}
              className={buttonClass}
            >
              {answer}
            </button>
          )
        })}
      </div>
      {isAnswered && (
        <button
          onClick={() => dispatch({ type: 'NEXT_QUESTION' })}
          className="mt-4 bg-indigo-600 text-white rounded-md py-2 px-4"
        >
          {isLastQuestion ? 'See results' : 'Next question'}
        </button>
      )}
    </div>
  )
}
