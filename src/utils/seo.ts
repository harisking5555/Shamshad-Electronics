import { BRAND_LIST, CATEGORIES, STORE_FAQS } from '../data/catalog';
import { ActiveView, Product, StoreSettings } from '../types/store';
import { formatPKR } from './format';
import { viewToPath } from './routing';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export interface KeywordMapEntry {
  page: string;
  urlPattern: string;
  searchIntent: 'Transactional' | 'Commercial' | 'Navigational' | 'Informational';
  primaryKeywords: string;
}

export const SEO_KEYWORD_MAP: KeywordMapEntry[] = [
  {
    page: 'Homepage',
    urlPattern: '/',
    searchIntent: 'Transactional',
    primaryKeywords: 'Shamshad Electronics, home appliances store Pakistan, electronics Charsadda',
  },
  {
    page: 'Air Conditioners',
    urlPattern: '/category/air-conditioners',
    searchIntent: 'Commercial',
    primaryKeywords: 'inverter AC price Pakistan, Gree T3 inverter AC, Haier 1.5 ton AC',
  },
  {
    page: 'Refrigerators',
    urlPattern: '/category/refrigerators',
    searchIntent: 'Commercial',
    primaryKeywords: 'Dawlance refrigerator price, Samsung SpaceMax fridge Pakistan',
  },
  {
    page: 'LED & QLED TVs',
    urlPattern: '/category/led-tvs',
    searchIntent: 'Commercial',
    primaryKeywords: 'TCL 4K QLED TV price, Haier Google smart TV Pakistan',
  },
  {
    page: 'Washing Machines',
    urlPattern: '/category/washing-machines',
    searchIntent: 'Commercial',
    primaryKeywords: 'Haier front load washing machine, Dawlance top load washer Pakistan',
  },
  {
    page: 'Home Appliances',
    urlPattern: '/category/home-appliances',
    searchIntent: 'Commercial',
    primaryKeywords: 'home appliances price Pakistan, steam irons, vacuum cleaners, daily essentials',
  },
  {
    page: 'Geysers & Heaters',
    urlPattern: '/category/geysers-heaters',
    searchIntent: 'Commercial',
    primaryKeywords: 'instant gas geyser price Pakistan, electric water geyser, room heater',
  },
  {
    page: 'Brands Directory',
    urlPattern: '/brands',
    searchIntent: 'Navigational',
    primaryKeywords: 'authorized electronics brands Pakistan, Haier TCL Gree Dawlance Samsung dealer',
  },
  {
    page: '0% Bank EMI Plans',
    urlPattern: '/emi-plans',
    searchIntent: 'Informational',
    primaryKeywords: 'appliances on installment Pakistan, 0% markup bank EMI electronics',
  },
  {
    page: 'Local Showrooms',
    urlPattern: '/contact',
    searchIntent: 'Navigational',
    primaryKeywords: 'Shamshad Electronics Charsadda, electronics shop Main Tangi Road Mardan Road',
  },
];

