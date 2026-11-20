# restaurant-onboarding Specification

## Purpose
Lets a signed-in user with no restaurant create one from an onboarding page, routes users between onboarding and the dashboard depending on whether they have a restaurant, and shows the restaurant's name on the dashboard.

## Requirements

### Requirement: Create a restaurant from the app
The app SHALL let a signed-in user create a restaurant by entering a name on an onboarding page.

#### Scenario: Valid name
- **WHEN** a signed-in user with no restaurant submits the onboarding form with a valid name
- **THEN** a restaurant is created, the user becomes its owner, and the user is taken to the dashboard

#### Scenario: Blank name
- **WHEN** a user submits the form with an empty or blank name
- **THEN** the form shows a clear message and no restaurant is created

#### Scenario: Database rejects the request
- **WHEN** the database function fails for any other reason
- **THEN** the form shows a general error message and does not expose the raw database error

### Requirement: Prevent duplicate submissions
The onboarding form SHALL disable its submit button while a request is running.

#### Scenario: Double click
- **WHEN** a user clicks the submit button twice quickly
- **THEN** only one request is sent

### Requirement: Onboarding is for signed-in users without a restaurant
The onboarding page SHALL be reachable only by signed-in users who do not yet have a restaurant.

#### Scenario: Signed-out visitor
- **WHEN** a visitor who is not signed in opens `/onboarding`
- **THEN** they are redirected to `/login`

#### Scenario: User who already has a restaurant
- **WHEN** a signed-in user who already has a restaurant opens `/onboarding`
- **THEN** they are redirected to `/dashboard`

### Requirement: Dashboard requires a restaurant
The dashboard SHALL send a signed-in user who has no restaurant to the onboarding page.

#### Scenario: New user logs in
- **WHEN** a signed-in user with no restaurant opens `/dashboard`
- **THEN** they are redirected to `/onboarding`

### Requirement: Dashboard shows the restaurant
The dashboard SHALL show the name of the signed-in user's restaurant.

#### Scenario: Restaurant owner
- **WHEN** a signed-in user with a restaurant opens `/dashboard`
- **THEN** the page shows the restaurant's name

#### Scenario: Own restaurant only
- **WHEN** two users each own a restaurant and one of them opens `/dashboard`
- **THEN** the page shows only that user's restaurant
