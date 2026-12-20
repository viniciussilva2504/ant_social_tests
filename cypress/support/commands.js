// Data setup goes through the API. A browser session for the HTML pages is
// created by posting the login form, because the API returns a DRF token and
// does not set the Django session cookie the pages rely on.

import { buildUser } from "./data";

function waitAfterThrottle(response) {
  const header = Number(response.headers["retry-after"]);
  const match = /available in (\d+)/.exec(JSON.stringify(response.body));
  const seconds = Number.isFinite(header) && header > 0 ? header : match ? Number(match[1]) : 60;
  return cy.wait(Math.min(seconds, 65) * 1000);
}

// auth_register allows 5 requests a minute. One bounded wait covers a fast
// suite that crosses that line. The app can raise the limit with
// THROTTLE_AUTH_REGISTER when the dev server starts.
function requestAllowingThrottle(options, attempt = 0) {
  return cy.request({ ...options, failOnStatusCode: false }).then((response) => {
    if (response.status !== 429 || attempt >= 1) {
      return response;
    }
    return waitAfterThrottle(response).then(() => requestAllowingThrottle(options, attempt + 1));
  });
}

Cypress.Commands.add("createUser", (overrides = {}) => {
  const generated = buildUser(overrides.prefix || "user");
  const password = overrides.password || generated.password;
  const body = {
    username: overrides.username || generated.username,
    email: Object.prototype.hasOwnProperty.call(overrides, "email") ? overrides.email : generated.email,
    password,
    password_confirm: overrides.passwordConfirm || password,
  };

  return requestAllowingThrottle({
    method: "POST",
    url: `${Cypress.expose("apiUrl")}/register/`,
    body,
  }).then((response) => {
    expect(response.status, JSON.stringify(response.body)).to.eq(201);
    return cy.clearCookies().then(() => ({
      username: body.username,
      email: body.email,
      password: body.password,
      id: response.body.user_id,
      token: response.body.token,
    }));
  });
});

Cypress.Commands.add("login", (user) => {
  cy.session(
    ["login", user.username],
    () => {
      cy.request("/login/").then((page) => {
        const token = Cypress.$(page.body).find("input[name=csrfmiddlewaretoken]").val();
        cy.request({
          method: "POST",
          url: "/login/",
          form: true,
          followRedirect: false,
          body: {
            username: user.username,
            password: user.password,
            csrfmiddlewaretoken: token,
          },
          headers: { Referer: `${Cypress.config("baseUrl")}/login/` },
        }).then((response) => {
          expect(response.status, "login POST").to.eq(302);
          expect(response.headers.location, "login redirect").to.match(/\/feed\/?$/);
        });
      });
    },
    {
      validate() {
        cy.request({ url: "/feed/", followRedirect: false }).its("status").should("eq", 200);
      },
    }
  );
});

Cypress.Commands.add("logout", () => {
  cy.get("button.nav-logout-btn").click();
});

// Server-side form checks. The browser never submits a value that violates
// required, minlength, or maxlength, so those messages are reached here.
Cypress.Commands.add("submitForm", ({ url, fields }) => {
  return cy.request(url).then((page) => {
    const token = Cypress.$(page.body).find("input[name=csrfmiddlewaretoken]").val();
    expect(token, "csrf token").to.be.a("string").and.not.be.empty;
    return cy.request({
      method: "POST",
      url,
      form: true,
      followRedirect: false,
      failOnStatusCode: false,
      body: { ...fields, csrfmiddlewaretoken: token },
      headers: { Referer: `${Cypress.config("baseUrl")}${url}` },
    });
  });
});

Cypress.Commands.add("createPost", (author, content) => {
  return requestAllowingThrottle({
    method: "POST",
    url: `${Cypress.expose("apiUrl")}/login/`,
    body: { username: author.username, password: author.password },
  }).then((login) => {
    expect(login.status, JSON.stringify(login.body)).to.eq(200);
    return requestAllowingThrottle({
      method: "POST",
      url: `${Cypress.expose("apiUrl")}/post/`,
      headers: { Authorization: `Token ${login.body.token}` },
      body: { content },
    }).then((response) => {
      expect(response.status, JSON.stringify(response.body)).to.eq(201);
      return response.body;
    });
  });
});