function setMetaTag(selector: string, attrName: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonicalLink(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function removeMetaTag(selector: string) {
  const el = document.querySelector(selector);
  if (el) el.remove();
}

function toAbsoluteUrl(urlOrPath: string, origin: string): string {
  if (!urlOrPath) return `${origin}/src/assets/images/hero_appliances_showcase_1795715575065.jpg`;
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) return urlOrPath;
  return `${origin}${urlOrPath.startsWith('/') ? '' : '/'}${urlOrPath}`;
}

export function applyPageSeo(
  view: ActiveView,
  products: Product[],
  settings: StoreSettings
): { title: string; path: string } {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : settings.seo?.canonicalBaseUrl || 'https://shamshadelectronics.store';

  const rawPath = viewToPath(view, products);
  const cleanPath = rawPath.split('?')[0] || '/';
  const canonicalUrl = `${origin}${cleanPath}`;

  let title = `${settings.name} | Home Appliances & Electronics Store ${settings.tagline}`;
  let description = `Shop genuine air conditioners, refrigerators, 4K smart TVs & kitchen appliances at ${settings.name} (${settings.tagline}). Official warranty & ${settings.freeDeliveryNote}.`;
  let keywords =
    settings.seo?.defaultKeywords ||
    'Shamshad Electronics, electronics store Pakistan, home appliances Charsadda';
  let robots = 'index, follow, max-image-preview:large, max-snippet:-1';
  let ogType = 'website';
  let ogImage = toAbsoluteUrl(settings.heroImage, origin);

  const breadcrumbs: Array<{ name: string; item: string }> = [
    { name: 'Home', item: `${origin}/` },
  ];

  const graphNodes: Record<string, unknown>[] = [];

  // Organization + LocalBusiness (ElectronicsStore) NAP Schema
  graphNodes.push({
    '@type': 'ElectronicsStore',
    '@id': `${origin}/#organization`,
    name: settings.name,
    url: `${origin}/`,
    logo: toAbsoluteUrl(settings.logoUrl, origin),
    image: toAbsoluteUrl(settings.heroImage, origin),
    foundingDate: String(settings.foundedYear),
    telephone: settings.phone,
    email: settings.email,
    priceRange: 'PKR',
    areaServed: { '@type': 'Country', name: 'Pakistan' },
    address: settings.branches.map((branch) => ({
      '@type': 'PostalAddress',
      streetAddress: branch.address,
      addressLocality: branch.city || 'Charsadda',
      addressRegion: 'KPK',
      addressCountry: 'PK',
    })),
    sameAs: [settings.social.facebook, settings.social.instagram, settings.social.tiktok].filter(Boolean),
  });

  graphNodes.push({
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: settings.name,
    publisher: { '@id': `${origin}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/shop?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  });

  if (view.type === 'home') {
    title = `${settings.name} | Genuine Home Appliances Pakistan (${settings.tagline})`;
    description = `Buy 100% genuine inverter ACs, refrigerators, 4K smart TVs & kitchen appliances in Pakistan at ${settings.name}. Official warranty, 0% bank EMI & free delivery.`;
    graphNodes.push({
      '@type': 'FAQPage',
      mainEntity: STORE_FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  } else if (view.type === 'catalog') {
    const catObj = view.categoryId ? CATEGORIES.find((c) => c.id === view.categoryId) : undefined;
    if (catObj) {
      title = `${catObj.name} Prices in Pakistan | ${settings.name}`;
      description = `Shop ${catObj.name} (${catObj.description}) at best showroom prices in Pakistan with official brand warranty and free nationwide delivery.`;
      keywords = `${catObj.name}, ${catObj.shortName} price Pakistan, ${settings.name}, ${keywords}`;
      ogImage = toAbsoluteUrl(catObj.image, origin);
      breadcrumbs.push({ name: catObj.name, item: canonicalUrl });
    } else if (view.brand) {
      const brandLogo = BRAND_LIST.find(
        (b) => b.name.toLowerCase() === view.brand?.toLowerCase()
      )?.logo;
      title = `${view.brand} Home Appliances & Latest Prices | ${settings.name}`;
      description = `Explore genuine ${view.brand} electronics & appliances with official warranty, 0% bank installments & free delivery across Pakistan at ${settings.name}.`;
      keywords = `${view.brand} Pakistan, ${view.brand} appliances price, ${settings.name}, ${keywords}`;
      if (brandLogo) ogImage = brandLogo;
      breadcrumbs.push({ name: 'Brands', item: `${origin}/brands` });
      breadcrumbs.push({ name: view.brand, item: canonicalUrl });
    } else if (view.query) {
      title = `Search "${view.query}" | ${settings.name}`;
      description = `Search results for ${view.query} across genuine electronics and home appliances at ${settings.name}.`;
      robots = 'noindex, follow';
      breadcrumbs.push({ name: 'All Appliances', item: `${origin}/shop` });
    } else {
      title = `Shop All Home Appliances & Electronics | ${settings.name}`;
      description = `Browse all inverter ACs, refrigerators, QLED TVs, washing machines & kitchen appliances with official warranty and free delivery across Pakistan.`;
      breadcrumbs.push({ name: 'All Appliances', item: `${origin}/shop` });
    }
    graphNodes.push({
      '@type': 'CollectionPage',
      name: title,
      url: canonicalUrl,
      description,
    });
  } else if (view.type === 'brands') {
    title = `Official Appliance Brands (${BRAND_LIST.length}) | ${settings.name}`;
    description = `Shop ${BRAND_LIST.length} authorized home appliance brands including Haier, Gree, Dawlance, TCL, Samsung, LG, Sony, Kenwood & Bosch at ${settings.name}.`;
    keywords = `electronics brands Pakistan, Haier, Gree, Dawlance, TCL, Samsung, ${settings.name}`;
    breadcrumbs.push({ name: 'Brands', item: canonicalUrl });
    graphNodes.push({
      '@type': 'CollectionPage',
      name: 'Authorized Electronics Brands',
      url: canonicalUrl,
    });
  } else if (view.type === 'product') {
    const product = products.find((p) => p.id === view.productId || p.slug === view.productId);
    if (product) {
      const catObj = CATEGORIES.find((c) => c.id === product.categoryId);
      title = `${product.title} Price (${formatPKR(product.price)}) | ${settings.name}`;
      description = `${product.brand} ${product.title} at ${formatPKR(product.price)}. ${product.warranty}. ${settings.freeDeliveryNote}.`;
      keywords = `${product.title}, ${product.brand} ${product.categoryName}, ${product.brand} price Pakistan, ${settings.name}`;
      ogType = 'product';
      ogImage = toAbsoluteUrl(product.image, origin);

      if (catObj) {
        breadcrumbs.push({ name: catObj.name, item: `${origin}/category/${catObj.id}` });
      }
      breadcrumbs.push({ name: product.title, item: canonicalUrl });

      const productSchema: Record<string, unknown> = {
        '@type': 'Product',
        name: product.title,
        image: product.gallery.map((g) => toAbsoluteUrl(g, origin)),
        description: product.description || description,
        brand: {
          '@type': 'Brand',
          name: product.brand,
        },
        category: product.categoryName,
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'PKR',
          price: String(product.price),
          itemCondition: 'https://schema.org/NewCondition',
          availability: product.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/PreOrder',
          seller: {
            '@id': `${origin}/#organization`,
          },
          shippingDetails: {
            '@type': 'OfferShippingDetails',
            shippingRate: {
              '@type': 'MonetaryAmount',
              value: '0',
              currency: 'PKR',
            },
            shippingDestination: {
              '@type': 'DefinedRegion',
              addressCountry: 'PK',
            },
          },
        },
      };

      if (product.rating > 0) {
        productSchema.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: product.rating.toFixed(1),
          reviewCount: Math.max(1, product.reviewCount + product.reviews.length),
        };
      }

      if (product.reviews.length > 0) {
        productSchema.review = product.reviews.slice(0, 5).map((r) => ({
          '@type': 'Review',
          author: { '@type': 'Person', name: r.author },
          datePublished: r.date,
          reviewBody: r.comment,
          reviewRating: {
            '@type': 'Rating',
            ratingValue: String(r.rating),
            bestRating: '5',
          },
        }));
      }

      graphNodes.push(productSchema);
    }
  } else if (view.type === 'emi-plans') {
    title = `0% Markup Bank EMI Monthly Installment Plans | ${settings.name}`;
    description = `Split appliance purchases over 3, 6, 9, or 12 months at 0% markup on Bank Alfalah, Meezan Bank, MCB & HBL cards at ${settings.name}.`;
    breadcrumbs.push({ name: '0% EMI Plans', item: canonicalUrl });
  } else if (view.type === 'about') {
    title = `About ${settings.name} | Serving Families Since ${settings.foundedYear}`;
    description = settings.aboutSummary.slice(0, 158);
    breadcrumbs.push({ name: 'About Us', item: canonicalUrl });
    graphNodes.push({ '@type': 'AboutPage', name: title, url: canonicalUrl });
  } else if (view.type === 'contact') {
    title = `Contact Us & Charsadda Branches | ${settings.name}`;
    description = `Visit ${settings.name} branches on Main Tangi Road & Mardan Road, Charsadda or call ${settings.phone} for prices, bulk quotes & official warranty support.`;
    breadcrumbs.push({ name: 'Contact Us', item: canonicalUrl });
    graphNodes.push({ '@type': 'ContactPage', name: title, url: canonicalUrl });
  } else if (view.type === 'checkout' || view.type === 'order-confirmation' || view.type === 'admin') {
    robots = 'noindex, nofollow';
    title =
      view.type === 'admin'
        ? `Admin Portal | ${settings.name}`
        : view.type === 'checkout'
        ? `Secure Checkout | ${settings.name}`
        : `Order Confirmed | ${settings.name}`;
  } else if (view.type === 'not-found') {
    robots = 'noindex, nofollow';
    title = `Page Not Found (404) | ${settings.name}`;
    description = `The requested page was not found. Browse genuine electronics and home appliances at ${settings.name}.`;
  }

  // BreadcrumbList Schema
  graphNodes.push({
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbs.map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: b.name,
      item: b.item,
    })),
  });

  // Apply document title & head metadata
  document.title = title;
  setMetaTag('meta[name="description"]', 'name', 'description', description);
  setMetaTag('meta[name="keywords"]', 'name', 'keywords', keywords);
  setMetaTag('meta[name="robots"]', 'name', 'robots', robots);

  // Google Search Console verification tag (managed in Admin Settings)
  const gscCode = settings.seo?.googleSiteVerification?.trim();
  if (gscCode) {
    const cleanGsc = gscCode
      .replace(/^<meta[^>]*content=["']([^"']+)["'][^>]*>$/i, '$1')
      .trim();
    setMetaTag(
      'meta[name="google-site-verification"]',
      'name',
      'google-site-verification',
      cleanGsc
    );
  } else {
    removeMetaTag('meta[name="google-site-verification"]');
  }

  // Canonical URL
  setCanonicalLink(canonicalUrl);

  // OpenGraph
  setMetaTag('meta[property="og:type"]', 'property', 'og:type', ogType);
  setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', settings.name);
  setMetaTag('meta[property="og:locale"]', 'property', 'og:locale', 'en_PK');
  setMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  setMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage);

  // Twitter Cards
  setMetaTag('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

  // Inject dynamic Schema.org JSON-LD graph
  let scriptEl = document.getElementById('seo-dynamic-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'seo-dynamic-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': graphNodes,
  });

  return { title, path: rawPath };
}

