import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirnameSafe(import.meta.url);
function dirnameSafe(url) {
  return path.dirname(fileURLToPath(url));
}

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const CAT_DIR = path.join(DATA_DIR, 'categories');

const GSC_KEEP_WHITELIST = new Set([
  'espresso-cafe/eureka-mignon-specialita-espresso',
  'tarifs-demarches/prix-du-fer-beton-au-cameroun-2026',
  'immobilier-logement/fissures-sur-les-murs-d-une-maison-au',
  'douane-ports/frais-de-surestaries-et-magasinage-au',
]);

function stripHtmlForProse(h) {
  return (h || '')
    .replace(/<!-- BLOGGER_LEGAL_FOOTER_START -->[\s\S]*?<!-- BLOGGER_LEGAL_FOOTER_END -->/gi, '')
    .replace(/<footer[\s\S]*?<\/footer>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<nav[\s\S]*?<\/nav>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function fixMojibake(str) {
  if (!str) return str;
  const map = {
    'Ã©': 'é', 'Ã¨': 'è', 'Ã ': 'à', 'Ãª': 'ê', 'Ã®': 'î', 'Ã´': 'ô',
    'Ã»': 'û', 'Ã§': 'ç', 'Ã‰': 'É', 'Ã€': 'À', 'Ãˆ': 'È', 'Ã‡': 'Ç',
    'Ã¢': 'â', 'Ã¯': 'ï', 'Ã¼': 'ü', 'Ã¶': 'ö', 'â€™': "'", 'â€˜': "'",
    'â€œ': '"', 'â€': '"', 'â€“': '-', 'â€”': '-', 'â‚¬': '€', 'Å“': 'œ',
    'Â«': '«', 'Â»': '»', 'Â°': '°', 'Â ': ' ', 'ï»¿': '', 'â€¢': '•',
  };
  let out = str;
  for (const [bad, good] of Object.entries(map)) {
    out = out.split(bad).join(good);
  }
  return out;
}

function cleanClickbaitTitle(catSlug, title) {
  let t = fixMojibake(title || '').trim();
  if (catSlug === 'savoir-insolite') {
    t = t
      .replace(/^Vous ne devinerez jamais la v[ée]rit[ée] sur\s+/i, '')
      .replace(/^Vous ne devinerez jamais\s+/i, '')
      .replace(/\s*:\s*La V[ée]rit[ée] Stup[ée]fiante que Personne ne Soup[çc]onnait$/i, '')
      .replace(/\s*:\s*Le secret d[ée]voil[ée]$/i, '')
      .replace(/\s*:\s*$/g, '')
      .trim();
    if (t.length > 0) {
      t = t.charAt(0).toUpperCase() + t.slice(1);
    }
  }
  return t;
}

function normTitleTokens(s) {
  return new Set(
    (s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\b(2025|2026|2027|le|la|les|de|du|des|et|en|a|au|aux|pour|sur|un|une|comment|guide|complet|officiel|pourquoi|the|and|for|in|of|to|with|best|review)\b/g, ' ')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
}

function cleanContentHtmlPrePass(html, catSlug, slug) {
  let h = fixMojibake(html || '');

  // 1. Remove embedded Blogger legal footers
  h = h.replace(/<!-- BLOGGER_LEGAL_FOOTER_START -->[\s\S]*?<!-- BLOGGER_LEGAL_FOOTER_END -->/gi, '');
  h = h.replace(/<footer[\s\S]*?<\/footer>/gi, '');

  // 2. Remove embedded JSON-LD scripts and raw <style> blocks
  h = h.replace(/<script[\s\S]*?<\/script>/gi, '');
  h = h.replace(/<style[\s\S]*?<\/style>/gi, '');

  // 3. Remove "Restez informe / Ajoutez ce blog a vos favoris" leftover box
  h = h.replace(/<div[^>]*>\s*<div[^>]*>\s*Restez inform[ée][\s\S]*?favoris\.?\s*<\/div>\s*<\/div>/gi, '');

  // 4. Remove inline Affiliate Disclosure banners inside contentHtml (handled cleanly by template)
  h = h.replace(/<div[^>]*>\s*<strong>\s*(?:Affiliate Disclosure|Transparence Affiliation|Transparence Bon Plan Voyage)\s*:?\s*<\/strong>[\s\S]*?<\/div>/gi, '');
  h = h.replace(/<p[^>]*>\s*<strong>\s*(?:Affiliate Disclosure|Transparence Affiliation|Transparence Bon Plan Voyage)\s*:?\s*<\/strong>[\s\S]*?<\/p>/gi, '');

  // 5. Remove any retro-link / recommendation cards referencing casino or univers-jeux-casino
  h = h.replace(/<!-- (?:BLOGGER_)?RETRO_LINK_START -->[\s\S]*?<!-- (?:BLOGGER_)?RETRO_LINK_END -->/gi, (m) =>
    /univers-jeux-casino|casino/i.test(m) ? '' : m
  );
  h = h.replace(/<!-- BLOGGER_RECOMMENDATION_CARD_START -->[\s\S]*?<!-- BLOGGER_RECOMMENDATION_CARD_END -->/gi, (m) =>
    /univers-jeux-casino|casino/i.test(m) ? '' : m
  );
  h = h.replace(/<div[^>]*>[^<]*(?:<strong>[^<]*<\/strong>\s*(?:<br\s*\/?>)?)?\s*<a[^>]*href="[^"]*univers-jeux-casino[^"]*"[^>]*>[\s\S]*?<\/a>[\s\S]*?<\/div>/gi, '');
  h = h.replace(/<div[^>]*>\s*(?:<strong>[^<]*<\/strong>\s*(?:<br\s*\/?>)?)?\s*<a[^>]*>[^<]*casino en ligne[^<]*<\/a>\s*<\/div>/gi, '');
  h = h.replace(/<p[^>]*>[^<]*<a[^>]*href="[^"]*univers-jeux-casino[^"]*"[^>]*>[\s\S]*?<\/a>[^<]*<\/p>/gi, '');

  // Clean specific gambling section in securite-numerique/securiser-ses-paiements-en-ligne
  if (catSlug === 'securite-numerique' && slug === 'securiser-ses-paiements-en-ligne') {
    h = h.replace(/<li[^>]*>\s*<a[^>]*href="#s3-comptes-de-jeux-et-casinos-en-ligne-secu"[\s\S]*?<\/li>/gi, '');
    h = h.replace(/<h2[^>]*id="s3-comptes-de-jeux-et-casinos-en-ligne-secu"[\s\S]*?(?=<h2[^>]*id="s4|<h2[^>]*id="faq)/gi, '');
  }

  // Clean alertes-arnaques links to old faux-casinos article
  h = h.replace(/<li[^>]*>\s*<a[^>]*>[^<]*Faux casinos en ligne[^<]*<\/a>\s*<\/li>/gi, '');

  // 6. Remove Wikimedia images (rate-limited 429)
  h = h.replace(/<figure[^>]*>[\s\S]*?wikimedia\.org[\s\S]*?<\/figure>/gi, '');
  h = h.replace(/<div[^>]*>\s*<img[^>]*wikimedia\.org[^>]*>\s*<\/div>/gi, '');
  h = h.replace(/<img[^>]*wikimedia\.org[^>]*>/gi, '');

  // 7. Remove Google search site:blog*.blogspot.com links
  h = h.replace(/<a[^>]*href="https?:\/\/www\.google\.com\/search\?q=site:[^"]*blogspot\.com[^"]*"[^>]*>([\s\S]*?)<\/a>/gi, '$1');

  // 8. Rewrite legacy /p/*.html links
  h = h
    .replace(/href="\/p\/mentions-legales\.html"/gi, 'href="/mentions-legales"')
    .replace(/href="\/p\/conditions-generales\.html"/gi, 'href="/conditions-utilisation"')
    .replace(/href="\/p\/politique-de-confidentialite\.html"/gi, 'href="/confidentialite"')
    .replace(/href="\/p\/a-propos\.html"/gi, 'href="/a-propos"')
    .replace(/href="\/p\/contact\.html"/gi, 'href="/contact"');

  // 9. Rewrite legacy /202X/...html and /search/label/... internal links to category hub
  h = h.replace(/href="\/(?:202\d\/[^"]+\.html|search\/label\/[^"]+)"/gi, `href="/${catSlug}"`);

  // 10. Remove redundant duplicate hero image div right at start of contentHtml if page.tsx already renders featuredImage
  h = h.replace(/^(<div[^>]*>)\s*<div[^>]*text-align:\s*center[^>]*>\s*<img[^>]*>\s*<\/div>/i, '$1');

  return h.trim();
}

// Step 1: Delete univers-jeux-casino.json if it exists
const casinoFile = path.join(CAT_DIR, 'univers-jeux-casino.json');
if (fs.existsSync(casinoFile)) {
  fs.unlinkSync(casinoFile);
  console.log('🗑️ Removed data/categories/univers-jeux-casino.json');
}

const files = fs.readdirSync(CAT_DIR).filter((f) => f.endsWith('.json')).sort();
const keptByCat = new Map();
const report = {
  originalCount: 0,
  removedCasinoWarning: 0,
  removedDoorwayEspresso: 0,
  removedThinOrStub: 0,
  removedDuplicates: 0,
  finalCount: 0,
  rewrittenDeadInternalLinks: 0,
};

for (const f of files) {
  const catSlug = f.replace('.json', '');
  const rawArr = JSON.parse(fs.readFileSync(path.join(CAT_DIR, f), 'utf8'));
  const candidates = [];

  for (const a of rawArr) {
    report.originalCount++;
    const key = `${catSlug}/${a.slug}`;

    // Skip gambling-trigger warning article
    if (key === 'alertes-arnaques/faux-casinos-en-ligne-et-jeux-truques') {
      report.removedCasinoWarning++;
      continue;
    }

    // Skip duplicate typo slug
    if (key === 'concours/rasultats-des-concours-au-cameroun-2026') {
      report.removedDuplicates++;
      continue;
    }

    // Skip programmatic doorway espresso clones
    if (
      catSlug === 'espresso-cafe' &&
      /^the best espresso coffee makers for /i.test(a.title || '') &&
      !/^the best espresso coffee makers for cafes/i.test(a.title || '')
    ) {
      report.removedDoorwayEspresso++;
      continue;
    }

    const cleanedHtml = cleanContentHtmlPrePass(a.contentHtml, catSlug, a.slug);
    const prose = stripHtmlForProse(cleanedHtml);
    const wc = prose.split(' ').filter(Boolean).length;

    // Detect stub short paragraphs (e.g. 2-word paragraphs)
    const ps = [...cleanedHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
      .map((m) => m[1].replace(/<[^>]+>/g, '').trim())
      .filter(Boolean);
    const tinyPs = ps.filter((p) => p.split(/\s+/).length <= 8).length;
    const isStub = ps.length >= 4 && tinyPs / ps.length >= 0.45;

    if (!GSC_KEEP_WHITELIST.has(key) && (wc < 350 || isStub)) {
      report.removedThinOrStub++;
      continue;
    }

    const cleanedTitle = cleanClickbaitTitle(catSlug, a.title);
    const cleanedDesc = fixMojibake(a.description || '').trim();

    candidates.push({
      ...a,
      title: cleanedTitle,
      description: cleanedDesc,
      contentHtml: cleanedHtml,
      wordCount: wc,
      readTime: `${Math.max(2, Math.ceil(wc / 200))} min`,
      _tokens: normTitleTokens(cleanedTitle),
      _hasAccents: /[éèêëàâäîïôöùûüçÉÈÊËÀÂÄÎÏÔÖÙÛÜÇ]/.test(cleanedTitle),
      _isGscWhitelisted: GSC_KEEP_WHITELIST.has(key),
    });
  }

  // Sort so GSC whitelisted, accented, and longer articles come first when deduplicating
  candidates.sort((x, y) => {
    if (x._isGscWhitelisted !== y._isGscWhitelisted) return x._isGscWhitelisted ? -1 : 1;
    if (x._hasAccents !== y._hasAccents) return x._hasAccents ? -1 : 1;
    return y.wordCount - x.wordCount;
  });

  const deduped = [];
  for (const item of candidates) {
    let isDup = false;
    if (!item._isGscWhitelisted) {
      for (const kept of deduped) {
        if (item._tokens.size < 3 || kept._tokens.size < 3) continue;
        let inter = 0;
        for (const w of item._tokens) if (kept._tokens.has(w)) inter++;
        const jac = inter / (item._tokens.size + kept._tokens.size - inter);
        if (jac >= 0.72) {
          isDup = true;
          break;
        }
      }
    }
    if (isDup) {
      report.removedDuplicates++;
    } else {
      deduped.push(item);
    }
  }

  // Restore original chronological order (newest first by publishedAt)
  deduped.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));
  keptByCat.set(catSlug, deduped);
}

// Step 2: Build global set of valid routes AFTER pruning, and fix any broken internal links
const validArticleRoutes = new Set();
const validCategoryRoutes = new Set();
const validStaticRoutes = new Set([
  '',
  '/a-propos',
  '/mentions-legales',
  '/confidentialite',
  '/conditions-utilisation',
  '/affiliation',
  '/contact',
]);

for (const [catSlug, arr] of keptByCat.entries()) {
  validCategoryRoutes.add(`/${catSlug}`);
  for (const a of arr) {
    validArticleRoutes.add(`/${catSlug}/${a.slug}`);
  }
}

const allIndexItems = [];
const summary = {};

// Parse blogNum from existing categories.ts so summary stays consistent
const categoriesTs = fs.readFileSync(path.join(ROOT, 'lib/categories.ts'), 'utf8');
const blogNumMap = {};
for (const m of categoriesTs.matchAll(/slug:\s*"([^"]+)"[\s\S]*?blogNum:\s*(\d+)/g)) {
  blogNumMap[m[1]] = parseInt(m[2], 10);
}

for (const [catSlug, arr] of keptByCat.entries()) {
  const cleanedArr = arr.map((item) => {
    const { _tokens, _hasAccents, _isGscWhitelisted, ...cleanItem } = item;
    cleanItem.contentHtml = cleanItem.contentHtml.replace(/href="(\/[^"#?]*)(?:[#?][^"]*)?"/gi, (full, routePath) => {
      const normalized = routePath.replace(/\/$/, '');
      if (
        validStaticRoutes.has(normalized) ||
        validCategoryRoutes.has(normalized) ||
        validArticleRoutes.has(normalized)
      ) {
        return full;
      }
      report.rewrittenDeadInternalLinks++;
      // If it starts with a valid category, redirect to that category hub; else current category
      const firstSeg = '/' + normalized.split('/').filter(Boolean)[0];
      if (validCategoryRoutes.has(firstSeg)) {
        return `href="${firstSeg}"`;
      }
      return `href="/${catSlug}"`;
    });

    // Clean affiliateType if somehow casino
    if (cleanItem.affiliateType === 'casino') {
      cleanItem.affiliateType = 'guide_methodologique';
    }

    report.finalCount++;
    allIndexItems.push({
      slug: cleanItem.slug,
      categorySlug: cleanItem.categorySlug,
      lang: cleanItem.lang,
      title: cleanItem.title,
      description: cleanItem.description,
      publishedAt: cleanItem.publishedAt,
      readTime: cleanItem.readTime,
      wordCount: cleanItem.wordCount,
      featuredImage: cleanItem.featuredImage,
      affiliateType: cleanItem.affiliateType,
      author: cleanItem.author,
    });

    return cleanItem;
  });

  fs.writeFileSync(path.join(CAT_DIR, `${catSlug}.json`), JSON.stringify(cleanedArr, null, 2), 'utf8');

  summary[catSlug] = {
    blogNum: blogNumMap[catSlug] || 0,
    categorySlug: catSlug,
    count: cleanedArr.length,
    file: `${catSlug}.json`,
  };
}

// Sort global index newest first
allIndexItems.sort((a, b) => new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0));

fs.writeFileSync(path.join(DATA_DIR, 'articles-index.json'), JSON.stringify(allIndexItems, null, 2), 'utf8');
fs.writeFileSync(path.join(DATA_DIR, 'categories-summary.json'), JSON.stringify(summary, null, 2), 'utf8');

console.log('✅ Cleanup Report:', JSON.stringify(report, null, 2));
console.log('📊 Category Counts:');
for (const [k, v] of Object.entries(summary)) {
  console.log(`  - ${k.padEnd(25)} : ${v.count}`);
}
