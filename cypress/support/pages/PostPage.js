// Page object for /post/<id>/ and /post/<id>/edit/.

export class PostPage {
  constructor() {
    this.selectors = {
      content: ".post-content",
      edit: "a.btn",
      delete: "button.btn-danger",
      textarea: "textarea[name=content]",
      save: "button.btn-primary",
      flash: ".messages li",
      commentBox: "form textarea[name=content]",
      commentSubmit: "button.btn-small:not(.btn-danger)",
      comment: ".comment-content",
      like: "[data-like-post]",
      likeCount: "[data-like-post] .like-count",
    };
  }

  visit(id) {
    cy.visit(`/post/${id}/`);
    return this;
  }

  openEditor() {
    cy.contains(this.selectors.edit, "edit").click();
    return this;
  }

  saveContent(content) {
    cy.get(this.selectors.textarea).clear().type(content);
    cy.get(this.selectors.save).click();
    return this;
  }

  delete() {
    cy.on("window:confirm", () => true);
    cy.get(this.selectors.delete).click();
    return this;
  }

  writeComment(content) {
    cy.get(this.selectors.commentBox).clear().type(content);
    cy.get(this.selectors.commentSubmit).click();
    return this;
  }

  submitEmptyComment() {
    cy.get(this.selectors.commentSubmit).click();
    return this;
  }

  like() {
    cy.get(this.selectors.like).click();
    return this;
  }
}

export const postPage = new PostPage();
