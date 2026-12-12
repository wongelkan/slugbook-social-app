# slugbook-social-app

A full-stack, group-based social feed. Users log in, post publicly or privately, post inside groups they belong to, like and save posts, and edit or delete their own posts.

**Stack:** React, Material UI, Node.js, Express, PostgreSQL, JWT, OpenAPI, Vitest, React Testing Library, MSW, Puppeteer

## Backend (`backend/`)

- REST API in Express under `/api/v0`, defined by an OpenAPI 3 spec (`api/openapi.yaml`). Every request and response is validated against the spec with `express-openapi-validator`.
- JWT authentication: login checks the password against a bcrypt hash and returns an HS256 token that expires after 30 minutes. A `checkAuth` middleware verifies the Bearer token on every protected route and loads the user.
- PostgreSQL data layer with `pg`: users, groups, memberships, posts and saved posts, using UUID keys and JSONB data columns.
- Visibility rules are enforced in SQL. A user sees public posts, their own posts, and posts in groups they're a member of, and actions like liking or saving check visibility first (returning 403/404).

| endpoint | purpose |
|---|---|
| `POST /login` | authenticate, get a JWT |
| `GET/POST /post`, `PUT/DELETE /post/:id` | feed, create, edit, delete |
| `POST/DELETE /post/:id/like` | like / unlike |
| `GET /saved`, `POST/DELETE /saved/:postId` | saved posts |
| `GET /group`, `GET/POST /group/:id/post` | groups and group feeds |

## Frontend (`frontend/`)

React single-page app with Material UI and React Router: login page, home feed, group sidebar/drawer, group feeds, a saved-posts page, and post cards with like/save/edit/delete. State and API calls are split into small model modules (`*Model.jsx`) and custom hooks (`usePostCrudHandlers`, `usePostLikeHandlers`, `useSavedPostsToggle`, ...).

## Testing

- **Backend:** 87 API tests with Vitest + Supertest against a real PostgreSQL test database.
- **Frontend:** 115 component and model tests with React Testing Library, using MSW to mock the API.
- **End-to-end:** 22 Puppeteer tests that drive the built frontend against the running backend (login, posting, groups, likes, saved posts).

## Running locally

Requires Node 20+ and Docker (for PostgreSQL).

```sh
# 1. database + api
cd backend
cp .env.example .env        # fill in a password and SECRET
npm install
docker compose up -d        # postgres with schema + seed data
npm start                   # api on http://localhost:3010/api/v0
                            # docs on http://localhost:3010/api/v0/docs

# 2. web app (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:3000
```

Log in with a seeded account, e.g. `molly@books.com` / `mollymember`.

## Running the tests

```sh
cd backend  && npm test     # api tests (needs the postgres container running)
cd frontend && npm test     # component tests, no backend needed
cd e2e && cp ../backend/.env .env && npm install && npm test   # builds the frontend, then drives it in headless chrome
```
