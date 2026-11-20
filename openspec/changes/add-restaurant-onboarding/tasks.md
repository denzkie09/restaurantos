## 1. Restaurant lookup
- [ ] 1.1 Create `src/lib/restaurant.ts` with a `getCurrentRestaurant` function that returns the signed-in user's restaurant, or null

## 2. Server Action
- [ ] 2.1 Create `src/app/onboarding/actions.ts` with a `createRestaurant` action
- [ ] 2.2 Trim the name and return a friendly message if it is empty
- [ ] 2.3 Call `supabase.rpc('create_restaurant', ...)` and log database errors on the server
- [ ] 2.4 Return a general error message to the user if the call fails
- [ ] 2.5 Redirect to `/dashboard` on success

## 3. Onboarding page
- [ ] 3.1 Create the form component in `src/app/onboarding/onboarding-form.tsx` using `useActionState`, with a button that disables itself while pending
- [ ] 3.2 Create `src/app/onboarding/page.tsx` that redirects signed-out users to `/login` and users who already have a restaurant to `/dashboard`

## 4. Dashboard
- [ ] 4.1 Make the dashboard redirect users with no restaurant to `/onboarding`
- [ ] 4.2 Show the restaurant's name on the dashboard

## 5. Verify against the spec
- [ ] 5.1 With a test user who has no restaurant, open `/dashboard` and confirm the redirect to `/onboarding`
- [ ] 5.2 Submit a blank name and confirm the form shows a clear message and nothing is created
- [ ] 5.3 Submit a valid name and confirm you land on the dashboard showing that name
- [ ] 5.4 Open `/onboarding` again and confirm the redirect to `/dashboard`
- [ ] 5.5 Open `/onboarding` while signed out and confirm the redirect to `/login`
- [ ] 5.6 Log in as the second test user, create a different restaurant, and confirm each dashboard shows only its own
- [ ] 5.7 Confirm the button is disabled while the request is running
- [ ] 5.8 Confirm a database failure shows a general message and not the raw error
- [ ] 5.9 Delete the test restaurants

## 6. Wrap up
- [ ] 6.1 Run `openspec validate add-restaurant-onboarding`
- [ ] 6.2 Archive with `openspec archive add-restaurant-onboarding`, answering Y to update the specs
- [ ] 6.3 Write a real Purpose line in the new main spec