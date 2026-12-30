# MARU GHAR AI setup (Gandhinagar)

The customer-facing AI assistant is wired to the Firebase callable function
`maruGharAiAssistant`. It sends only approved Gandhinagar listing fields to
Gemini. Owner phone numbers, email addresses, private contact documents,
customer accounts and admin records are not sent.

## One-time Firebase secret setup

1. Create a Gemini API key in Google AI Studio under the Google account that
   manages this project. Keep the key private.
2. In a trusted terminal already authenticated to the Maru Ghar Firebase
   project, run:

   ```sh
   firebase functions:secrets:set GEMINI_API_KEY --project maru-ghar-gandhinagar-8dbe4
   ```

   Paste the key only into the terminal's secure prompt. Do not put it in
   `firebase-config.js`, website JavaScript, GitHub source, screenshots or chat.
3. Deploy only the new callable function:

   ```sh
   firebase deploy --only functions:maruGharAiAssistant --project maru-ghar-gandhinagar-8dbe4
   ```

4. Open the app and test the AI button with Gujarati, Hindi and English prompts.
   Test property search, recommendations and asking-price comparisons against
   real approved Gandhinagar listings.

## Safety and limits

- The callable requires a Firebase-authenticated session; the app creates an
  anonymous session when a visitor first uses AI.
- Server-side quota: 30 questions per user per UTC day, with a short cooldown.
- AI context is limited to approved Gandhinagar listings and public fields.
- Asking-price insights are indicative comparisons, not certified valuations.
- The AI must not promise legal title, availability, investment returns or loan
  approval.
- The function is not live until the secret is configured and the function is
  deployed. GitHub code checks do not prove live Gemini connectivity.
