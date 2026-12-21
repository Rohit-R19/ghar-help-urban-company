# Ghar helper 🏠

**Text it what your home needs. It keeps the list and tells you what to book.**

Ghar helper is a prototype home helper you chat with like a contact on a messaging app. Type everything in one message ("bathroom tap leaking, buy detergent, sofa cleaning before guests"). It notes each item on a home list inside the chat, sorted into 🔧 jobs for a professional and 🙋 things you can do yourself. Tap a circle to strike an item off, or tap **Book** to see exactly which service to book in the Urban Company app, what to choose and what to tell the professional. It also remembers recurring jobs (AC service, pest control, deep clean) and puts them back on the list when they're due.

It was built as the MVP for a product case study on raising 90-day repeat bookings: after a good job, the app isn't in mind when the next need comes up, and booking feels like effort. Ghar helper keeps the app in sight and makes the next booking one tap away.

**Live links:**
- MVP, Ghar helper: https://rohit-r19.github.io/ghar-help-urban-company/
- AI Discovery engine: https://rohit-r19.github.io/ghar-help-urban-company/engine/

![Ghar helper chat showing a home list with Book buttons](docs/screenshot.png)

> Prototype only. Not affiliated with Urban Company or any messaging app. It never books services, messages anyone, takes actions on an account or scrapes any website. "Book" shows what to book; the user books in the Urban Company app themselves.

---

## What you can try

On a laptop, the left side of the page is a guide with a 9-step, 2-minute test: each step has the exact message, a **Try it** button that sends it into the chat, and what to look for. On a phone, the guide sits below the chat.

| Type this | What happens |
|---|---|
| `Bathroom tap leaking, buy detergent, sofa cleaning before guests` | Three items added and sorted, with Book buttons for the professional jobs |
| Tap **Book: Bathroom tap leaking** | A service card: which service, what to choose, what to tell them, how to prepare, plus "I've booked it" and "Remind me" (Google Calendar) |
| `done detergent` or tap the circle | Item struck off |
| `show my list` or tap the 📌 bar | The whole list, live and tickable |
| `AC serviced last month` | Saved; it comes back on the list when the next service is due |
| `what do you remember` | Past jobs and when they're next due |
| `Explain Bernoulli's principle` | A polite refusal: it only helps with home tasks |

The menu (⋮) has **What to try**, **How this works**, **AI settings**, **Copy test log** (for user testing) and **Start a fresh home**.

## How it works

