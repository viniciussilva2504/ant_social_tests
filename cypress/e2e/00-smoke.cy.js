import { buildUser } from "../support/data";
import { feedPage } from "../support/pages/FeedPage";
import { navBar } from "../support/pages/NavBar";

describe("Smoke — shell and navigation", () => {
  it("home page renders the brand for a logged-out visitor", () => {
    cy.visit("/");

    cy.get(navBar.selectors.brand).should("contain", "ant.social");
    cy.get(navBar.selectors.login).should("be.visible");
    cy.get(navBar.selectors.register).should("be.visible");
    cy.get(navBar.selectors.logout).should("not.exist");
  });

  it("logged-out visitor is redirected from /feed/ to /login/", () => {
    cy.visit("/feed/");

    cy.location("pathname").should("eq", "/login/");
    cy.location("search").should("eq", "?next=/feed/");
  });

  it("a logged-in user lands on the feed and sees the compose box", () => {
    const user = buildUser("smoke");

    cy.createUser(user);
    cy.login(user);
    feedPage.visit();

    cy.location("pathname").should("eq", "/feed/");
    cy.get(feedPage.selectors.composeBox).should("be.visible");
    cy.get(navBar.selectors.profileLink(user.username)).should("contain", `@${user.username}`);
  });

  it("healthcheck reports the database is ok", () => {
    cy.request("/health/").then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body).to.deep.equal({ status: "ok", database: "ok" });
    });
  });
});
