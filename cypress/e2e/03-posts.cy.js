// Publishing, editing and deleting go through the page.
// Setup that is not the behavior under test goes through the API.
// Assertions look for this run's text. The feed keeps posts from older runs.

import { buildUser } from "../support/data";
import { feedPage } from "../support/pages/FeedPage";
import { postPage } from "../support/pages/PostPage";

function indexOfText($els, text) {
  return [...$els].findIndex((el) => el.innerText.trim() === text);
}

describe("Posts — compose, edit, delete", () => {
  it("publishes from the compose box and shows the text on the feed", () => {
    const user = buildUser("compose");
    const content = `hello ${user.username}`;

    cy.createUser(user);
    cy.login(user);
    feedPage.visit();
    feedPage.compose(content);

    cy.location("pathname").should("eq", "/feed/");
    cy.contains(feedPage.selectors.postContent, content).should("be.visible");
  });

  it("rejects an empty post", () => {
    const user = buildUser("emptypost");

    cy.createUser(user);
    cy.login(user);
    feedPage.visit();
    feedPage.submitEmpty();

    cy.location("pathname").should("eq", "/post/new/");
    cy.get(postPage.selectors.flash).should("have.length", 1).and("have.text", "Post cannot be empty.");
  });

  it("lets the author replace the text", () => {
    const user = buildUser("editpost");
    const original = `before ${user.username}`;
    const updated = `after ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, original).then((post) => {
      cy.login(user);
      postPage.visit(post.id);
      postPage.openEditor();
      postPage.saveContent(updated);

      cy.location("pathname").should("eq", `/post/${post.id}/`);
      cy.get(postPage.selectors.flash).should("have.text", "Post updated.");
      cy.get(postPage.selectors.content).should("have.text", updated);
    });
  });

  it("lets the author delete the post", () => {
    const user = buildUser("delpost");
    const content = `gone ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content).then((post) => {
      cy.login(user);
      postPage.visit(post.id);
      postPage.delete();

      cy.location("pathname").should("eq", "/feed/");
      cy.get(postPage.selectors.flash).should("have.text", "Post deleted.");
      cy.contains(feedPage.selectors.postContent, content).should("not.exist");
    });
  });

  it("sends another user away from the edit page", () => {
    const author = buildUser("owner");
    const reader = buildUser("reader");
    const content = `owned ${author.username}`;

    cy.createUser(author);
    cy.createPost(author, content).then((post) => {
      cy.createUser(reader);
      cy.login(reader);
      postPage.visit(post.id);
      cy.contains(postPage.selectors.edit, "edit").should("not.exist");

      cy.visit(`/post/${post.id}/edit/`);
      cy.location("pathname").should("eq", `/post/${post.id}/`);
    });
  });

  it("shows the newer post above the older one", () => {
    const user = buildUser("order");
    const older = `older ${user.username}`;
    const newer = `newer ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, older);
    cy.wait(1100);
    cy.createPost(user, newer);
    cy.login(user);
    feedPage.visit();

    cy.get(feedPage.selectors.postContent).then(($els) => {
      const newerAt = indexOfText($els, newer);
      const olderAt = indexOfText($els, older);
      expect(newerAt, "newer post").to.be.greaterThan(-1);
      expect(olderAt, "older post").to.be.greaterThan(-1);
      expect(newerAt).to.be.lessThan(olderAt);
    });
  });
});
