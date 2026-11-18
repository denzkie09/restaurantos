## authentication Specification

## Purpose
Lets restaurant owners and staff sign up, log in, and log out with email and password, keeps their session fresh on every request, and protects private pages on the server.

## Requirements

### Requirement: Sign up with email and password
The app SHALL let a new user create an account with an email and a password.

#### Scenario: Valid sign-up
- **WHEN** a visitor submits the sign-up form with a valid email and password
- **THEN** an account is created in Supabase and the user sees a clear message about what to do next

#### Scenario: Sign-up fails
- **WHEN** the sign-up is rejected, for example because the email is already registered or the password is too weak
- **THEN** the form shows the error and creates no account

### Requirement: Log in
The app SHALL let an existing user sign in with their email and password.

#### Scenario: Correct credentials
- **WHEN** a user submits the login form with the right email and password
- **THEN** they are signed in and taken to the dashboard

#### Scenario: Wrong credentials
- **WHEN** a user submits a wrong password or an unknown email
- **THEN** the form shows an error and the user stays signed out

### Requirement: Log out
The app SHALL let a signed-in user end their session.

#### Scenario: User logs out
- **WHEN** a signed-in user clicks the log out button
- **THEN** their session ends and they are sent to the login page

### Requirement: Protected dashboard
The dashboard page SHALL be available only to signed-in users, and the server SHALL check this before showing the page.

#### Scenario: Signed-out visitor
- **WHEN** a visitor who is not signed in opens `/dashboard`
- **THEN** they are redirected to `/login`

#### Scenario: Signed-in user
- **WHEN** a signed-in user opens `/dashboard`
- **THEN** the page shows their email address

#### Scenario: After logging out
- **WHEN** a user logs out and then opens `/dashboard` again
- **THEN** they are redirected to `/login`

### Requirement: Session refresh
The app SHALL refresh the login session on each request, so that a signed-in user is not signed out while using the app.

#### Scenario: Session is kept alive
- **WHEN** a signed-in user loads pages across a long visit
- **THEN** their session stays valid and they are not sent back to the login page