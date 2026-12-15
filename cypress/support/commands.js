// Data setup goes through the API. A browser session for the HTML pages is
// created by posting the login form, because the API returns a DRF token and
// does not set the Django session cookie the pages rely on.

Cypress.Commands.add("createUser", (overrides = {}) => {
  const username =
    overrides.username || `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const password = overrides.password || "Sup3r-Secret-Pass!";
  const body = {
    username,
    email: overrides.email || `${username}@example.com`,
    password,
    password_confirm: overrides.passwordConfirm || password,
  };

  return cy
    .request({
      method: "POST",
      url: `${Cypress.expose("apiUrl")}/register/`,
      body,
      failOnStatusCode: false,
    })
    .then((response) => {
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
          body: {
            username: user.username,
            password: user.password,
            csrfmiddlewaretoken: token,
          },
          headers: { Referer: `${Cypress.config("baseUrl")}/login/` },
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

Cypress.Commands.add("createPost", (author, content) => {
  return cy
    .request("POST", `${Cypress.expose("apiUrl")}/login/`, {
      username: author.username,
      password: author.password,
    })
    .then((login) => {
      return cy
        .request({
          method: "POST",
          url: `${Cypress.expose("apiUrl")}/post/`,
          headers: { Authorization: `Token ${login.body.token}` },
          body: { content },
        })
        .then((response) => {
          expect(response.status).to.eq(201);
          return response.body;
        });
    });
});
