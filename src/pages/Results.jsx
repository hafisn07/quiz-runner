import { useLocation, useNavigate, Navigate } from 'react-router-dom'

export default function Results() {
  const location = useLocation()
  const navigate = useNavigate()

  const result = location.state

  if (!result) return <Navigate to="/" replace />

  const { score, total, answers } = result

  return (
    <div className="max-w-xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-2">
        Your score: {score} / {total}
      </h1>
      <ul className="flex flex-col gap-3 my-4">
        {answers.map((a, i) => (
          <li
            key={i}
            className={'border rounded-md p-3 ' + (a.isCorrect ? 'border-green-400' : 'border-red-400')}
          >
            <p className="font-medium">{a.question}</p>
            <p className="text-sm">Your answer: {a.selectedAnswer}</p>
            {!a.isCorrect && <p className="text-sm">Correct answer: {a.correctAnswer}</p>}
          </li>
        ))}
      </ul>
      <button onClick={() => navigate('/')} className="bg-indigo-600 text-white rounded-md py-2 px-4">
        Start again
      </button>
    </div>
  )
}
