// Page object for /profile/<username>/edit/.

export class EditProfilePage {
  constructor() {
    this.selectors = {
      displayName: "#display_name",
      bio: "#bio",
      submit: ".form-container button[type=submit]",
      flash: ".messages li",
    };
  }

  visit(username) {
    cy.visit(`/profile/${username}/edit/`);
    return this;
  }

  save({ displayName, bio }) {
    if (displayName !== undefined) {
      cy.get(this.selectors.displayName).clear().type(displayName);
    }
    if (bio !== undefined) {
      cy.get(this.selectors.bio).clear().type(bio);
    }
    cy.get(this.selectors.submit).click();
    return this;
  }
}

export const editProfilePage = new EditProfilePage();
