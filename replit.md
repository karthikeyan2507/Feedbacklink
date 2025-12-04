# FeedbackLink - Waitlist Landing Page

## Overview

FeedbackLink is a SaaS waitlist landing page designed to collect email signups for a creative feedback centralization tool. The application presents a clean, modern landing page with soft UI/neumorphism design principles and captures user emails via a simple form that stores submissions to Google Sheets.

The project is a single-page application built as a monorepo with a React frontend and Express backend, focusing on one primary conversion goal: collecting waitlist signups.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18+ with TypeScript for type safety and modern component patterns
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing (though currently only serving a single page)

**UI Component System:**
- Shadcn/ui component library with Radix UI primitives for accessible, unstyled components
- Tailwind CSS for utility-first styling with custom design tokens
- Design approach emphasizes soft UI/neumorphism with the primary brand color `#c2f2fe`
- Custom CSS variables for theming (light mode focused)

**State Management:**
- React Hook Form with Zod validation for form handling
- TanStack Query (React Query) for server state management and API interactions
- Local component state using React hooks

**Form Validation:**
- Zod schemas defined in shared directory for type-safe validation on both client and server
- Email validation for waitlist signup with user-friendly error messages

### Backend Architecture

**Server Framework:**
- Express.js handling HTTP requests and serving static assets
- TypeScript throughout the backend for consistency
- Single API endpoint: `POST /api/waitlist` for email collection

**Request Handling:**
- RESTful API design pattern
- JSON request/response format
- Basic error handling with appropriate HTTP status codes (400 for validation, 500 for server errors)

**Development vs Production:**
- Development mode uses Vite middleware for hot reloading
- Production mode serves pre-built static assets from dist/public
- Environment-based configuration via `NODE_ENV`

### Data Storage Solutions

**Primary Storage:**
- Google Sheets integration for storing waitlist emails
- No traditional database (PostgreSQL mentioned in drizzle.config.ts but not actively used)
- Direct integration using Google Sheets API via Replit Connectors

**Rationale for Google Sheets:**
- Simplicity for waitlist collection use case
- Easy export and sharing capabilities for marketing team
- No infrastructure overhead for a pre-launch landing page
- Direct access for non-technical stakeholders

**Storage Implementation:**
- OAuth2 authentication via Replit's connector system
- Access token management with automatic refresh logic
- Uncached client pattern to ensure fresh tokens on each request

### Authentication & Authorization

**Google Sheets Access:**
- OAuth2 flow managed through Replit Connectors infrastructure
- Access tokens retrieved from Replit's connection API
- Supports both repl (development) and deployment environments via different token types
- No user authentication required (public waitlist form)

### Design System

**Color Palette:**
- Primary: `#c2f2fe` (hsl(187 95% 50%)) for buttons, accents, and highlights
- Neutral grays for text and borders
- White background with generous spacing
- Light theme only (no dark mode implementation)

**Typography & Layout:**
- Clean hierarchy with large H1 headlines
- Mobile-first responsive design
- Centered hero section with waitlist card
- Soft shadows and rounded corners throughout

**Component Patterns:**
- Reusable WaitlistForm component with variant support (default/compact)
- Success state handling with visual feedback
- Loading states during form submission
- Accessible form labels and error messages

### Build & Deployment

**Build Process:**
- Custom build script using esbuild for server bundling
- Vite for client bundling with optimized production output
- Server dependencies bundled (allowlist approach) to reduce cold start times
- Separate dist folders for client (dist/public) and server (dist/index.cjs)

**Development Workflow:**
- Hot module replacement in development via Vite
- TypeScript checking via `npm run check`
- Direct tsx execution for development server

## External Dependencies

### Third-Party Services

**Google Sheets API:**
- Purpose: Store and manage waitlist email submissions
- Integration: Via googleapis npm package and Replit Connectors
- Authentication: OAuth2 with automatic token refresh

**Replit Connectors:**
- Purpose: Simplified external service connections and credential management
- Usage: Google Sheets authentication and access token retrieval
- Environment: Special handling for both development (REPL_IDENTITY) and deployment (WEB_REPL_RENEWAL) contexts

### Key NPM Packages

**Frontend:**
- @tanstack/react-query: Server state management and API caching
- react-hook-form: Form state and validation
- @hookform/resolvers: Zod integration for react-hook-form
- zod: Schema validation (shared between client/server)
- @radix-ui/*: Accessible UI primitives for components
- lucide-react: Icon library
- tailwindcss: Utility-first CSS framework
- class-variance-authority & clsx: Conditional class composition

**Backend:**
- express: Web server framework
- googleapis: Google API client library
- drizzle-orm & drizzle-kit: ORM configured but not actively used (PostgreSQL ready for future expansion)
- zod: Shared validation schemas

**Build Tools:**
- vite: Frontend build tool and dev server
- esbuild: Fast server bundling
- tsx: TypeScript execution for development
- typescript: Type checking across the stack

### Future Database Consideration

The project includes Drizzle ORM configuration pointing to PostgreSQL, suggesting potential future expansion beyond Google Sheets for data persistence. The schema file exists but is currently unused, indicating architectural preparation for scaling beyond a simple waitlist.