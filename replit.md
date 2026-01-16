# UL Flow - Project Management Application

## Overview

UL Flow is a full-stack project management application built with React, Express, and PostgreSQL. It provides teams with tools for managing projects, tasks, and collaboration through features like Kanban boards, Gantt charts, calendar views, and team dashboards. The application uses Replit Auth for authentication and follows a modern client-server architecture with shared type definitions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state caching and synchronization
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens defined in CSS variables
- **Build Tool**: Vite for development and production builds

**Key Frontend Patterns**:
- Custom hooks (`use-auth`, `use-projects`, `use-tasks`) encapsulate API calls and caching logic
- Form handling uses react-hook-form with Zod validation
- Protected routes redirect unauthenticated users to login
- Sidebar navigation with collapsible layout

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL
- **Authentication**: Replit OpenID Connect integration with Passport.js
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple

**API Structure**:
- RESTful API endpoints defined in `shared/routes.ts` with Zod schemas
- Routes are protected with `isAuthenticated` middleware
- Type-safe request/response contracts shared between client and server

### Data Storage
- **Database**: PostgreSQL (provisioned via Replit)
- **Schema Location**: `shared/schema.ts` defines all database tables
- **Migrations**: Drizzle Kit manages schema migrations in `/migrations`

**Core Tables**:
- `users` - User accounts linked to Replit Auth
- `sessions` - Session storage for authentication
- `projects` - Project records with status, dates, and manager
- `tasks` - Tasks with Kanban status, priority, Gantt dates, and dependencies
- `comments` - Task comments with author references

### Authentication
- Replit OpenID Connect handles user identity
- Session-based authentication with 7-day expiry
- User data automatically synced on login via `upsertUser`
- Auth routes at `/api/login`, `/api/logout`, `/api/auth/user`

### Build Configuration
- Development: `tsx` runs TypeScript directly with Vite dev server
- Production: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Shared code in `/shared` directory enables type safety across client and server

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection via `DATABASE_URL` environment variable

### Authentication
- **Replit Auth**: OpenID Connect provider at `https://replit.com/oidc`
- Requires `REPL_ID` and `SESSION_SECRET` environment variables

### Third-Party UI Libraries
- **@hello-pangea/dnd**: Drag-and-drop for Kanban boards
- **gantt-task-react**: Gantt chart visualization
- **react-big-calendar**: Calendar view with moment.js
- **recharts**: Dashboard analytics charts
- **framer-motion**: UI animations

### Development Tools
- **Drizzle Kit**: Database schema management and migrations
- **Vite plugins**: Replit-specific development overlays and error modals