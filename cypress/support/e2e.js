// Loaded automatically before every spec file.
import "./commands";

// 1600 ms after the page has actually changed. The wait starts when visit,
// click, type or reload finishes, so a spec with little typing, such as
// 04-social, still holds on the result. Expose COMMAND_DELAY=0 for a fast run.
const COMMAND_DELAY = Number(Cypress.expose("COMMAND_DELAY"));

if (COMMAND_DELAY > 0) {
  for (const command of ["visit", "click", "type", "reload"]) {
    Cypress.Commands.overwrite(command, (originalFn, ...args) => {
      return originalFn(...args).then((subject) => {
        return Cypress.Promise.delay(COMMAND_DELAY).then(() => subject);
      });
    });
  }
}
