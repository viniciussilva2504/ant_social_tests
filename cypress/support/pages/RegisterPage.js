// Page object for /register/. Selectors match templates/register.html.

export class RegisterPage {
  constructor() {
    this.url = "/register/";
    this.selectors = {
      username: "#username",
      email: "#email",
      password: "#password",
      passwordConfirm: "#password_confirm",
      submit: "button[type=submit]",
      flash: ".messages li",
    };
  }

  visit() {
    cy.visit(this.url);
    return this;
  }

  fill({ username, email, password, passwordConfirm }) {
    if (username) cy.get(this.selectors.username).clear().type(username);
    if (email) cy.get(this.selectors.email).clear().type(email);
    if (password) cy.get(this.selectors.password).clear().type(password, { log: false });
    const confirm = passwordConfirm === undefined ? password : passwordConfirm;
    if (confirm) cy.get(this.selectors.passwordConfirm).clear().type(confirm, { log: false });
    return this;
  }

  submit() {
    cy.get(this.selectors.submit).click();
    return this;
  }
}

export const registerPage = new RegisterPage();
