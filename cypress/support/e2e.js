// Loaded automatically before every spec file.
import "./commands";

// Same 1600 ms pause after visit, click and type in every spec, including
// 02-feed. Expose COMMAND_DELAY=0 for a fast run.
const COMMAND_DELAY = Number(Cypress.expose("COMMAND_DELAY"));

if (COMMAND_DELAY > 0) {
  for (const command of ["visit", "click", "type"]) {
    Cypress.Commands.overwrite(command, (originalFn, ...args) => {
      const result = originalFn(...args);
      return new Promise((resolve) =>
        setTimeout(() => resolve(result), COMMAND_DELAY),
      );
    });
  }
}
