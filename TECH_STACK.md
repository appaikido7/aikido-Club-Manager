# AikidoManager Pro - Technology Stack & Documentation

## Overview
AikidoManager Pro is a modern, high-performance web application designed for managing Aikido dojos. It leverages a "Golden Stack" of technologies to ensure scalability, maintainability, and a premium user experience.

## 🏗 Core Architecture

### Frontend
- **Framework**: [React](https://react.dev/) (v18+) with [TypeScript](https://www.typescriptlang.org/)
- **Build Tool**: [Vite](https://vitejs.dev/) for lightning-fast development and building.
- **Styling**: 
  - [Tailwind CSS](https://tailwindcss.com/) for utility-first styling.
  - [Shadcn/UI](https://ui.shadcn.com/) for accessible, reusable component primitives.
  - [Lucide React](https://lucide.dev/) for consistent iconography.
- **Routing**: Client-side routing (Single Page Application).

### Backend & Database
- **Platform**: [Supabase](https://supabase.com/) (BaaS).
- **Database**: PostgreSQL.
- **Authentication**: Supabase Auth (Email/Password).
- **Realtime**: Supabase Realtime for instant UI updates.

### State Management
- **Server State**: [@tanstack/react-query](https://tanstack.com/query/latest) (v5). Handles data fetching, caching, synchronization, and optimistic updates.
- **Client State**: React Context API (`StoreProvider`) for global UI state (theme, language, user session).

### Forms & Validation
- **Forms**: [React Hook Form](https://react-hook-form.com/) for performant form management.
- **Validation**: [Zod](https://zod.dev/) for schema-based validation.

### Internationalization (i18n)
- **Solution**: Custom lightweight i18n implementation (`lib/i18n.ts`).
- **Supported Languages**: English (`en`), French (`fr`), Arabic (`ar`) with RTL support.

## 🛡 Quality Assurance

### Testing
- **Unit/Integration**: [Vitest](https://vitest.dev/) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/).
- **Environment**: `jsdom`.
- **Command**: `npm test`

### Error Monitoring
- **Platform**: [Sentry](https://sentry.io/).
- **Integration**: `@sentry/react` with Error Boundary wrapping the application.

### Linting & Formatting
- **Linter**: [ESLint](https://eslint.org/) with TypeScript and React hooks plugins.
- **Formatter**: [Prettier](https://prettier.io/).

## 📂 Directory Structure

```
src/
├── components/        # React components
│   ├── ui/           # Shadcn/UI primitives (Button, Input, etc.)
│   └── ...           # Feature components (Members, Dashboard, etc.)
├── hooks/            # Custom React hooks
│   ├── useMembers.ts # Data fetching logic for members
│   ├── useStore.tsx  # Global state context
│   └── ...
├── lib/              # Utilities and configurations
│   ├── supabase.ts   # Supabase client
│   ├── queryClient.ts# React Query client config
│   ├── i18n.ts       # Translations
│   └── utils.ts      # Helper functions (cn, etc.)
├── test/             # Test setup and utilities
├── types.ts          # TypeScript type definitions
├── App.tsx           # Main application component
└── index.tsx         # Entry point
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm

### Installation
1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file with your Supabase and Sentry credentials:
    ```env
    VITE_SUPABASE_URL=your_supabase_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    VITE_SENTRY_DSN=your_sentry_dsn
    ```

### Development Scripts
- **Start Dev Server**: `npm run dev`
- **Build for Production**: `npm run build`
- **Run Tests**: `npm test`
- **Lint Code**: `npm run lint`
- **Format Code**: `npm run format`

## 🔄 Data Flow Pattern
1.  **Fetch**: Components use custom hooks (e.g., `useMembers`).
2.  **Query**: Hooks use `useQuery` to fetch data from Supabase.
3.  **Cache**: Data is cached by React Query.
4.  **Mutate**: Actions (add/update) use `useMutation` to update Supabase.
5.  **Invalidate**: On success, or via Realtime subscription, the query cache is invalidated to trigger a refetch.
