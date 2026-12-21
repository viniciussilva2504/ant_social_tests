// Follow, search and profile editing. The user under test is created
// through the API. The page is used for the action the test is about.

import { buildUser, textOfLength } from "../support/data";
import { profilePage } from "../support/pages/ProfilePage";
import { searchPage } from "../support/pages/SearchPage";
import { editProfilePage } from "../support/pages/EditProfilePage";

describe("Social — follow and search", () => {
  it("follow updates the button, the count, and the followers list", () => {
    const author = buildUser("author");
    const follower = buildUser("fan");

    cy.createUser(author);
    cy.createUser(follower);
    cy.login(follower);
    profilePage.visit(author.username);

    cy.get(profilePage.selectors.followersCount(author.username)).should("have.text", "0");
    profilePage.follow();
    cy.get(profilePage.selectors.follow).should(($btn) => {
      expect($btn.text().trim()).to.eq("unfollow");
    });

    cy.reload();
    cy.get(profilePage.selectors.followersCount(author.username)).should("have.text", "1");

    cy.visit(`/profile/${author.username}/followers/`);
    cy.contains(".user-list-item", `@${follower.username}`).should("be.visible");

    profilePage.visit(author.username);
    profilePage.follow();
    cy.get(profilePage.selectors.follow).should(($btn) => {
      expect($btn.text().trim()).to.eq("follow");
    });
    cy.reload();
    cy.get(profilePage.selectors.followersCount(author.username)).should("have.text", "0");
  });

  it("hides the follow button on your own profile", () => {
    const user = buildUser("self");

    cy.createUser(user);
    cy.login(user);
    profilePage.visit(user.username);

    cy.get(profilePage.selectors.follow).should("not.exist");
    cy.get(profilePage.selectors.edit).should("be.visible");
  });

  it("finds a user by username", () => {
    const user = buildUser("findme");

    cy.createUser(user);
    cy.login(user);
    searchPage.visit();
    searchPage.search(user.username);

    cy.contains(searchPage.selectors.user, `@${user.username}`).should("be.visible");
  });

  it("shows the empty state when nobody matches", () => {
    const user = buildUser("seeker");
    const missing = `nomatch${user.username}`;

    cy.createUser(user);
    cy.login(user);
    searchPage.visit();
    searchPage.search(missing);

    cy.get(searchPage.selectors.empty).should("contain", "no users found. they're probably outside.");
    cy.get(searchPage.selectors.user).should("not.exist");
  });
});

describe("Social — profile", () => {
  it("saves a display name and a bio", () => {
    const user = buildUser("profile");
    const displayName = `Name ${user.username}`.slice(0, 50);
    const bio = "reads more than it posts";

    cy.createUser(user);
    cy.login(user);
    editProfilePage.visit(user.username);
    editProfilePage.save({ displayName, bio });

    cy.location("pathname").should("eq", `/profile/${user.username}/`);
    cy.get(editProfilePage.selectors.flash).should("have.text", "Profile updated.");
    cy.get(profilePage.selectors.displayName).should("have.text", displayName);
    cy.get(profilePage.selectors.bio).should("have.text", bio);
  });

  it("rejects a bio longer than 50 characters on the server", () => {
    const user = buildUser("longbio");

    cy.createUser(user);
    cy.login(user);
    editProfilePage.visit(user.username);
    cy.submitForm({
      url: `/profile/${user.username}/edit/`,
      fields: {
        display_name: user.username,
        bio: textOfLength(51, "b"),
        new_password: "",
      },
    }).then((response) => {
      expect(response.status).to.eq(200);
      const flashes = Cypress.$(response.body)
        .find(".messages li")
        .map((_, el) => Cypress.$(el).text().trim())
        .get();
      expect(flashes).to.deep.equal(["Bio must be at most 50 characters."]);
    });
  });
});
