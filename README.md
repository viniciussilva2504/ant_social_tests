# ant.social — Cypress E2E Tests

End-to-end test suite for [ant.social](https://ant-social.onrender.com), an
anti-algorithm social network built with Django REST Framework and React.
The application repository lives at
[github.com/viniciussilva2504/social_media_API](https://github.com/viniciussilva2504/social_media_API);
this repository holds the black-box tests that exercise it the way a real
user would, through the browser.

## Evidence

**Registration — a new user lands on the feed**

![Registration test](docs/gifs/register.gif)

**Login — valid credentials land on the feed**

![Login test](docs/gifs/login.gif)

**Wrong password — the generic error, no user enumeration**

![Wrong password test](docs/gifs/wrong-password.gif)

## What is covered

| Spec | Tests | What it proves |
| --- | --- | --- |
| `cypress/e2e/00-smoke.cy.js` | 4 | The home page for a logged-out visitor, the redirect from `/feed/`, the logged-in compose box, and the `/health/` check. If this fails, nothing else is worth running. |
| `cypress/e2e/01-auth.cy.js` | 24 | Registration, login, logout, wrong-password and unknown-user errors, a taken username, one account per email, mismatched passwords, the 8/50/254 character limits, empty required fields, protected-route redirects, and session persistence after refresh. Browser limits and server messages are separate tests. |
| `cypress/e2e/02-feed.cy.js` | 2 | A new profile shows the empty state. A post created through the API shows on the feed and on that profile. |
| `cypress/e2e/03-posts.cy.js` | 6 | Publishing from the compose box, an empty post, edit, delete, a stranger blocked from the editor, and newer-above-older order. |
| `cypress/e2e/04-social.cy.js` | 6 | Follow and unfollow, the followers list, no follow button on your own profile, search hit and miss, and profile name, bio, and the 50-character bio limit. |
| `cypress/e2e/05-interactions.cy.js` | 6 | A comment on a post, an empty comment, the 50-character comment limit, like and unlike, and a stranger blocked from deleting. |

Negative cases are first-class citizens here: a wrong password and an
unknown user produce the same generic error message, which is a deliberate
security decision (the UI must not reveal which of the two failed).

## How to run

Prerequisites: Node.js and the ant.social app running locally.

```powershell
# Terminal 1 — the app
cd C:\Users\vinic\Desktop\social_media_API
.\.venv312\Scripts\Activate.ps1
$env:SECRET_KEY = "dev-local-key"
$env:DEBUG = "1"
$env:DJANGO_ALLOWED_HOSTS = "localhost 127.0.0.1"
# Needs the app branch test/e2e-throttle-rates. Unset, the defaults stay 5 and 10 per minute.
$env:THROTTLE_AUTH_REGISTER = "100/minute"
$env:THROTTLE_AUTH_LOGIN = "100/minute"
python manage.py runserver 127.0.0.1:8000

# Terminal 2 — the tests
cd C:\Users\vinic\Desktop\ant_social_Cypress_e2e
npm install
npm run cy:open          # interactive runner, 1600 ms after visit, click and type
npm run cy:run           # headless, records video, same 1600 ms pause
npm run cy:run:ci        # no pause, and a passing spec does not keep its video
```

The base URL is configured in `cypress.config.js` (`http://127.0.0.1:8000`),
so specs use relative paths such as `cy.visit("/login/")`.

## Design decisions

- **Separate repository.** Backend tests (155 pytest cases) live with the
  application because they test the code from the inside and run in CI on
  every commit. These E2E tests treat the app as a black box, like a user,
  so they live apart — the same split the PAC test plan asks for.
- **Page Objects.** Selectors live in `cypress/support/pages/`
  (`LoginPage`, `RegisterPage`, `NavBar`, `FeedPage`, `ProfilePage`,
  `PostPage`, `SearchPage`, `EditProfilePage`) behind
  domain verbs such as `fill()` and `submit()`. Specs read as intent; an HTML
  change is fixed in one place. Selectors prefer visible text and stable
  attributes over CSS classes, which break on any redesign.
- **State via API, behaviour via UI.** Only the registration tests register
  through the interface. Every other test creates its user through
  `cy.createUser()`, which uses the same `buildUser()` data as the specs.
  `cy.login()` posts the HTML login form and fails immediately unless that
  POST redirects to `/feed/`.
- **Browser limit, then server message.** `required`, `minlength` and
  `maxlength` are asserted on the form. The view's flash text for a value
  the browser would block is asserted with `cy.submitForm()`, a CSRF form
  POST that does not go through the page.
- **Unique data per run.** `cypress/support/data.js` generates a fresh
  username/email for every test, so the suite is independent, order-proof,
  and never collides with previous runs.
- **Presentation delay.** `COMMAND_DELAY` is 1600. Every spec pauses that
  long after `visit`, `click`, `type` and `reload` have finished. Specs with
  little typing, such as `04-social.cy.js`, stay on the result for that long.
  `npm run cy:run:ci` exposes `COMMAND_DELAY=0` and drops the video of a
  passing spec. GitHub Actions runs that command against a checkout of the
  app with the auth throttle raised for the job only. (Cypress 16 note:
  `contains` and `get` are queries and cannot be overwritten this way; only
  actions can.)
- **Registration throttle.** `POST /antisocial/v1/register/` allows 5
  requests a minute. `cy.createUser()` waits for `Retry-After` and tries
  once more. The app reads `THROTTLE_AUTH_REGISTER` and `THROTTLE_AUTH_LOGIN`
  when those variables are set, which is how a local run avoids the wait.
  The production defaults stay in place when the variables are absent.

## Relation to the test plan

These specs implement the automated E2E portion of the ant.social PAC test
plan (99-case manual checklist, API suite in Postman, layout/E2E and mobile
checklists). Posting, follow, search, profile editing, comments, and likes
are covered. Image upload and the library are still manual. The global
feed empty state is not covered: that page lists every active post, so it
depends on a database with none. Login ignores `?next=` and always opens
the feed, so that redirect is not a test until the view honors it.

## Author

Vinicius Jesus da Silva — QA Analyst
[LinkedIn](https://linkedin.com/in/vjsilva2504) ·
[GitHub](https://github.com/viniciussilva2504) ·
[Portfolio](https://portfolio-ebon-nine-95.vercel.app)
