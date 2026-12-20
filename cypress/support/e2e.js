// Loaded automatically before every spec file.
import "./commands";

// Demo runs pass COMMAND_DELAY=1600 (npm run cy:run:demo).
// The default is 0 so a normal run stays fast.
const COMMAND_DELAY = Number(Cypress.expose("COMMAND_DELAY")) || 0;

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
