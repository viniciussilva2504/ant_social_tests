// Page object for /profile/<username>/. Selectors match templates/profile.html.

export class ProfilePage {
  constructor() {
    this.selectors = {
      post: ".post-card",
      postContent: ".post-content",
      empty: ".empty-state",
    };
  }

  visit(username) {
    cy.visit(`/profile/${username}/`);
    return this;
  }
}

export const profilePage = new ProfilePage();
