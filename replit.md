# Password Generator Application

## Overview

A utility-focused password generator web application built with React and Express. The application allows users to generate secure passwords with customizable options including character types, length, language preferences (English/Russian), and password history tracking. Features a dark-themed Material Design interface with real-time password strength visualization.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript using Vite as the build tool

**UI Component Library**: Shadcn/ui built on Radix UI primitives
- Custom component system following "New York" style variant
- Comprehensive set of pre-built components (buttons, cards, inputs, sliders, checkboxes, etc.)
- Dark theme with Material Design principles
- Tailwind CSS for styling with custom design tokens

**State Management**: 
- React hooks for local component state
- TanStack Query (React Query) for server state management
- Local storage for persisting user preferences and password history

**Routing**: Wouter for lightweight client-side routing

**Design System**:
- Color palette based on dark grays (#1a1a1a to #3a3a3a) with white accents
- Typography: Inter/SF Pro Display for UI, Fira Code/JetBrains Mono for monospace (password display)
- Spacing: Tailwind's standardized scale
- Password strength visualization using red→yellow→green gradient

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**Server Setup**:
- Dual-mode configuration: Development (with Vite middleware) and Production (serving static files)
- Development server integrates Vite's HMR for instant feedback
- Production server serves pre-built static assets

**Storage Layer**:
- Abstracted storage interface (IStorage) for data persistence
- Current implementation: In-memory storage (MemStorage class)
- Designed to be swappable with database-backed implementations
- User schema defined with Drizzle ORM for future PostgreSQL integration

**API Structure**:
- RESTful endpoint structure (routes prefixed with `/api`)
- Request logging middleware for debugging
- JSON body parsing with raw body preservation for webhook support
- CORS and credential handling configured

### Database Schema

**ORM**: Drizzle ORM configured for PostgreSQL

**Current Schema**:
- Users table with UUID primary keys, unique usernames, and password fields
- Schema validation using Zod (drizzle-zod integration)
- Migration system configured (migrations output to `./migrations`)

**Design Decision**: Database is configured but not currently required for the password generator functionality. The application can run entirely client-side or with minimal backend. Database infrastructure exists for potential future features (user accounts, saved password templates, etc.).

### External Dependencies

**UI Framework & Components**:
- React 18.x - Core frontend framework
- Radix UI - Headless component primitives for accessibility
- Shadcn/ui - Pre-built component library
- Tailwind CSS - Utility-first CSS framework
- Class Variance Authority & clsx - Component variant management

**Data & State Management**:
- TanStack Query - Server state management and caching
- React Hook Form - Form state and validation
- Zod - Schema validation
- Drizzle ORM - Database ORM and query builder

**Backend Services**:
- Express.js - Web server framework
- Neon Database Serverless - PostgreSQL driver for serverless environments
- connect-pg-simple - PostgreSQL session store (for future authentication)

**Development Tools**:
- Vite - Build tool and dev server
- TypeScript - Type safety
- ESBuild - JavaScript bundler for production
- Replit plugins - Development environment integration (cartographer, dev banner, runtime error overlay)

**Build & Deployment**:
- Development: Vite dev server with HMR
- Production: Pre-bundled client assets served by Express
- Environment variable management for database connection

**Icon Library**: Lucide React - Icon system

**Additional Libraries**:
- date-fns - Date manipulation utilities
- embla-carousel-react - Carousel component functionality
- cmdk - Command palette component
- vaul - Drawer component primitives
- react-day-picker - Calendar/date picker functionality
- recharts - Charting library (available but not currently used)