// Page object for /feed/. The compose box is the logged-in landmark.

export class FeedPage {
  constructor() {
    this.url = "/feed/";
    this.selectors = {
      composeBox: "textarea[name=content]",
      submit: "form button[type=submit]",
      post: ".post-card",
      postContent: ".post-content",
      empty: ".empty-state",
    };
  }

  visit() {
    cy.visit(this.url);
    return this;
  }
}

export const feedPage = new FeedPage();
