// Page object for /login/. Selectors match templates/login.html.

export class LoginPage {
  constructor() {
    this.url = "/login/";
    this.selectors = {
      username: "#username",
      password: "#password",
      submit: "button[type=submit]",
      flash: ".messages li",
    };
  }

  visit() {
    cy.visit(this.url);
    return this;
  }

  fillCredentials({ username, password }) {
    if (username) cy.get(this.selectors.username).clear().type(username);
    if (password) cy.get(this.selectors.password).clear().type(password, { log: false });
    return this;
  }

  submit() {
    cy.get(this.selectors.submit).click();
    return this;
  }

  loginAs(user) {
    this.fillCredentials(user);
    this.submit();
    return this;
  }
}

export const loginPage = new LoginPage();
