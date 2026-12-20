const fs = require("fs");
const { defineConfig } = require("cypress");

// Talks to the Django dev server. Run that app with DEBUG=1 before these tests.
module.exports = defineConfig({
  projectId: 't8m24b',
  e2e: {
    baseUrl: "http://127.0.0.1:8000",
    specPattern: "cypress/e2e/**/*.cy.js",
    supportFile: "cypress/support/e2e.js",
    fixturesFolder: "cypress/fixtures",
    viewportWidth: 1280,
    viewportHeight: 720,
    video: true,
    screenshotOnRunFailure: true,
    chromeWebSecurity: false,
    defaultCommandTimeout: 8000,
    requestTimeout: 10000,
    retries: { runMode: 1, openMode: 0 },
    setupNodeEvents(on, config) {
      on("after:spec", (_spec, results) => {
        if (!results || !results.video || results.stats.failures > 0) {
          return;
        }
        const keep = config.expose.KEEP_PASSING_VIDEOS;
        const keepPassing = keep === undefined || keep === true || keep === "true" || keep === "1";
        if (!keepPassing) {
          fs.unlinkSync(results.video);
        }
      });
      return config;
    },
  },
  expose: {
    apiUrl: "http://127.0.0.1:8000/antisocial/v1",
    COMMAND_DELAY: 1600,
    KEEP_PASSING_VIDEOS: true,
  },
});
