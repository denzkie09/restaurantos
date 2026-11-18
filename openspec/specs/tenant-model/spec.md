# tenant-model Specification

## Purpose
Defines how RestaurantOS separates restaurants (tenants) in one database: the restaurants and memberships tables, fixed roles, and Row-Level Security that denies access by default.

## Requirements

### Requirement: Restaurants table
The database SHALL store each restaurant as one row in a `restaurants` table with an id, a name, and a creation time.

#### Scenario: Restaurant is created
- **WHEN** a restaurant row is inserted with a name
- **THEN** the database generates a unique id and a creation time automatically

### Requirement: Memberships table
The database SHALL link users to restaurants through a `memberships` table that records the user, the restaurant, and a role.

#### Scenario: User is added to a restaurant
- **WHEN** a membership row is inserted with a valid user, a valid restaurant, and the role `owner`
- **THEN** the row is saved

### Requirement: Fixed roles
A membership role SHALL be one of `owner`, `manager`, `cashier`, or `kitchen`.

#### Scenario: Invalid role is rejected
- **WHEN** a membership is inserted with the role `chef`
- **THEN** the database rejects the row

### Requirement: One membership per user per restaurant
A user SHALL have at most one membership in the same restaurant.

#### Scenario: Duplicate membership is rejected
- **WHEN** a second membership is inserted for the same user and the same restaurant
- **THEN** the database rejects the row

### Requirement: Memberships follow their restaurant
A membership SHALL NOT exist without its restaurant.

#### Scenario: Restaurant is deleted
- **WHEN** a restaurant row is deleted
- **THEN** its memberships are deleted as well

### Requirement: Row-Level Security is on by default
Both tables SHALL have Row-Level Security enabled, and until access policies are added, client requests SHALL NOT be able to read or write them.

#### Scenario: Browser request cannot read restaurants
- **WHEN** the app queries `restaurants` using the publishable key and no signed-in user
- **THEN** no rows are returned

#### Scenario: Browser request cannot write restaurants
- **WHEN** the app tries to insert a row into `restaurants` using the publishable key
- **THEN** the request is rejected

### Requirement: Schema lives in migration files
Every database structure change SHALL be saved as a SQL file in `supabase/migrations/`.

#### Scenario: Structure is reproducible
- **WHEN** the migration files are applied to an empty database
- **THEN** the `restaurants` and `memberships` tables exist with the rules above
