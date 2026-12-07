# JS + React interview definitions

Each entry has:

- **Say it:** the answer in one or two spoken sentences.
- **Example:** the smallest code that proves it (only where it helps).
- **In DevBoard:** where this project uses it. _Not in DevBoard yet_ means it is not in the code, so don't claim it as project experience.
- **Follow-up:** the question that usually comes next.

Answer pattern that works: definition, then one real use, then one trade-off or gotcha.

---

## JavaScript

### Scope, hoisting, temporal dead zone

**Say it:** "`var` is function-scoped and hoisted as `undefined`. `let` and `const` are block-scoped. They are hoisted too, but reading them before the declaration line throws. That gap is the temporal dead zone."

```js
console.log(a) // undefined
var a = 1

console.log(b) // ReferenceError
let b = 2
```

**In DevBoard:** `src` uses `const` everywhere, no `var` or `let`.
**Follow-up:** "Are function declarations hoisted?" Yes, with their body. Function expressions and arrow functions follow the rules of the variable they are assigned to.

### Closure

**Say it:** "A closure is a function that remembers the variables from the scope where it was created, even after that outer function has finished."

```js
function createCounter() {
  let count = 0
  return () => ++count
}

const next = createCounter()
next() // 1
next() // 2  (count is still alive, and private)
```

**In DevBoard:**

- `useDebounce`: the `setTimeout` callback remembers `query`, and the cleanup function remembers `timer`.
- `Modal`: `handleKeyDown` remembers `onClose`.
- Stale closure, the practical gotcha: in `RegisterPage` `handleChange` builds `nextValues` and validates that, because `values` inside the handler is the value from the render that created it, not the one after `setValues`.

**Follow-up:** "What prints?" `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))` prints `3 3 3`, because all three callbacks share one `i`. With `let` each iteration gets its own, so `0 1 2`.

### `this`, `call` / `apply` / `bind`, arrow functions

**Say it:** "`this` is decided by how a function is called, not where it is written. Arrow functions have no `this` of their own and use the one from the surrounding scope."

- `fn.call(obj, a, b)`: call now, arguments listed.
- `fn.apply(obj, [a, b])`: call now, arguments as an array.
- `fn.bind(obj)`: returns a new function with `this` fixed.

**In DevBoard:** _not in DevBoard yet_. Function components and hooks never use `this`.
**Follow-up:** "Why did class components need `this.handleClick = this.handleClick.bind(this)`?" Passing a method as a callback loses its `this`.

### Prototype

**Say it:** "Every object links to another object called its prototype. If a property is not on the object, JavaScript looks up that chain. `class` is cleaner syntax over the same mechanism."

**Example:** `[1, 2].map(...)` works because `map` lives on `Array.prototype`, not on each array.
**In DevBoard:** _not in DevBoard yet_ (no classes written).

### `==` vs `===`, truthy and falsy

**Say it:** "`===` compares value and type. `==` converts types first, which causes surprises, so I always use `===`. Falsy values are `false`, `0`, `''`, `null`, `undefined`, `NaN`. Everything else is truthy."

**In DevBoard:** `cn.ts` uses `filter(Boolean)` to drop falsy class names. `owner?.name ?? 'Unknown'` uses `??` instead of `||`, because `||` would also replace `''` and `0`.

### Higher-order functions and callbacks

**Say it:** "A higher-order function takes a function as an argument or returns one. A callback is the function you pass in."

**In DevBoard:** `map`, `filter`, `sort`, `find` everywhere. `KanbanBoard` receives `onMove` as a callback prop.
**Follow-up:** "`map` vs `forEach`?" `map` returns a new array, `forEach` returns nothing.

### Pure functions and immutability

**Say it:** "A pure function returns the same output for the same input and changes nothing outside itself. Immutability means creating a new value instead of editing the old one."

**In DevBoard:**

- Pure: `validateLogin`, `validateRegister`, `filterTasks`, `sortTasks`.
- Immutable update: `moveTask` uses `prev.map(...)` and `{ ...task, status: nextStatus }`.
- `sortTasks` copies with `[...tasks]` first, because `sort()` mutates in place.

**Follow-up:** "Why does React care?" React compares references. Mutate the same array and React sees no change, so no re-render.

### Shallow vs deep copy

**Say it:** "Spread copies one level. Nested objects are still shared with the original. A deep copy duplicates every level, for example with `structuredClone`."

```js
const copy = { ...user }
copy.address.city = 'Pune' // also changes user.address.city
```

**In DevBoard:** `{ ...task, status }` is enough because `Task` is flat (no nested objects).

### Currying

**Say it:** "Currying turns a function that takes several arguments into a chain of functions that take one at a time. The practical use is pre-configuring a function and reusing it."

```js
const handleField = (field) => (event) =>
  setValues((prev) => ({ ...prev, [field]: event.target.value }))

<input onChange={handleField('title')} />
<input onChange={handleField('description')} />
```

