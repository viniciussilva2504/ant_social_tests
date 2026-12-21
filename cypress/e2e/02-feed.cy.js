// A post is created through the API and observed through the page.
//
// The feed lists every active post, so its empty state only appears when the
// database has none. A fresh user's profile is the empty state this suite can
// prove without wiping the database.

import { buildUser } from "../support/data";
import { feedPage } from "../support/pages/FeedPage";
import { profilePage } from "../support/pages/ProfilePage";

describe("Feed — posts", () => {
  it("a new user's profile shows the empty state", () => {
    const user = buildUser("empty");

    cy.createUser(user);
    cy.login(user);
    profilePage.visit(user.username);

    cy.get(profilePage.selectors.empty).should("contain", "no posts yet. probably reading a book.");
    cy.get(profilePage.selectors.post).should("not.exist");
  });

  it("a post created through the API shows on the feed and on the profile", () => {
    const user = buildUser("feed");
    const content = `note ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content);
    cy.login(user);

    feedPage.visit();
    cy.contains(feedPage.selectors.postContent, content).should("be.visible");

    profilePage.visit(user.username);
    cy.contains(profilePage.selectors.postContent, content).should("be.visible");
    cy.get(profilePage.selectors.empty).should("not.exist");
  });
});
