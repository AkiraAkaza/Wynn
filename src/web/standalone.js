// Standalone entrypoint for running the showcase website & dashboard without starting the Discord bot.
// Usage: npm run web

const { createWebServer } = require('./server');

const web = createWebServer({
  client: null,
  logger: {
    info: (m) => console.log(`[web] ${m}`),
    warn: (m) => console.warn(`[web] ${m}`),
    error: (m) => console.error(`[web] ${m}`),
  },
});

web.start()
  .then(({ host, port, url, oauthConfigured }) => {
    console.log(`[web] Website & Dashboard running at http://${host === '0.0.0.0' ? 'localhost' : host}:${port} (public URL: ${url})`);
    if (!oauthConfigured) {
      console.log('[web] Discord login is not configured yet. Set CLIENT_ID and CLIENT_SECRET in .env to enable OAuth2.');
    }
  })
  .catch((err) => {
    console.error(`[web] Failed to start: ${err.message}`);
    process.exit(1);
  });

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, async () => {
    await web.stop();
    process.exit(0);
  });
}