**In DevBoard:** _not in DevBoard yet_. The forms solve the same problem differently: one `handleChange` that reads `event.target.name`.
**Real apps:** Redux middleware (`store => next => action`), a logger like `log('error')('message')`.
**Follow-up:** "Currying vs partial application?" Currying is always one argument per call. Partial application fixes some arguments and returns a function for the rest.

### Event loop

**Say it:** "JavaScript runs one thing at a time on a call stack. Async work waits in queues, and the event loop moves a callback to the stack only when the stack is empty. Promise callbacks (microtasks) run before timers and events (macrotasks)."

```js
console.log(1)
setTimeout(() => console.log(2), 0)
Promise.resolve().then(() => console.log(3))
console.log(4)
// 1 4 3 2
```

**In DevBoard:** `fakeLogin` waits 600ms in a `setTimeout`. The page stays responsive and the button shows "Logging In..." because the wait is not on the call stack.

### Promise

**Say it:** "A promise is an object for a result that is not ready yet. It is pending, then either fulfilled with a value or rejected with an error, and it never changes after that."

```js
function fakeLogin(email, password) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(user), 600)
  })
}
```

**In DevBoard:** `fakeLogin` and `fakeRegister` in `features/auth/fakeAuth.ts` return promises. They stand in for a real `fetch`.
**Follow-up:** "`Promise.all` vs `allSettled`?" `all` runs in parallel and rejects as soon as one fails. `allSettled` waits for every result. `race` settles with the first one to finish.

### async / await

**Say it:** "`async`/`await` is syntax over promises. An `async` function always returns a promise. `await` pauses that function, not the whole thread, until the promise settles. Errors are handled with `try`/`catch`."

```js
setIsSubmitting(true)
try {
  const user = await fakeLogin(email, password)
  if (!user) return setFormError('Email or password is incorrect')
  saveSession(user.id)
} catch {
  setFormError('Could not login, please try again')
} finally {
  setIsSubmitting(false) // runs on success, failure and early return
}
```

**In DevBoard:** `handleSubmit` in `LoginPage` and `RegisterPage`.
**Follow-up:** "Two independent requests?" Two `await`s in a row run one after another. `await Promise.all([a(), b()])` runs them together.

### Debouncing

**Say it:** "Debouncing waits until the calls stop for a set time, then runs once with the latest value. It is for 'do it when the user is finished'."

```js
function debounce(fn, delay) {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}
```

**In DevBoard:** `useDebounce` (`hooks/custom-hooks/useDebounce.ts`). On `ProjectPage` the search box updates on every keystroke, but the task filter only runs 500ms after typing stops. The hook is a `setTimeout` in `useEffect` whose cleanup calls `clearTimeout`, so each new keystroke cancels the previous timer.
**Real apps:** search-as-you-type API calls, autosave, validating a username.

### Throttling

**Say it:** "Throttling runs a function at most once per interval, however often it is triggered. It is for 'keep doing it, but at a steady rate'."

```js
function throttle(fn, limit) {
  let waiting = false
  return (...args) => {
    if (waiting) return
    fn(...args)
    waiting = true
    setTimeout(() => (waiting = false), limit)
  }
}
```

**In DevBoard:** _not in DevBoard yet_. The natural places are the stretch features: drag position updates on the board and infinite scroll on the activity list.
**Real apps:** scroll, resize and mousemove handlers, stopping double submits.
**Follow-up:** "Debounce vs throttle?" Typing "react" in a search box: debounce fires once, after the last letter. Throttle fires every N ms while you type.

### Event bubbling, capturing, delegation

**Say it:** "An event travels down from the document to the target (capturing), then back up through every ancestor (bubbling). Handlers run on the way up by default. `event.target` is where it happened, `event.currentTarget` is the element whose handler is running."

- `stopPropagation()`: stops the event travelling further.
- `preventDefault()`: stops the browser's default action. Different job.
- Delegation: one listener on a parent handles all its children, using `event.target`.

```jsx
<div
  className="modal-backdrop"
  onClick={(event) => {
    if (event.target === event.currentTarget) onClose()
  }}
>
```

**In DevBoard:**

- `Modal`: a click inside the panel bubbles up to the backdrop. The `target === currentTarget` check closes the modal only when the backdrop itself was clicked.
- Every form `handleSubmit` calls `event.preventDefault()` to stop the page reload.
- React attaches its listeners at the root, so React itself is built on delegation.

### localStorage vs sessionStorage vs cookies

**Say it:** "`localStorage` stays until cleared and is shared across tabs. `sessionStorage` lasts for one tab. Both are readable by any script on the page and are never sent to the server. Cookies are sent with every request and can be `HttpOnly`, which hides them from JavaScript."

**In DevBoard:** `saveSession` stores the user id in `localStorage` as a stand-in. The real auth phase plans an HTTP-only cookie, because a token in `localStorage` can be stolen by any XSS.

---

## React

### Virtual DOM and reconciliation

