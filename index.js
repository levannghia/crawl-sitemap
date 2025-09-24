import axios from "axios";
import { parseStringPromise } from "xml2js";
import fs from "fs";

const sitemapUrl = "https://vexere.com/sitemap.xml";

async function fetchUrls(url) {
  try {
    const { data } = await axios.get(url, { timeout: 15000 });
    const xml = await parseStringPromise(data);

    if (xml.sitemapindex?.sitemap) {
      for (const sm of xml.sitemapindex.sitemap) {
        const childUrl = sm.loc[0];
        console.log(`Found child sitemap: ${childUrl}`);
        await fetchUrls(childUrl);
      }
    }

    if (xml.urlset?.url) {
      xml.urlset.url.forEach((u) => {
        console.log(u.loc[0]);
        fs.appendFileSync("urls.txt", u.loc[0] + "\n");
      });
    }
  } catch (err) {
    console.error(`Error fetching ${url}:`, err.message);
  }
}

fetchUrls(sitemapUrl);
