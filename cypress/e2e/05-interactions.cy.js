// Comment and like go through the post page. A stranger's delete is checked
// on the page and with a direct POST, because the button is not rendered.

import { buildUser, textOfLength } from "../support/data";
import { postPage } from "../support/pages/PostPage";

function flashes(response) {
  return Cypress.$(response.body)
    .find(".messages li")
    .map((_, el) => Cypress.$(el).text().trim())
    .get();
}

describe("Interactions — comment, like, delete", () => {
  it("publishes a comment on the post", () => {
    const user = buildUser("comment");
    const content = `note ${user.username}`;
    const comment = `reply ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content).then((post) => {
      cy.login(user);
      postPage.visit(post.id);
      postPage.writeComment(comment);

      cy.location("pathname").should("eq", `/post/${post.id}/`);
      cy.contains(postPage.selectors.comment, comment).should("be.visible");
      cy.contains("no comments yet").should("not.exist");
    });
  });

  it("rejects an empty comment", () => {
    const user = buildUser("emptyc");
    const content = `quiet ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content).then((post) => {
      cy.login(user);
      postPage.visit(post.id);
      postPage.submitEmptyComment();

      cy.location("pathname").should("eq", `/post/${post.id}/`);
      cy.get(postPage.selectors.flash).should("have.length", 1).and("have.text", "Comment cannot be empty.");
    });
  });

  it("advertises a maximum comment length of 50 characters", () => {
    const user = buildUser("clen");
    const content = `limit ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content).then((post) => {
      cy.login(user);
      postPage.visit(post.id);
      cy.get(postPage.selectors.commentBox).should("have.attr", "maxlength", "50");
    });
  });

  it("rejects a comment longer than 50 characters on the server", () => {
    const user = buildUser("longc");
    const content = `cap ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content).then((post) => {
      cy.login(user);
      cy.submitForm({
        url: `/post/${post.id}/`,
        fields: { content: textOfLength(51, "c") },
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(flashes(response)).to.deep.equal(["Comment must be at most 50 characters."]);
      });
    });
  });

  it("like raises the count and unlike brings it back", () => {
    const user = buildUser("like");
    const content = `heart ${user.username}`;

    cy.createUser(user);
    cy.createPost(user, content).then((post) => {
      cy.login(user);
      postPage.visit(post.id);
      cy.get(postPage.selectors.likeCount).should("have.text", "0");

      postPage.like();
      cy.get(postPage.selectors.like).should("have.class", "liked");
      cy.get(postPage.selectors.likeCount).should("have.text", "1");

      cy.reload();
      cy.get(postPage.selectors.likeCount).should("have.text", "1");

      postPage.like();
      cy.get(postPage.selectors.like).should("not.have.class", "liked");
      cy.get(postPage.selectors.likeCount).should("have.text", "0");

      cy.reload();
      cy.get(postPage.selectors.likeCount).should("have.text", "0");
    });
  });

  it("does not let another user delete the post", () => {
    const author = buildUser("keeper");
    const reader = buildUser("guest");
    const content = `kept ${author.username}`;

    cy.createUser(author);
    cy.createPost(author, content).then((post) => {
      cy.createUser(reader);
      cy.login(reader);
      postPage.visit(post.id);
      cy.get(postPage.selectors.delete).should("not.exist");

      cy.submitForm({
        url: `/post/${post.id}/delete/`,
        fields: {},
      }).then((response) => {
        expect(response.status).to.eq(302);
        expect(response.headers.location).to.match(new RegExp(`/post/${post.id}/?$`));
      });

      postPage.visit(post.id);
      cy.contains(postPage.selectors.content, content).should("be.visible");
    });
  });
});
