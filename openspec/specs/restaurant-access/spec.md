# restaurant-access Specification

## Purpose
Controls who can see and create restaurants in RestaurantOS: members read only their own restaurant and memberships, and new restaurants are created through one controlled function that makes the caller the owner.

## Requirements

### Requirement: Membership check
The database SHALL provide a function that tells whether the signed-in user is a member of a given restaurant.

#### Scenario: Member
- **WHEN** a signed-in user who belongs to a restaurant asks if they are a member of it
- **THEN** the function answers yes

#### Scenario: Non-member
- **WHEN** a signed-in user who does not belong to a restaurant asks if they are a member of it
- **THEN** the function answers no

### Requirement: Members read their own restaurants
A signed-in user SHALL be able to read the restaurants they belong to, and no others.

#### Scenario: Member reads their restaurant
- **WHEN** a member queries the `restaurants` table
- **THEN** their restaurant is returned

#### Scenario: Other restaurants stay hidden
- **WHEN** a user queries the `restaurants` table while another restaurant exists that they do not belong to
- **THEN** the other restaurant is not returned

#### Scenario: Signed-out visitor
- **WHEN** a request with no signed-in user queries the `restaurants` table
- **THEN** no rows are returned

### Requirement: Users read their own memberships
A signed-in user SHALL be able to read their own membership rows, and no one else's.

#### Scenario: Own memberships
- **WHEN** a signed-in user queries the `memberships` table
- **THEN** only rows where they are the user are returned

### Requirement: Create a restaurant
The database SHALL provide a `create_restaurant` function that creates a restaurant and an owner membership for the signed-in caller in one step.

#### Scenario: Signed-in user creates a restaurant
- **WHEN** a signed-in user calls `create_restaurant` with a name
- **THEN** one restaurant with that name exists, and the caller has one membership in it with the role `owner`

#### Scenario: Empty name
- **WHEN** a signed-in user calls `create_restaurant` with an empty or blank name
- **THEN** the call is rejected and nothing is created

#### Scenario: Signed-out caller
- **WHEN** a request with no signed-in user calls `create_restaurant`
- **THEN** the call is rejected and nothing is created

### Requirement: Direct writes stay blocked
Signed-in users SHALL NOT be able to insert, update, or delete rows in `restaurants` or `memberships` directly.

#### Scenario: Direct insert is rejected
- **WHEN** a signed-in user tries to insert a row directly into `restaurants`
- **THEN** the request is rejected

#### Scenario: Direct membership insert is rejected
- **WHEN** a signed-in user tries to insert a membership directly
- **THEN** the request is rejected

### Requirement: Schema lives in migration files
The policies and functions SHALL be saved as a SQL file in `supabase/migrations/`.

#### Scenario: Structure is reproducible
- **WHEN** the migration files are applied in order to an empty database
- **THEN** the functions and policies above exist
