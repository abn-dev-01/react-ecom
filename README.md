# Taskboard

A task management dashboard built with Next.js 16 (App Router), React 19, TypeScript and Tailwind CSS 4. The repository also contains the storefront built during the first modules of the program. It has its own address, `/shop`, and the dashboard doesn't link to it.

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build`, `npm start` | Production build and server |
| `npm test` | All tests, once |
| `npm run test:watch` | Tests in watch mode |
| `npm run lint` | ESLint |

## Features

| Route | What it does |
|---|---|
| `/` | Task counts, tasks that are overdue or due this week, quick search |
| `/tasks` | Table or board view, with search, filters and sorting kept in the URL |
| `/tasks/new` | Create a task, with an optional attachment and preview |
| `/tasks/[id]` | Task details, delete with confirmation |
| `/tasks/[id]/edit` | Edit a task, replace or remove its attachment |
| `/settings` | Your name, used to mark and assign your own tasks |
| `/shop`, `/shop/cart` | Storefront: catalog, favorites, cart, shipping form |

Tasks and attachments are kept in the memory of the server process. They reset when the server restarts, so this mock backend doesn't suit a deployment with several instances.

## Structure

```
src/app/(dashboard)   Dashboard routes, Server Actions, loading and error files
src/app/shop          Storefront routes
src/app/api           Route handlers
src/components/ui     Reusable primitives: Button, FormField, Table, Badge, dialog
src/components/tasks  Dashboard components
src/lib/tasks         Task schema, filters, dates and repository
src/test              Test fixtures and the render helper
```

## Documentation

- [Task dashboard: design decisions and trade-offs](doc/06-task-dashboard.md)
- [Study plan](STUDY_PLAN.md)
- `doc/01` to `doc/05b`: notes written during each storefront module. They describe the code as it was then, when the storefront was at `/`.
