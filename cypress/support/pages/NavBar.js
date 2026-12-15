// Selectors for the nav in templates/base.html. Logged-out and logged-in
// states render different links, so tests assert visibility rather than text.

export const navBar = {
  selectors: {
    brand: ".logo-wordmark",
    login: "nav a[href='/login/']",
    register: "nav a[href='/register/']",
    feed: "nav a[href='/feed/']",
    logout: "button.nav-logout-btn",
    profileLink: (username) => `nav a[href='/profile/${username}/']`,
  },
};
