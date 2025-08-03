# Overview

This is a professional furniture assembly scheduler application designed for montadores de móveis (furniture assemblers) in Brazil. The application provides a comprehensive weekly agenda management system with client management, service scheduling, and analytics features. Built as a full-stack TypeScript application using React for the frontend and Express.js for the backend, it follows modern web development practices with a focus on user experience and professional scheduling workflows.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI primitives with shadcn/ui components for accessible, consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod for validation and type-safe form handling
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **Session Management**: PostgreSQL-based session storage with connect-pg-simple
- **Development**: Hot reload with Vite middleware integration
- **Deployment**: ESBuild for server bundling and production optimization

## Data Storage Design
- **Clients Table**: Stores customer information (name, phone, email)
- **Services Table**: Comprehensive service records with scheduling details, pricing, and metadata
- **Service Metadata**: Includes difficulty levels, payment methods, status tracking, and address information
- **Relational Structure**: Services linked to clients with foreign key relationships
- **UUID Primary Keys**: Generated using PostgreSQL's gen_random_uuid() for unique identifiers

## Business Logic Features
- **Furniture Type System**: Predefined catalog with estimated assembly times for different furniture categories
- **Scheduling System**: Weekly calendar view with time slot management (8 AM - 6 PM)
- **Service Status Tracking**: Multi-state workflow (scheduled, completed, cancelled)
- **Pricing Management**: Decimal precision pricing with multiple payment method support
- **Address Management**: Complete Brazilian address structure with CEP support
- **Client Management**: New vs returning client tracking and contact information

## API Design
- **RESTful Endpoints**: Standard HTTP methods for CRUD operations
- **Resource-Based URLs**: /api/clients, /api/services with ID-based access
- **Query Parameters**: Date range filtering for service retrieval
- **Analytics Endpoints**: Weekly summary calculations and reporting
- **Error Handling**: Structured error responses with proper HTTP status codes
- **Request Validation**: Zod schema validation on all incoming data

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe database toolkit with migration support
- **Drizzle Kit**: Database migration and schema management tools

## UI and Component Libraries
- **Radix UI**: Headless component primitives for accessibility compliance
- **shadcn/ui**: Pre-built component system with consistent design patterns
- **Tailwind CSS**: Utility-first CSS framework with responsive design utilities
- **Lucide React**: Icon library for consistent iconography

## Development and Build Tools
- **Vite**: Modern build tool with HMR and plugin ecosystem
- **TypeScript**: Static typing for enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

## Form and Validation
- **React Hook Form**: Performant form library with minimal re-renders
- **Zod**: TypeScript-first schema validation library
- **@hookform/resolvers**: Integration layer between React Hook Form and Zod

## Date and Time Management
- **date-fns**: Modern JavaScript date utility library for formatting and manipulation
- **React Day Picker**: Calendar component for date selection interfaces

## State Management
- **TanStack Query**: Server state management with caching, background updates, and error handling
- **Query Client**: Centralized data fetching and synchronization layer