**Say it:** "React keeps a lightweight JavaScript description of the UI. When state changes it builds a new one, compares it with the previous one, and updates only the DOM nodes that differ."

**In DevBoard:** moving one task re-runs the board components, but only the affected cards change in the real DOM.

### Props vs state

**Say it:** "Props are passed in by the parent and are read-only. State is owned by the component, and changing it triggers a re-render."

**In DevBoard:** `tasks` is state in `ProjectPage`. `KanbanBoard` gets `tasks`, `isLoading` and `onMove` as props.

### Lifting state up (data down, events up)

**Say it:** "When two components need the same data, move the state to their closest common parent. Data goes down as props, changes come back up as callbacks."

**In DevBoard:** tasks state moved from `KanbanBoard` up to `ProjectPage`, so the Create Task form and the board share one list.

### Controlled vs uncontrolled inputs

**Say it:** "In a controlled input React state is the source of truth, through `value` and `onChange`. In an uncontrolled input the DOM holds the value and you read it on submit."

**In DevBoard:** every form is controlled, which is what makes validation, error clearing and the disabled submit button possible.

### Keys

**Say it:** "A key tells React which list item is which between renders. It must be stable and unique among siblings, so an id, not the array index."

**In DevBoard:** `key={task.id}`, `key={comment.id}`. Tasks are filtered and sorted, so index keys would attach the wrong state to the wrong card.

### `useState`

**Say it:** "`useState` gives a value that survives re-renders and a setter that schedules a new render. Updates are batched, and the variable does not change inside the current render."

**In DevBoard:** `setTasks((prev) => [task, ...prev])`. The function form is used whenever the next value depends on the previous one.

### `useEffect`

**Say it:** "`useEffect` runs after render to sync with something outside React: timers, listeners, requests. The dependency array decides when it re-runs. The returned cleanup runs before the next run and on unmount."

**In DevBoard:**

- `Modal`: adds the Escape `keydown` listener, cleanup removes it.
- `ProjectPage`: the fake-load timer, cleanup clears it when `projectId` changes.

**Follow-up:** "When should you not use an effect?" For values you can calculate during render. `isLoading` on `ProjectPage` is derived (`loadedProjectId !== projectId`) instead of being set inside the effect.

### `useRef`

**Say it:** "A ref is a box whose `.current` survives re-renders, and changing it does not cause a render. Mostly used to reach a DOM node."

**In DevBoard:** `LoginPage` and `RegisterPage` focus the first invalid field on submit with `emailRef.current?.focus()`.

### `useMemo`, `useCallback`, `React.memo`

**Say it:** "`useMemo` caches a calculated value, `useCallback` caches a function's identity, and `React.memo` skips re-rendering a component when its props are unchanged. They are optimisations, so I measure first."

**In DevBoard:** `visibleTasks` on `ProjectPage` is a `useMemo` over filter + sort. `useCallback` and `memo` are _not in DevBoard yet_ (planned for the profiling phase).

### Custom hook

**Say it:** "A custom hook is a function starting with `use` that calls other hooks, so stateful logic can be reused. Each component that calls it gets its own copy of the state."

**In DevBoard:** `useDebounce`.

### Rules of hooks

**Say it:** "Call hooks only at the top level of a component or a custom hook, never in conditions, loops or after an early return. React matches hooks by call order, so the order must be identical on every render."

**In DevBoard (a real mistake, good story):** `useDebounce` was first called inside `filterTasks`, a plain function called from `useMemo` after an early `return`. The fix was to call the hook in `ProjectPage` and keep `filterTasks` pure.

### Derived state

**Say it:** "If a value can be calculated from existing props or state, calculate it during render instead of storing it. One source of truth, nothing to keep in sync."

**In DevBoard:** `isLoading`, `visibleTasks`, `noMatches` on `ProjectPage`.

### Portal

**Say it:** "A portal renders a component's DOM somewhere else, usually `document.body`, while it stays in the same place in the React tree. Context and event bubbling still follow the React tree."

**In DevBoard:** `Modal` uses `createPortal`, so no parent's `overflow` or `z-index` can clip it.

### Synthetic events

**Say it:** "React wraps native browser events in its own event object, so handlers behave the same in every browser."

**In DevBoard:** handlers are typed by what fires them: `ChangeEvent<HTMLInputElement>` for an input, `SubmitEventHandler<HTMLFormElement>` for a form.

### Planned, not built yet

Know the one-liners, but don't claim project experience until the phase is done.

- **Context / prop drilling:** Context shares a value with a whole subtree without passing props through every level. Planned as `AuthContext`.
- **Server state vs client state:** data owned by the server (tasks, projects) needs caching and refetching. UI state (theme, sidebar) does not. Planned as TanStack Query vs Redux Toolkit.
- **Code splitting:** `React.lazy` + `Suspense` load a route's code only when it is visited.
- **Error boundary:** a component that catches render errors below it and shows a fallback instead of a blank page.
