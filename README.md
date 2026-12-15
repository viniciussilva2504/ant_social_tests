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
| `cypress/e2e/00-smoke.cy.js` | 2 | The app loads and exposes the login/register entry points. If this fails, nothing else is worth running. |
| `cypress/e2e/01-auth.cy.js` | 14 | Registration, login, logout, wrong-password and unknown-user errors, duplicate username/email, invalid email, mismatched passwords, protected-route redirect, session persistence after refresh, and login/register navigation. |

Negative cases are first-class citizens here: a wrong password and an
unknown user produce the same generic error message, which is a deliberate
security decision (the UI must not reveal which of the two failed).

## How to run

Prerequisites: Node.js and the ant.social app running locally.

```powershell
# Terminal 1 — the app
cd C:\Users\vinic\Desktop\social_media_API
.\.venv312\Scripts\Activate.ps1
$env:SECRET_KEY = "dev-local-key"; $env:DEBUG = "1"
python manage.py runserver 127.0.0.1:8000

# Terminal 2 — the tests
cd C:\Users\vinic\Desktop\ant_social_Cypress_e2e
npm install
.\node_modules\.bin\cypress open   # interactive runner
.\node_modules\.bin\cypress run    # headless, records video
```

The base URL is configured in `cypress.config.js` (`http://127.0.0.1:8000`),
so specs use relative paths such as `cy.visit("/login/")`.

## Design decisions

- **Separate repository.** Backend tests (155 pytest cases) live with the
  application because they test the code from the inside and run in CI on
  every commit. These E2E tests treat the app as a black box, like a user,
  so they live apart — the same split the PAC test plan asks for.
- **Page Objects.** Selectors live in `cypress/support/pages/`
  (`LoginPage`, `RegisterPage`, `NavBar`, `FeedPage`) behind domain verbs
  such as `fillUsername()` and `submit()`. Specs read as intent; an HTML
  change is fixed in one place. Selectors prefer visible text and stable
  attributes over CSS classes, which break on any redesign.
- **State via API, behaviour via UI.** Only the registration tests register
  through the interface. Every other test creates its user through
  `cy.createUser()`, a custom command that posts to the REST API — faster
  and more stable than driving the form fourteen times.
- **Unique data per run.** `cypress/support/data.js` generates a fresh
  username/email for every test, so the suite is independent, order-proof,
  and never collides with previous runs.
- **Presentation delay.** `cypress/support/e2e.js` slows `visit`, `click`
  and `type` by 1600 ms so a human can narrate over a live run. Set
  `COMMAND_DELAY` to `0` for fast CI runs. (Cypress 16 note: `contains` and
  `get` are queries and cannot be overwritten this way; only actions can.)
- **Known false alarm.** The API rate-limits registration, so a fast suite
  can occasionally receive `429 Request was throttled` while creating a
  user. That is the throttle working as designed, not a test or app bug;
  re-running after a minute passes. Disabling the throttle in a test
  environment is the planned fix.

## Relation to the test plan

These specs implement the automated E2E portion of the ant.social PAC test
plan (99-case manual checklist, API suite in Postman, layout/E2E and mobile
checklists). Manual cases that repeat every release are the candidates to
automate next: posting, following, and feed ordering.

## Author

Vinicius Jesus da Silva — QA Analyst
[LinkedIn](https://linkedin.com/in/vjsilva2504) ·
[GitHub](https://github.com/viniciussilva2504) ·
[Portfolio](https://portfolio-ebon-nine-95.vercel.app)
