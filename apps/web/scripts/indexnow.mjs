// Tells Yandex (and Bing, Seznam, Naver via IndexNow) about every URL in the live sitemap, so new or changed pages
// are crawled within hours instead of days. Run after a production deploy:
//   node apps/web/scripts/indexnow.mjs [https://front-end-grind.vercel.app/]
// The key is public by design: IndexNow checks that <site>/<key>.txt holds it, proving we own the host.
const KEY = '86bbffe321890d59e8295b117cfe7166';
const site = new URL(process.argv[2] ?? process.env.SITE_URL ?? 'https://front-end-grind.vercel.app/');

const locs = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
};

const keyFile = await fetch(new URL(`${KEY}.txt`, site));
if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) throw new Error(`${site}${KEY}.txt is missing or wrong; deploy it first`);

// The index lists one sitemap per subject; each lists the pages.
const urls = (await Promise.all((await locs(new URL('sitemap.xml', site))).map(locs))).flat();
for (const endpoint of ['https://yandex.com/indexnow', 'https://api.indexnow.org/indexnow']) {
  // IndexNow takes at most 10,000 URLs per request.
  for (let i = 0; i < urls.length; i += 10_000) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: site.host, key: KEY, keyLocation: new URL(`${KEY}.txt`, site).href, urlList: urls.slice(i, i + 10_000) }),
    });
    console.log(`${endpoint}: ${res.status} for ${urls.slice(i, i + 10_000).length} URLs`);
  }
}
