# Capstone — Task Management Dashboard

## Data flow

1. A Server Component (`tasks/page.tsx`, `tasks/[id]/page.tsx`) reads tasks straight from `lib/tasks/repository.ts`.
2. Client Components receive those tasks as props.
3. A change calls a Server Action in `tasks/actions.ts`. The action validates the input, saves it and calls `revalidatePath`, so the response carries the updated page.

The browser never keeps its own copy of the task list, so there is nothing to synchronize.

## Where each kind of state lives

| State | Owner | Why |
|---|---|---|
| Tasks | Server | One source of truth |
| Filters, sorting, view | URL | Can be shared and bookmarked, survives a reload |
| A move not yet confirmed | `useOptimistic` | Rolls back by itself when the action fails |
| Form input | React Hook Form | Local to the form. The description is a controlled input, because its character counter needs every keystroke |
| Toasts | React Context | Needed from every page |
| User preferences: name and theme | React Context, saved in localStorage | Read on several pages, belongs to this browser |
| Cart and favorites (storefront) | React Context, saved in localStorage | Same reasons |

## Decisions and trade-offs

**Context instead of Zustand.** Most shared state here belongs to the server or the URL. What is left is small and changes rarely, so Context needs no dependency. Zustand becomes the better choice when many components read different parts of one frequently changing store, because it can subscribe a component to a single part.

**Preferences in Context, filters in the URL.** `PreferencesProvider` holds the user's name and theme. The name is set on `/settings` and read by the task form ("Assign to me"), the task table and the task page ("(you)"). The theme is changed in the header. No server request and no URL describes these values, and several distant components need them, which is what Context is for.

The filters could have moved into Context as well, but they would lose more than they gain: a filtered list could no longer be shared, bookmarked or reloaded, and the server could not read the filters to render the list. The cost of Context is that every consumer re-renders when any preference changes. With two values that rarely change, this doesn't matter. The name is only a preference, not a sign-in: it proves nothing about who the user is and must never decide what someone may do.

**Server Actions for changes, route handlers for two reads.** An action returns the new data and the updated page in one round trip. Route handlers serve what needs a plain URL: `GET /api/tasks` for the quick search, which cancels superseded requests, and `GET /api/attachments/[id]` for files. Next.js runs the Server Actions of one client one at a time, so they don't suit parallel requests.

**Native drag and drop plus a select.** The HTML drag and drop API needs no library, but it supports neither the keyboard nor touch. Each card therefore has a status select that does the same. A library such as dnd-kit would be worth adding for sorting inside a column.

**Validation runs twice.** The form and the action share `taskFormSchema`. The form check gives quick feedback. The action check is the one that protects the data, because an action can be called without the form. For files the action also compares the first bytes with the declared type.

**Confirm or undo.** Deleting a task can't be reversed, so it asks first. Moving a task and removing a cart item can, so they happen at once and offer Undo.

**Semantic color tokens.** Components use names such as `surface` and `muted`, and `globals.css` maps them for each theme. Only the badges and alerts need `dark:` classes.

## Custom hooks

| Hook | What it owns |
|---|---|
| `useTaskFilters` | Filters in the URL and the debounced search text |
| `useMoveTask` | Optimistic move, rollback and undo |
| `useDebouncedSearch` | Debounce, cancellation and optional cache for a search endpoint |
| `usePersistentState` | Validated state in localStorage, safe during hydration |

## Error and loading behavior

- `loading.tsx` shows a skeleton while `/tasks` or a task loads. The overview uses `<Suspense>` instead, so its heading and search appear at once.
- `error.tsx` keeps the header usable and offers a retry. `global-error.tsx` covers a failure of the root layout.
- An unknown task shows `tasks/[id]/not-found.tsx`. Because `loading.tsx` streams the response, its HTTP status is 200 rather than 404, as the [Next.js documentation](https://nextjs.org/docs/app/api-reference/file-conventions/not-found) describes.

## Tests

The tests replace only the boundary: `fetch`, or the Server Action a component calls. The action tests run in Node against the real repository.

| File | What it covers |
|---|---|
| `tasks/actions.test.ts` | Create, edit, move, delete, server validation, attachments |
| `TaskForm.test.tsx` | Validation on blur, character counter, pending, server and network errors, file preview |
| `TaskBoard.test.tsx` | Optimistic move, rollback, undo, drop |
| `task-views.test.tsx` | Table, filters, delete confirmation, quick search with superseded requests, error page |
| `lib/tasks/tasks.test.ts` | Filtering, sorting, URL parameters, due dates |
| `layout.test.tsx` | Navigation, theme, shared preferences, toast timing |
| `api/routes.test.ts` | Route handlers |
| `ProductCatalog`, `CartContents`, `AddToCartForm`, `ShippingAddressForm`, `useProductSearch` | Storefront, including superseded and failed requests |

Wait for what the user sees, not for the call behind it. One test waited until `fetch` was called and then expected the loading state at once. React renders that state a moment later, so the test failed on slower machines.

## A bug worth remembering

`useProductSearch` used to copy `initialProducts` into state inside an effect. When a caller passes a new array on each render, that effect sets state, the state causes a render, and the render creates a new array: an endless loop. The hook tests did exactly that and never finished. The value is now derived during render, as [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect) recommends.

## Known limits

- Data is kept in memory and resets with the server.
- There is no sign-in. Before real use, every Server Action must check who is calling it.
- "Today" is the UTC date, so a task can turn overdue a few hours early or late for some users.
