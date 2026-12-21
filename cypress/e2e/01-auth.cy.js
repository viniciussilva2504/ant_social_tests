// Auth: signup, login, logout and access control.
//
// Data setup goes through cy.createUser / cy.login. The UI is only exercised
// for the behavior the test is about. Browser limits (required, minlength,
// maxlength) stay in the UI tests. The view's flash text is reached with
// cy.submitForm, because the browser never posts a value that violates those
// limits. Every failure message below is the exact string accounts/views.py
// puts in the messages framework.
//
// Email is required, must be a real address, and can belong to only one account.
// Spaces and a different case are still that address. The browser blocks a
// non-address and a blank value before submit, so those server messages are
// reached with cy.submitForm. A rejected signup sends no confirmation; that
// half is asserted in the Django tests, which can see the outbox.

import users from "../fixtures/users.json";
import { buildUser, textOfLength } from "../support/data";
import { loginPage } from "../support/pages/LoginPage";
import { registerPage } from "../support/pages/RegisterPage";
import { feedPage } from "../support/pages/FeedPage";
import { navBar } from "../support/pages/NavBar";

// buildUser() slices at 50, so pad a unique seed when a test needs an exact length.
function usernameOfLength(length) {
  const seed = buildUser("bnd").username;
  return `${seed}${textOfLength(length, "x")}`.slice(0, length);
}

function emailOfLength(length) {
  const domain = "@example.com";
  return `${"e".repeat(length - domain.length)}${domain}`;
}

function serverFlashes(response) {
  return Cypress.$(response.body)
    .find(".messages li")
    .map((_, el) => Cypress.$(el).text().trim())
    .get();
}

function expectServerFlashes(response, texts) {
  expect(response.status).to.eq(200);
  expect(serverFlashes(response)).to.deep.equal(texts);
}

function expectFlash(text) {
  cy.get(registerPage.selectors.flash).should("have.length", 1).and("have.text", text);
  cy.location("pathname").should("eq", "/register/");
}

function expectLoginFlash(text) {
  cy.get(loginPage.selectors.flash).should("have.length", 1).and("have.text", text);
  cy.location("pathname").should("eq", "/login/");
}

function expectFlashes(texts) {
  cy.get(registerPage.selectors.flash).should("have.length", texts.length);
  cy.get(registerPage.selectors.flash).each(($li, index) => {
    expect($li.text().trim()).to.eq(texts[index]);
  });
  cy.location("pathname").should("eq", "/register/");
}

