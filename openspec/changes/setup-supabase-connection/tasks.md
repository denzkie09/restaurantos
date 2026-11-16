## 1. Supabase project

- [x] 1.1 Create a Supabase project named restaurantos (region: Southeast Asia, Singapore)
- [x] 1.2 Copy the project URL and the publishable key from the dashboard

## 2. Install and configure
- [x] 2.1 Install `@supabase/supabase-js` and `@supabase/ssr`
- [x] 2.2 Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- [x] 2.3 Confirm Git ignores `.env.local`

## 3. Supabase clients
- [x] 3.1 Create `src/lib/supabase/client.ts` (browser client)
- [x] 3.2 Create `src/lib/supabase/server.ts` (server client)

## 4. Connection check page
- [ ] 4.1 Create a server page at `src/app/db-check/page.tsx` that tests the connection
- [ ] 4.2 Verify the success message with correct keys
- [ ] 4.3 Verify the error message with a wrong key

## 5. Wrap up
- [ ] 5.1 Run `openspec validate setup-supabase-connection`
- [ ] 5.2 Archive the change with `openspec archive setup-supabase-connection`