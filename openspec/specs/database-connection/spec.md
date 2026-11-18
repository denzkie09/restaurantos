# database-connection Specification

## Purpose
Connects the RestaurantOS Next.js app to its Supabase project with separate browser and server clients, and provides a page to confirm the connection works.

## Requirements

### Requirement: Browser Supabase client
The app SHALL provide a Supabase client that client components can use in the browser.

#### Scenario: Client reads configuration from environment variables
- **WHEN** a client component imports the browser client
- **THEN** the client connects using the project URL and public key from environment variables

### Requirement: Server Supabase client
The app SHALL provide a Supabase client that server components and route handlers can use.

#### Scenario: Server client created per request
- **WHEN** server code needs database access
- **THEN** it creates a server client that reads the user's session from cookies

### Requirement: Secrets stay out of source control
The project SHALL store Supabase keys in `.env.local`, and Git SHALL ignore that file.

#### Scenario: Environment file is not committed
- **WHEN** `.env.local` exists in the project folder
- **THEN** `git status` does not list it as a file to

### Requirement: Connection check page
The app SHALL include a page that reports whether the database connection works.

#### Scenario: Connection succeeds
- **WHEN** the page is opened and the keys are correct
- **THEN** the page shows a success message

#### Scenario: Connection fails
- **WHEN** the page is opened and the keys are missing or wrong
- **THEN** the page shows a clear error message
