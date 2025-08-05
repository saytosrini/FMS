# Overview

This is a manufacturing job management system built with React, TypeScript, Express.js, and Drizzle ORM. The application provides a comprehensive dashboard for managing manufacturing jobs, tracking their progress through different machining levels, and monitoring machine statuses. It features real-time job tracking, machine management, and reporting capabilities designed for industrial manufacturing environments.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation via @hookform/resolvers

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints with JSON responses
- **Session Management**: Express sessions with PostgreSQL storage via connect-pg-simple
- **Development**: Hot reload with Vite middleware integration

## Data Storage
- **Primary Database**: PostgreSQL accessed through Neon serverless driver
- **ORM**: Drizzle ORM with TypeScript schemas and migrations
- **Schema Design**: Three main entities - Jobs, JobLevels, and Machines with proper foreign key relationships
- **Fallback Storage**: In-memory storage implementation for development/testing

## Key Data Models
- **Jobs**: Core entity tracking manufacturing jobs with status, priority, timing, and machine assignments
- **JobLevels**: Sub-tasks within jobs representing different machining stages (roughing, semi-finishing, finishing, inspection)
- **Machines**: Manufacturing equipment with availability status and current job assignments

## Authentication & Authorization
- Currently using session-based authentication with Express sessions
- No complex authorization layers implemented - appears to be designed for internal manufacturing environment

## External Dependencies
- **Database**: Neon PostgreSQL serverless database
- **UI Components**: Radix UI primitives for accessible component foundations
- **Styling**: Tailwind CSS with custom industrial color scheme
- **Icons**: Lucide React icon library
- **Date Handling**: date-fns for date manipulation and formatting
- **Development**: Replit integration with custom plugins for development environment

## Design Patterns
- **Component Architecture**: Modular React components with separation of concerns
- **API Layer**: Centralized API request handling with error management
- **Data Flow**: Unidirectional data flow with React Query managing server state
- **Type Safety**: Full TypeScript implementation with shared schemas between client and server
- **Error Handling**: Comprehensive error boundaries and user feedback via toast notifications

The system follows modern full-stack patterns with emphasis on type safety, real-time updates, and industrial user experience design.