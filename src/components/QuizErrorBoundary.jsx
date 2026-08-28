import { Component } from 'react'
import { Link } from 'react-router-dom'

// Function components can't be error boundaries, so this stays a class.
export default class QuizErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Quiz crashed:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-md mx-auto p-6 text-center">
          <p className="text-red-600 font-semibold mb-4">Something went wrong loading the quiz.</p>
          <Link to="/" className="text-indigo-600 underline">
            Back to setup
          </Link>
        </div>
      )
    }
    return this.props.children
  }
}
