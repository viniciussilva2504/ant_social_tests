// Page object for /profile/<username>/. Selectors match templates/profile.html.

export class ProfilePage {
  constructor() {
    this.selectors = {
      post: ".post-card",
      postContent: ".post-content",
      empty: ".empty-state",
      follow: "[data-follow-user]",
      bio: ".bio",
      displayName: "h1",
      followersCount: (username) => `a[href='/profile/${username}/followers/'] .count`,
      edit: "a[href$='/edit/']",
    };
  }

  visit(username) {
    cy.visit(`/profile/${username}/`);
    return this;
  }

  follow() {
    cy.get(this.selectors.follow).click();
    return this;
  }
}

export const profilePage = new ProfilePage();
