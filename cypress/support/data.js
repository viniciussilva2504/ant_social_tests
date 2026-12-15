// Builders for unique, valid test data. Every call returns a fresh user so
// tests never collide on the unique username constraint.

let counter = 0;

export function buildUser(prefix = "user") {
  counter += 1;
  const suffix = `${Date.now().toString(36)}${counter}${Math.random().toString(36).slice(2, 6)}`;
  const username = `${prefix}_${suffix}`.slice(0, 50);
  return {
    username,
    email: `${username}@example.com`,
    password: "Sup3r-Secret-Pass!",
  };
}

// A string of exactly `length` characters, for boundary tests.
export function textOfLength(length, char = "a") {
  return char.repeat(length);
}
