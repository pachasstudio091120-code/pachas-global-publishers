# Kuweka Edge Functions
Kwa kompyuta yenye Supabase CLI:
1. `supabase login`
2. `supabase link --project-ref PROJECT_REF`
3. `supabase functions deploy create-order`
4. `supabase functions deploy admin-approve`
5. `supabase functions deploy download-order`

Supabase huweka SUPABASE_URL, SUPABASE_ANON_KEY na SUPABASE_SERVICE_ROLE_KEY kwa Edge Functions. Hakikisha secrets za project zipo kwenye Edge Function environment. Service role key ni siri: usiiweke kwenye public/config.js wala kuisambaza.
