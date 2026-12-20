// Page object for /search/. The form submits with Enter. There is no button.

export class SearchPage {
  constructor() {
    this.url = "/search/";
    this.selectors = {
      query: "input[name=q]",
      user: ".user-list-item",
      empty: ".empty-state",
    };
  }

  visit() {
    cy.visit(this.url);
    return this;
  }

  search(query) {
    cy.get(this.selectors.query).clear().type(`${query}{enter}`);
    return this;
  }
}

export const searchPage = new SearchPage();
