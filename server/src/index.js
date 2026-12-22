const fs = require("node:fs");
const path = require("node:path");
const { createApp } = require("./app");
const { makePool } = require("./db");
const { OAuth2Client } = require("google-auth-library");
const { makeVerifier, googleAudiences } = require("./lib/google");

const pool = makePool();

const realVerify = makeVerifier(
  new OAuth2Client(),
  googleAudiences(process.env),
);
// ponytail: dev-only auth bypass, gated behind DEV_FAKE_AUTH (absent in prod).
// Pairs with the app's --dart-define=DEV_FAKE_AUTH=true (FakeGoogleSignIn sends
// 'dev-fake-token'). Any other token still goes through real Google verification.
const verifyGoogleToken = process.env.DEV_FAKE_AUTH
  ? async (idToken) =>
      idToken === "dev-fake-token"
        ? {
            sub: "dev-fake-user",
            email: "dev@example.com",
            name: "Dev User",
            picture: null,
          }
        : realVerify(idToken)
  : realVerify;

// Present only in the diplomate-web slug (tools/deploy-web.sh).
const webDir = path.join(__dirname, "../../app/build/web");

const app = createApp({
  pool,
  verifyGoogleToken,
  secrets: JSON.parse(process.env.SESSION_JWT_SECRET || "{}"),
  webDir: fs.existsSync(webDir) ? webDir : undefined,
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`diplomate-server listening on ${port}`));
