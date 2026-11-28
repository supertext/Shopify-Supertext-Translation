// The app for the ZAP scan (scripts/zap.sh): the production build with the stand-in Shopify and
// Supertext APIs, as for the docs movies (../docs/movie/env.mjs). Writes the start URL and a Shopify
// session token (what App Bridge sends inside the admin) to the file named by ZAP_INFO, then keeps
// serving until it is stopped. Needs DATABASE_URL: an empty PostgreSQL database.
import { writeFileSync } from 'node:fs';
import { embeddedUrl, sessionToken, startDemo } from '../docs/movie/env.mjs';

const { appUrl } = await startDemo();
const info = { url: embeddedUrl(appUrl, '/app'), token: sessionToken() };
writeFileSync(process.env.ZAP_INFO, JSON.stringify(info));
console.log(`Supertext: ZAP app on ${appUrl}`);
