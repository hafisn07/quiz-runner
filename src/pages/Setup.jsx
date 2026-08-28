import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useFetch from '../hooks/useFetch'
import { CATEGORIES_URL } from '../utils/openTdb'

const DIFFICULTIES = ['easy', 'medium', 'hard']

export default function Setup() {
  const { data, status, error, refetch } = useFetch(CATEGORIES_URL)
  const navigate = useNavigate()

  const [category, setCategory] = useState('')
  const [difficulty, setDifficulty] = useState('easy')
  const [amount, setAmount] = useState('10')
  const [touched, setTouched] = useState({ category: false, difficulty: false, amount: false })
  const [errors, setErrors] = useState({})

  const categoryRef = useRef(null)

  useEffect(() => {
    if (status === 'success') categoryRef.current?.focus()
  }, [status])

  function validate(values) {
    const next = {}
    if (!values.category) next.category = 'Please choose a category.'
    if (!values.difficulty) next.difficulty = 'Please choose a difficulty.'
    const n = Number(values.amount)
    if (!values.amount || Number.isNaN(n) || !Number.isInteger(n)) {
      next.amount = 'Enter a whole number of questions.'
    } else if (n < 5 || n > 20) {
      next.amount = 'Choose between 5 and 20 questions.'
    }
    return next
  }

  function handleBlur(field) {
    setTouched((t) => ({ ...t, [field]: true }))
    setErrors(validate({ category, difficulty, amount }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    setTouched({ category: true, difficulty: true, amount: true })
    const next = validate({ category, difficulty, amount })
    setErrors(next)
    if (Object.keys(next).length > 0) return
    navigate('/quiz', { state: { category, difficulty, amount: Number(amount) } })
  }

  if (status === 'loading') return <p className="p-6">Loading categories…</p>

  if (status === 'error') {
    return (
      <div className="p-6">
        <p className="text-red-600">Could not load categories: {error}</p>
        <button onClick={refetch} className="mt-2 px-3 py-2 bg-indigo-600 text-white rounded-md">
          Retry
        </button>
      </div>
    )
  }

  const categories = data?.trivia_categories ?? []
  if (status === 'success' && categories.length === 0) {
    return <p className="p-6">No categories available right now.</p>
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Set up your quiz</h1>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div>
          <label htmlFor="category" className="block text-sm font-medium">
            Category
          </label>
          <select
            id="category"
            ref={categoryRef}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            onBlur={() => handleBlur('category')}
            className="mt-1 w-full border rounded-md p-2"
          >
            <option value="">Select a category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {touched.category && errors.category && (
            <p className="text-red-600 text-sm mt-1">{errors.category}</p>
          )}
        </div>

        <div>
          <label htmlFor="difficulty" className="block text-sm font-medium">
            Difficulty
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            onBlur={() => handleBlur('difficulty')}
            className="mt-1 w-full border rounded-md p-2"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {touched.difficulty && errors.difficulty && (
            <p className="text-red-600 text-sm mt-1">{errors.difficulty}</p>
          )}
        </div>

        <div>
          <label htmlFor="amount" className="block text-sm font-medium">
            Number of questions (5 to 20)
          </label>
          <input
            id="amount"
            type="number"
            min="5"
            max="20"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            onBlur={() => handleBlur('amount')}
            className="mt-1 w-full border rounded-md p-2"
          />
          {touched.amount && errors.amount && (
            <p className="text-red-600 text-sm mt-1">{errors.amount}</p>
          )}
        </div>

        <button type="submit" className="bg-indigo-600 text-white rounded-md py-2 font-medium">
          Start quiz
        </button>
      </form>
    </div>
  )
}
