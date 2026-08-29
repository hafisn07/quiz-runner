# QuizRunner

A small multiple choice quiz app. You log in, pick a category, a difficulty and how many
questions you want, answer them one at a time, and get a full review of what you answered
at the end. Built with React 19, Vite and Tailwind CSS, as a follow on class project after
an earlier one called recipe-pantry.

![QuizRunner screenshot](docs/screenshot.png)

## Screens

- Login, at `/login`
- Setup, at `/`
- Quiz, at `/quiz`
- Results, at `/results`

Every screen except Login is behind a protected route, so visiting any of them without
being signed in redirects back to Login.

## Concepts covered

This project was built to practice a specific set of React ideas, each one solving an
actual problem the app has rather than being included for its own sake.

- Routing and protected routes. Four routes share one layout. A small wrapper component
  checks whether a token exists and redirects to Login when it does not.
- Context. One context holds the signed in user and token, seeded from local storage so a
  page refresh does not sign you out. A second, separate context holds the last three quiz
  scores, since the setup screen reads that history and the results screen writes to it,
  with no shared parent worth threading props through.
- A custom hook. Both the category list and the question list come from a fetch call with
  the same shape of loading, error and success states, so a single `useFetch` hook is
  reused for both instead of writing the same logic twice.
- useReducer. The quiz keeps its state, the current question, the answers given so far and
  the score, in one reducer instead of several separate state variables that would need to
  be kept in sync by hand.
- useMemo. The answer choices for the current question are shuffled once per question,
  memoized so the order stays put while you are looking at it. Shuffling directly in the
  render body instead would reorder the answers on every click.
- useRef. The category field is focused automatically once the category list has loaded.
- Forms. The setup screen validates when a field is left, and again on submit, not on the
  first keystroke.
- Error boundary. A small boundary wraps only the quiz screen, so a bad question cannot
  take down the whole app.

## APIs used

- [DummyJSON](https://dummyjson.com/) for login. Try the account `emilys` with the password
  `emilyspass`.
- [Open Trivia Database](https://opentdb.com/) for categories and questions. It always
  answers with HTTP 200, so a rate limit or invalid request shows up in the response body
  instead of the status code. It also allows only one request every few seconds, and
  returns question text that is URL encoded and needs decoding before it can be shown.

## Getting started

```
npm install
npm run dev
```

Then open the app and sign in with `emilys` and `emilyspass`.

## Related project

This app follows on from an earlier class project built with the same stack:
[recipe-pantry](https://github.com/hafisn07/recipe-pantry).
