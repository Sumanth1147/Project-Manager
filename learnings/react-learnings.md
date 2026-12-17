# React cheat notes

## `useId`

- SSR HTML is built on the server, then hydrated on the client.
- A random/counter ID can differ between those two passes → hydration mismatch.
- `useId` returns the same string on both sides.
- You’re not doing SSR yet — that’s still why the hook exists (interview answer).

## Data flow

- **Data down, events up:** pass state as props; send changes back via callbacks (`onChange`, `onSubmit`, `onClose`).
- Wanting to “send an event down” usually means the state lives on the wrong side — lift it to the parent that owns the data.

## Controlled vs uncontrolled inputs

- **Controlled:** React state is the source of truth (`value` + `onChange`).
- **Uncontrolled:** the DOM holds the value; read it on submit via `FormData` or a ref.
- Uncontrolled = less code; React Hook Form leans on this.
- Once state owns the value you can:
  - validate as they type
  - clear the form after submit
  - prefill from an API
  - disable the button conditionally
  - derive anything else from it
- None of that exists if the value only lives in the DOM.

## `forwardRef`

- Before React 19, `ref` was not an ordinary prop on function components — React intercepted it, so you wrapped the component in `forwardRef`.
- React 19: pass `ref` like any other prop. Skip `forwardRef` on new components.
- Older tutorials/SO still show `forwardRef` — that’s the workaround, not the current API.

## Shared data across pages

- Component state resets on every mount/navigation, so changes are lost when you leave the page.
- Save shared changes in a module-level store (e.g. `taskStore`) next to `setState`, so every page reads the same data.

## `createPortal`

- Renders DOM elsewhere (usually `document.body`) while the component stays in the React tree you wrote.
- DOM tree and React tree diverge: context still flows down; React events still bubble to the React parent even though the node is a sibling of `#root`.
- So an ancestor `onClick` still fires for clicks inside the portal.
