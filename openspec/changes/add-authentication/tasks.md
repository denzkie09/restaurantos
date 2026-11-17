## 1. Supabase settings
- [ ] 1.1 In the dashboard's Authentication settings, turn off "Confirm email" while developing
- [ ] 1.2 Set the minimum password length to 8

## 2. Session refresh
- [ ] 2.1 Create `src/lib/supabase/proxy.ts` with an `updateSession` helper that refreshes the session and checks the user with `getClaims`
- [ ] 2.2 Create `src/proxy.ts` that calls the helper on each request
- [ ] 2.3 Add the redirect for signed-out visitors, leaving `/login` and `/signup` public

## 3. Sign-up
- [ ] 3.1 Create a Server Action for sign-up in `src/app/signup/actions.ts`
- [ ] 3.2 Create the sign-up form component using `useActionState`
- [ ] 3.3 Create the page at `src/app/signup/page.tsx`

## 4. Protected dashboard
- [ ] 4.1 Create `src/app/dashboard/page.tsx` that checks the user on the server and redirects to `/login` if there is none
- [ ] 4.2 Show the signed-in user's email on the page

## 5. Login
- [ ] 5.1 Create a Server Action for login in `src/app/login/actions.ts`
- [ ] 5.2 Create the login form component and the page at `src/app/login/page.tsx`

## 6. Logout
- [ ] 6.1 Create a Server Action for logout
- [ ] 6.2 Add a logout button (a form) to the dashboard

## 7. Verify against the spec
- [ ] 7.1 Sign up with the test email and confirm the account appears in the dashboard Users list
- [ ] 7.2 Sign up with a weak password and with an existing email, and confirm both show an error
- [ ] 7.3 Log in with the right password and confirm you land on the dashboard with your email shown
- [ ] 7.4 Log in with a wrong password and confirm an error appears
- [ ] 7.5 Open `/dashboard` while signed out and confirm the redirect to `/login`
- [ ] 7.6 Log out, press the browser's back button, and confirm `/dashboard` still redirects to `/login`
- [ ] 7.7 Stay signed in across several pages and confirm you are not signed out

## 8. Wrap up
- [ ] 8.1 Run `openspec validate add-authentication`
- [ ] 8.2 Archive the change with `openspec archive add-authentication`