- **Two brains.** With AI on, Google Gemini reads each message and decides which tool to call. With AI off, or if Gemini is unavailable, simple keyword rules do the same job, so the link always works.
- **Five tools the AI can choose from** (the agent's tool choice is logged for testing):
  - `add_to_list`: split a message into items and sort each one (professional or do-it-yourself)
  - `get_list_and_memory`: read the open, booked and done items, past jobs and what's due
  - `mark_done`: strike an item off
  - `save_job_done`: remember when a recurring job was done
  - `find_service`: look up the service card for a kind of job
- **Stays on task.** It only notes home tasks, keeps the list and helps decide what to book and when. Obvious off-topic messages (general knowledge, homework, jokes, weather, sport) are refused by a check in `app.js` before any AI call; Gemini's instructions refuse anything else that isn't a home task.
- **Checks on the AI.** The code never takes the AI's word for what happened:
  - Safety messages (burning smell, sparks, shock, smoke, gas) and "should I book someone for…" questions skip the AI and get a fixed answer from the rules.
  - Each message's language (English or Hinglish) is detected in code and given to Gemini. If an English message still gets a Hinglish reply, the app replaces it with a plain English line saying what changed.
  - If Gemini files a known repair (fridge, geyser, fan) as something to do yourself, the built-in service list corrects it.
  - If Gemini says it changed the list without calling a tool, the keyword rules handle the message instead, so the reply always matches the list.
- **No backend database.** The list, memory and test log are stored in the visitor's own browser (`localStorage`). Nothing is shared between visitors.
- **Service details** come from a small built-in catalogue in `app.js` (the `S` object), written from Urban Company's public service names. No prices, no scraping.

## The AI Discovery engine (`/engine/`)

The research tool behind the case study. It answers: among customers who don't book again within 90 days, why not, and which reasons can the customer-side product actually move?

- **Corpus:** 130 public customer posts (Urban Company review pages, Trustpilot, forums) plus 27 secondary sources, each coded on seven fields: category, city, valence, whether this booking went wrong, intent to return, where the next need goes, and one primary theme.
- **Complaint bias correction:** public posts over-represent bad experiences, so posts are reweighted to Urban Company's public star-rating mix before anything is ranked. Raw posts say 56% of bookings went wrong; corrected, it's under 5%.
- **Opportunity ranking:** reach × customer-side control × 90-day fit, boosted when several independent sources agree.
- **Golden set:** 20 posts you label by hand; the page computes agreement between your labels and the AI coding, field by field.
- **Live coder:** paste new posts (or upload survey CSV answers) and they are coded with the same codebook. On this hosted copy the coder is Google Gemini (via the same Worker as the MVP); with AI off, a keyword rule coder is used.

The seed corpus and the golden-set figures in the evidence log were produced with Claude as the coder; the hosted live coder uses Gemini, so running the golden set here compares a second model against the same human labels.

## Project structure

```
index.html        page markup (chat screen, menu, AI settings dialog)
style.css         all styles (light and dark mode)
app.js            chat, list, keyword rules, tools, test log
ai.js             Gemini connection and the function-calling loop
config.js         settings: proxy URL and model (public, never put a key here)
engine/
  index.html      AI Discovery engine (uses ../config.js and ../ai.js)
worker/
  worker.js       Cloudflare Worker that hides your Gemini key
  wrangler.toml   only for deploying the Worker from the command line
docs/
  screenshot.png  image used in this README
```

---

## 1. Put it on GitHub Pages (about 5 minutes)

1. Create a new **public** repository on GitHub, for example `ghar-helper`.
2. Upload everything in this folder (drag and drop on the repo page, or `git push` from VS Code).
3. In the repo, go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute or two the page is live at `https://YOUR-GITHUB-USERNAME.github.io/ghar-helper/`.

At this point it already works in keyword mode. The next step turns on Gemini for everyone who opens the link.

## 2. Turn on Gemini without exposing your key (about 10 minutes)

Everything on GitHub Pages is public. If the API key were in `config.js` or `app.js`, anyone could copy it, and Google may automatically disable keys that show up in public repositories. So the key goes into a free Cloudflare Worker, which forwards the page's requests to Gemini.

1. **Get a Gemini API key** at [Google AI Studio](https://aistudio.google.com/apikey). Use a project **without billing** so the key stays on the free tier.
2. **Create the Worker.** Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/) (free account), open **Workers & Pages > Create > Create Worker**, keep the Hello World starter and click **Deploy**.
3. **Paste the code.** Click **Edit code**, replace everything with the contents of `worker/worker.js`, then **Deploy**.
4. **Add the settings.** In the Worker, open **Settings > Variables and Secrets** and add:
   - `GEMINI_API_KEY`, type **Secret**: your key
   - `ALLOWED_ORIGINS`, type **Text**: `https://YOUR-GITHUB-USERNAME.github.io` (add `,http://localhost:8000` if you also test locally)
   - `MODEL`, type **Text** (optional): defaults to `gemini-3.5-flash-lite`
5. **Copy the Worker URL** (looks like `https://ghar-helper-proxy.yourname.workers.dev`) and put it in `config.js`:
   ```js
   proxyUrl: "https://ghar-helper-proxy.yourname.workers.dev",
   ```
6. Commit `config.js`. When Pages updates, open the link: the side note (on a laptop) says "AI is on".

**Command-line alternative:** in `worker/`, edit `ALLOWED_ORIGINS` in `wrangler.toml`, then run `npx wrangler secret put GEMINI_API_KEY` and `npx wrangler deploy`.

### Testing with your own key (no Worker)

Leave `proxyUrl` empty, open the page, then **⋮ > AI settings** and paste a key. It is stored only in that browser and sent only to Google. Fine on your own laptop; don't do it on a shared computer, and don't send testers a key.

## Run it locally

```bash
python -m http.server 8000
```

Then open http://localhost:8000. (Opening `index.html` directly also works in keyword mode.)

## User testing

1. Send testers the GitHub Pages link.
2. Task: "Text what your home needs this month, in one message, then book or strike off what you'd act on."
3. Ask them to open **⋮ > Copy test log** and paste it back to you. The log records each message, whether AI or rules answered, which tools the AI chose, and every add, strike-off, Book tap and "I've booked it".

What to look for: were items split and sorted correctly (right tool, right category), did they find the service without searching, and did anything feel pushy. "Done yourself" items are a healthy sign the helper isn't pushing bookings.

## Privacy

- Lists and logs stay in each visitor's browser.
- In AI mode, messages go to Google's Gemini API. On the free tier, Google may use that content to improve its products, so testers shouldn't type names, addresses or phone numbers.

## Troubleshooting

| Problem | Fix |
|---|---|
| A note says the AI hit its free limit | The free tier allows a limited number of requests per minute and per day. It switches back to AI after a minute; keyword rules answer meanwhile. |
| "The AI proxy refused this site" | `ALLOWED_ORIGINS` must exactly match your Pages origin, e.g. `https://yourname.github.io` (no path, no trailing slash). |
| "The AI rejected the request" | Check the key is set as a Secret on the Worker, and that `MODEL` is a model your key can use (see the models list in Google AI Studio). |
| Changes don't show up | GitHub Pages can take a minute or two to update; hard-refresh the page. |

## Built with

Plain HTML, CSS and JavaScript (no build step), the Gemini API with function calling, and a Cloudflare Worker as a key-hiding proxy.
