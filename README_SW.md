# PACHAS GLOBAL PUBLISHERS — Starter ya mfumo wa mtandaoni

## Kifurushi hiki kinafanya nini?
- Wateja wanaona mitihani bila kufungua akaunti.
- Mteja anaweka jina, simu na kumbukumbu ya malipo.
- Admin anaingia kwa akaunti yake, anahakiki malipo ya M-Pesa mwenyewe na kuidhinisha oda.
- Baada ya kuidhinisha, mfumo unatengeneza kiungo cha kipekee cha kupakua PDF.
- Admin anakopi kiungo na kumtumia mteja kwa WhatsApp/SMS.
- PDF ziko kwenye hifadhi binafsi; hazionekani kwa umma moja kwa moja.

## Ukweli muhimu
Hiki ni kifurushi cha kupeleka mtandaoni (deployment starter), si tovuti iliyokwishawekwa hewani. Hatuwezi kuifanya ionekane kwa watu wote mpaka mwenye akaunti afungue mradi wa Supabase na hosting na kuweka mipangilio yake. Hakuna password au siri inayotakiwa kutumwa kwenye ChatGPT.

## Hatua za kuanza
1. Fungua https://supabase.com na tengeneza project mpya (Free plan kama inapatikana).
2. Kwenye Supabase > SQL Editor, nakili na endesha `supabase/schema.sql`.
3. Tengeneza Storage bucket inayoitwa `exam-pdfs` na iwe **Private**.
4. Tengeneza akaunti mbili za admin kwenye Authentication > Users (wewe na msaidizi).
5. Nakili UUID ya kila admin na uziweke kwenye jedwali `admin_users` kwa SQL:
   `insert into public.admin_users(user_id) values ('UUID_YAKO'), ('UUID_MSAIDIZI');`
6. Weka Edge Functions tatu zilizopo `supabase/functions/` kwenye Supabase (kupitia Supabase CLI). Kila function itumie secrets za Supabase zinazotolewa na mazingira ya Supabase: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Usizichapishe hadharani.
7. Weka faili `public/index.html` kwenye hosting ya static site (kwa mfano Cloudflare Pages). Badilisha `SUPABASE_URL` na `SUPABASE_ANON_KEY` kwenye `public/config.js`.
8. Admin aingie kwa barua pepe na password aliyojiwekea kwenye Supabase Auth. Wateja hawahitaji akaunti.

## Mtiririko wa mteja
Mteja anachagua mtihani, anaona Lipa Namba 11554687 / GEORGE BOAZ SWAI na bei, analipa kwa M-Pesa kwenye simu yake, kisha anaweka namba ya muamala. Hii haifanyi malipo moja kwa moja; admin lazima ahakiki kwenye M-Pesa kabla ya kuidhinisha.

## Kupata PDF baada ya kuidhinisha
Admin anabonyeza “Kubali na tengeneza kiungo”. Mfumo hutengeneza token isiyotabirika na kiungo cha kupakua. Admin anakopi kiungo na kumtumia mteja. Kiungo kinaweza kutumika hadi muda wa token uishe (siku 7 kwa mpangilio wa sasa). Mteja hafungui akaunti.

## Kumbuka
- Usihifadhi PDF zako kama public files.
- Usimpe msaidizi role ya admin kama humwamini kikamilifu.
- Tumia password imara na 2FA inapopatikana.
- Hakuna mfumo unaoweza kuhakikishiwa kuwa hauwezi kudukuliwa.
- Hakuna M-Pesa API iliyounganishwa; uthibitishaji wa malipo ni wa mkono.
