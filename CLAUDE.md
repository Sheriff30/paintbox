# Paintbox

Five colours that go together, at a press. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Design:** a Frontend Mentor challenge. Its files are never copied into this repository. Tokens, text styles and layout are in `src/app-config/paintbox.css`
- **Colour:** everything about colour is in `src/lib/utils/paintbox.ts`, with no React in it
- **Guests:** `asSomebody()` gives the database as whoever is signed in, or as a guest made on the spot. Signing up turns the guest into an account with everything in it
- **Text:** `src/locales/<language>/paintbox.json`, English and Egyptian Arabic. Change both together
- **Database:** the `paintbox` schema of the shared `portfolio` project
