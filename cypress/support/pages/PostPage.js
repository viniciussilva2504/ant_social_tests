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
}

export const postPage = new PostPage();