describe("Auth — signup", () => {
  it("registers a new user with valid data and lands on the feed", () => {
    const user = buildUser("signup");

    registerPage.visit();
    registerPage.fill(user).submit();

    cy.location("pathname").should("eq", "/feed/");
    cy.get(feedPage.selectors.composeBox).should("be.visible");
    cy.get(navBar.selectors.logout).should("be.visible");
    cy.get(navBar.selectors.profileLink(user.username)).should("contain", `@${user.username}`);
  });

  it("blocks registration without an email in the browser", () => {
    const user = buildUser("noemail");

    registerPage.visit();
    cy.get(registerPage.selectors.email).should("have.attr", "required");
    registerPage.fill({ username: user.username, password: user.password });
    registerPage.submit();

    cy.location("pathname").should("eq", "/register/");
    cy.get(registerPage.selectors.flash).should("not.exist");
    cy.get(registerPage.selectors.email).then(($el) => {
      expect($el[0].validity.valueMissing).to.eq(true);
    });
  });

  it("rejects registration without an email on the server", () => {
    const user = buildUser("noemail");

    cy.submitForm({
      url: "/register/",
      fields: {
        username: user.username,
        email: "",
        password: user.password,
        password_confirm: user.password,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Email is required."]);
    });
  });

  it("rejects an email that already belongs to an account", () => {
    const existing = buildUser("mail");
    const second = buildUser("other");

    cy.createUser(existing);
    registerPage.visit();
    registerPage
      .fill({
        username: second.username,
        email: existing.email,
        password: second.password,
      })
      .submit();

    expectFlash("An account with this email already exists.");
  });

  it("treats spaces and a different case as the same email", () => {
    const existing = buildUser("padmail");
    const second = buildUser("padother");

    cy.createUser(existing);
    cy.submitForm({
      url: "/register/",
      fields: {
        username: second.username,
        email: `  ${existing.email.toUpperCase()}  `,
        password: second.password,
        password_confirm: second.password,
      },
    }).then((response) => {
      expectServerFlashes(response, ["An account with this email already exists."]);
    });
  });

  it("rejects text that is not an email address on the server", () => {
    const user = buildUser("notmail");

    cy.submitForm({
      url: "/register/",
      fields: {
        username: user.username,
        email: "vinicius",
        password: user.password,
        password_confirm: user.password,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Enter a valid email address."]);
    });
  });

  it("treats an email made only of spaces as missing on the server", () => {
    const user = buildUser("blankmail");

    cy.submitForm({
      url: "/register/",
      fields: {
        username: user.username,
        email: "   ",
        password: user.password,
        password_confirm: user.password,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Email is required."]);
    });
  });

  it("advertises a minimum password length of 8 characters", () => {
    registerPage.visit();
    // Chromium does not apply minlength when Cypress types the value, so the
    // click is not a reliable block. The attribute is the browser contract.
    // The server message is covered by the next test.
    cy.get(registerPage.selectors.password).should("have.attr", "minlength", "8");
    cy.get(registerPage.selectors.passwordConfirm).should("have.attr", "minlength", "8");
  });

  it("rejects a password shorter than 8 characters on the server", () => {
    const user = buildUser("shortpw");

    cy.submitForm({
      url: "/register/",
      fields: {
        username: user.username,
        email: user.email,
        password: users.shortPassword,
        password_confirm: users.shortPassword,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Password must be at least 8 characters."]);
    });
  });

  it("rejects a purely numeric or very common password", () => {
    const numericUser = buildUser("numeric");

    registerPage.visit();
    registerPage
      .fill({
        username: numericUser.username,
        email: numericUser.email,
        password: users.numericPassword,
      })
      .submit();
    // "1234567890" fails two validators. CommonPasswordValidator runs first.
    expectFlashes(["This password is too common.", "This password is entirely numeric."]);

    const commonUser = buildUser("common");

    registerPage.visit();
    registerPage
      .fill({
        username: commonUser.username,
        email: commonUser.email,
        password: users.commonPassword,
      })
      .submit();

    expectFlash("This password is too common.");
  });

  it("rejects mismatching password confirmation", () => {
    const user = buildUser("mismatch");

    registerPage.visit();
    registerPage
      .fill({
        username: user.username,
        email: user.email,
        password: user.password,
        passwordConfirm: `${user.password}-no`,
      })
      .submit();

    expectFlash("Passwords do not match.");
  });

  it("rejects an already taken username", () => {
    const user = buildUser("taken");

    cy.createUser(user);
    registerPage.visit();
    registerPage.fill(user).submit();

    expectFlash("Username already taken.");
  });

  it("accepts a username of 50 characters", () => {
    const accepted = usernameOfLength(50);

    registerPage.visit();
    cy.get(registerPage.selectors.username).should("have.attr", "maxlength", "50");
    registerPage
      .fill({
        username: accepted,
        email: `${accepted}@example.com`,
        password: users.validPassword,
      })
      .submit();

    cy.location("pathname").should("eq", "/feed/");
    cy.get(navBar.selectors.profileLink(accepted)).should("contain", `@${accepted}`);
  });

  it("rejects a username longer than 50 characters on the server", () => {
    const rejected = usernameOfLength(51);

    cy.submitForm({
      url: "/register/",
      fields: {
        username: rejected,
        email: `${rejected}@example.com`,
        password: users.validPassword,
        password_confirm: users.validPassword,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Username must be at most 50 characters."]);
    });
  });

  it("blocks an empty username or password in the browser", () => {
    registerPage.visit();
    cy.get(registerPage.selectors.username).should("have.attr", "required");
    cy.get(registerPage.selectors.password).should("have.attr", "required");
    cy.get(registerPage.selectors.passwordConfirm).should("have.attr", "required");

    registerPage.submit();
    cy.location("pathname").should("eq", "/register/");
    cy.get(registerPage.selectors.flash).should("not.exist");
    cy.get(registerPage.selectors.username).then(($el) => {
      expect($el[0].validity.valueMissing).to.eq(true);
    });
  });

  it("rejects an empty username or password on the server", () => {
    cy.submitForm({
      url: "/register/",
      fields: {
        username: "",
        email: "",
        password: "",
        password_confirm: "",
      },
    }).then((response) => {
      expectServerFlashes(response, ["Username and password are required."]);
    });
  });

  it("advertises the 50 and 254 character limits in the browser", () => {
    registerPage.visit();
    cy.get(registerPage.selectors.password).should("have.attr", "maxlength", "50");
    cy.get(registerPage.selectors.passwordConfirm).should("have.attr", "maxlength", "50");
    cy.get(registerPage.selectors.email).should("have.attr", "maxlength", "254");
  });

  it("rejects a password longer than 50 characters on the server", () => {
    const user = buildUser("longpw");
    const password = textOfLength(51, "p");

    cy.submitForm({
      url: "/register/",
      fields: {
        username: user.username,
        email: user.email,
        password,
        password_confirm: password,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Password fields must be at most 50 characters."]);
    });
  });

  it("rejects an email longer than 254 characters on the server", () => {
    const user = buildUser("longemail");

    cy.submitForm({
      url: "/register/",
      fields: {
        username: user.username,
        email: emailOfLength(255),
        password: users.validPassword,
        password_confirm: users.validPassword,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Email must be at most 254 characters."]);
    });
  });
});

describe("Auth — login", () => {
  it("logs in with valid credentials and lands on the feed", () => {
    const user = buildUser("login");

    cy.createUser(user);
    loginPage.visit();
    loginPage.loginAs(user);

    cy.location("pathname").should("eq", "/feed/");
    cy.get(feedPage.selectors.composeBox).should("be.visible");
    cy.get(navBar.selectors.logout).should("be.visible");
    cy.get(navBar.selectors.profileLink(user.username)).should("contain", `@${user.username}`);
  });

  it("shows 'Invalid username or password.' for a wrong password", () => {
    const user = buildUser("badpw");

    cy.createUser(user);
    loginPage.visit();
    loginPage.loginAs({ username: user.username, password: `${user.password}-wrong` });

    expectLoginFlash("Invalid username or password.");
  });

  it("shows the same error for an unknown user (no user enumeration)", () => {
    const user = buildUser("missing");

    loginPage.visit();
    loginPage.loginAs(user);

    // Same copy as a wrong password: the form does not reveal whether the username exists.
    expectLoginFlash("Invalid username or password.");
  });

  it("keeps the session after reload", () => {
    const user = buildUser("session");

    cy.createUser(user);
    cy.login(user);
    feedPage.visit();

    cy.location("pathname").should("eq", "/feed/");
    cy.get(navBar.selectors.logout).should("be.visible");

    cy.reload();

    cy.location("pathname").should("eq", "/feed/");
    cy.get(navBar.selectors.logout).should("be.visible");
    cy.get(navBar.selectors.profileLink(user.username)).should("contain", `@${user.username}`);
  });

  it("advertises the 50 character limit on both fields", () => {
    loginPage.visit();
    cy.get(loginPage.selectors.username).should("have.attr", "maxlength", "50");
    cy.get(loginPage.selectors.password).should("have.attr", "maxlength", "50");
  });

  it("rejects a username longer than 50 characters on the server", () => {
    cy.submitForm({
      url: "/login/",
      fields: {
        username: textOfLength(51, "u"),
        password: users.validPassword,
      },
    }).then((response) => {
      expectServerFlashes(response, ["Username and password must be at most 50 characters."]);
    });
  });
});

describe("Auth — logout and access control", () => {
  it("logout ends the session and /feed/ redirects to /login/ again", () => {
    const user = buildUser("logout");

    cy.createUser(user);
    cy.login(user);
    feedPage.visit();
    cy.logout();

    cy.location("pathname").should("eq", "/");
    cy.get(navBar.selectors.login).should("be.visible");
    cy.get(navBar.selectors.logout).should("not.exist");

    cy.visit("/feed/");
    cy.location("pathname").should("eq", "/login/");
    cy.location("search").should("eq", "?next=/feed/");
  });

  it("anonymous user is redirected from /post/new/ and /search/ to /login/", () => {
    cy.visit("/post/new/");
    cy.location("pathname").should("eq", "/login/");
    cy.location("search").should("eq", "?next=/post/new/");

    cy.visit("/search/");
    cy.location("pathname").should("eq", "/login/");
    cy.location("search").should("eq", "?next=/search/");
  });
});