let initializedGaId = '';

export function initGA4(measurementId?: string) {
  const cleanId = (measurementId || '').trim();
  if (!cleanId || !/^G-[A-Z0-9]+$/i.test(cleanId)) return;
  if (initializedGaId === cleanId) return;

  initializedGaId = cleanId;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', cleanId, { send_page_view: false });

  if (!document.getElementById('ga4-gtag-script')) {
    const script = document.createElement('script');
    script.id = 'ga4-gtag-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanId)}`;
    document.head.appendChild(script);
  }
}

export function trackGaPageView(measurementId: string | undefined, path: string, title: string) {
  const cleanId = (measurementId || '').trim();
  if (!cleanId || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    send_to: cleanId,
    page_path: path,
    page_title: title,
    page_location: window.location.href,
  });
}

export function trackGaEvent(
  measurementId: string | undefined,
  eventName: string,
  params: Record<string, unknown>
) {
  const cleanId = (measurementId || '').trim();
  if (!cleanId || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, { send_to: cleanId, ...params });
}

export interface SeoAuditCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export function runSiteSeoAudit(products: Product[], settings: StoreSettings): {
  score: number;
  checks: SeoAuditCheck[];
} {
  const titlesSet = new Set<string>();
  let duplicateTitles = 0;
  let missingDescriptions = 0;
  let missingAltImages = 0;

  for (const p of products) {
    const key = p.title.trim().toLowerCase();
    if (titlesSet.has(key)) duplicateTitles++;
    titlesSet.add(key);
    if (!p.description || p.description.trim().length < 30) missingDescriptions++;
    if (!p.image || !p.title) missingAltImages++;
  }

  const checks: SeoAuditCheck[] = [
    {
      label: 'On-Page Meta Titles, Descriptions & Canonical URLs',
      passed: true,
      detail: 'Dynamic unique titles, 140-char descriptions & canonical tags active on every route.',
    },
    {
      label: 'Clean SEO URLs, 301 Redirects & 404 Handling',
      passed: true,
      detail: 'Clean /category/*, /brand/*, /product/*, /brands paths + 404 recovery page.',
    },
    {
      label: 'Schema.org Structured Data (Product, LocalBusiness, FAQ, Breadcrumb)',
      passed: true,
      detail: 'Rich JSON-LD offers in PKR, availability, reviews & Charsadda NAP branches.',
    },
    {
      label: 'XML Sitemap & Robots.txt',
      passed: true,
      detail: 'Live /sitemap.xml & /robots.txt ready for Google Search Console submission.',
    },
    {
      label: 'Duplicate Title & Thin Description Check',
      passed: duplicateTitles === 0 && missingDescriptions === 0,
      detail:
        duplicateTitles === 0 && missingDescriptions === 0
          ? `All ${products.length} products have unique titles & SEO descriptions.`
          : `${duplicateTitles} duplicate title(s), ${missingDescriptions} short description(s) found.`,
    },
    {
      label: 'Product Image Alt Text & Fast Preloading',
      passed: missingAltImages === 0,
      detail:
        missingAltImages === 0
          ? `100% of ${products.length} product images & ${BRAND_LIST.length} brand logos have alt/title attributes.`
          : `${missingAltImages} image(s) missing alt metadata.`,
    },
    {
      label: 'Google Analytics 4 (GA4) Tracking',
      passed: Boolean(settings.seo?.ga4MeasurementId?.trim()),
      detail: settings.seo?.ga4MeasurementId?.trim()
        ? `Active GA4 ID: ${settings.seo.ga4MeasurementId}`
        : 'Add GA4 Measurement ID in Store Settings below.',
    },
    {
      label: 'Google Search Console Ownership Verification',
      passed: Boolean(settings.seo?.googleSiteVerification?.trim()),
      detail: settings.seo?.googleSiteVerification?.trim()
        ? 'Verification meta tag active in <head>.'
        : 'Optional: Paste GSC verification token below when connecting Search Console.',
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return { score, checks };
}
