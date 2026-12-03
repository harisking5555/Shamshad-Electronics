import { BRAND_LIST, BRANDS, CATEGORIES } from '../data/catalog';
import { ActiveView, CategoryId, Product } from '../types/store';

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function findBrandBySlug(slug: string, products: Product[] = []): string | null {
  const clean = slugifyText(slug);
  if (!clean) return null;
  const allBrands = Array.from(
    new Set([...BRAND_LIST.map((b) => b.name), ...BRANDS, ...products.map((p) => p.brand)])
  );
  return allBrands.find((b) => slugifyText(b) === clean) || null;
}

export function viewToPath(view: ActiveView, products: Product[] = []): string {
  switch (view.type) {
    case 'home':
      return '/';
    case 'catalog': {
      if (view.categoryId && !view.brand && !view.query) {
        return `/category/${view.categoryId}`;
      }
      if (view.brand && !view.categoryId && !view.query) {
        return `/brand/${slugifyText(view.brand)}`;
      }
      const params = new URLSearchParams();
      if (view.categoryId) params.set('category', view.categoryId);
      if (view.brand) params.set('brand', view.brand);
      if (view.query) params.set('q', view.query);
      const qs = params.toString();
      return qs ? `/shop?${qs}` : '/shop';
    }
    case 'brands':
      return '/brands';
    case 'product': {
      const matched = products.find(
        (p) => p.id === view.productId || p.slug === view.productId
      );
      return `/product/${encodeURIComponent(matched?.slug || view.productId)}`;
    }
    case 'emi-plans':
      return '/emi-plans';
    case 'about':
      return '/about';
    case 'contact':
      return '/contact';
    case 'checkout':
      return '/checkout';
    case 'order-confirmation':
      return view.orderId
        ? `/order-confirmation?id=${encodeURIComponent(view.orderId)}`
        : '/order-confirmation';
    case 'admin':
      return '/admin';
    case 'not-found':
      return view.path || '/404';
    default:
      return '/';
  }
}

export function parseLocationToView(
  pathname: string,
  search: string,
  products: Product[] = []
): { view: ActiveView; redirectPath?: string } {
  const rawPath = pathname || '/';
  const normalized =
    rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;
  const lower = normalized.toLowerCase();
  const params = new URLSearchParams(search || '');

  // Redirect management (301/302 equivalent SPA canonicalization)
  const legacyRedirects: Record<string, string> = {
    '/home': '/',
    '/index.html': '/',
    '/products': '/shop',
    '/catalog': '/shop',
    '/categories': '/shop',
    '/store': '/shop',
    '/track-order': '/brands',
    '/tracking': '/brands',
    '/emi': '/emi-plans',
    '/installments': '/emi-plans',
    '/about-us': '/about',
    '/contact-us': '/contact',
  };

  if (legacyRedirects[lower]) {
    const target = legacyRedirects[lower];
    const parsed = parseLocationToView(target, search, products);
    return { view: parsed.view, redirectPath: target };
  }

  if (rawPath !== normalized) {
    const parsed = parseLocationToView(normalized, search, products);
    return { view: parsed.view, redirectPath: normalized + (search || '') };
  }

  if (lower === '/') {
    return { view: { type: 'home' } };
  }

  if (lower === '/shop') {
    const catParam = params.get('category');
    const brandParam = params.get('brand') || undefined;
    const queryParam = params.get('q') || undefined;
    const validCat = CATEGORIES.some((c) => c.id === catParam)
      ? (catParam as CategoryId)
      : undefined;
    return {
      view: {
        type: 'catalog',
        categoryId: validCat,
        brand: brandParam,
        query: queryParam,
      },
    };
  }

  if (lower === '/brands') {
    return { view: { type: 'brands' } };
  }

  if (lower.startsWith('/category/')) {
    const catId = lower.slice('/category/'.length);
    const matchedCat = CATEGORIES.find((c) => c.id === catId);
    if (matchedCat) {
      return { view: { type: 'catalog', categoryId: matchedCat.id } };
    }
    return { view: { type: 'not-found', path: normalized } };
  }

  if (lower.startsWith('/brand/')) {
    const slug = lower.slice('/brand/'.length);
    const matchedBrand = findBrandBySlug(slug, products);
    if (matchedBrand) {
      return { view: { type: 'catalog', brand: matchedBrand } };
    }
    return { view: { type: 'not-found', path: normalized } };
  }

  if (lower.startsWith('/product/')) {
    const slugOrId = decodeURIComponent(normalized.slice('/product/'.length));
    const matched = products.find((p) => p.slug === slugOrId || p.id === slugOrId);
    if (matched) {
      const canonical = `/product/${encodeURIComponent(matched.slug || matched.id)}`;
      return {
        view: { type: 'product', productId: matched.id },
        redirectPath: canonical !== normalized ? canonical : undefined,
      };
    }
    if (products.length === 0 && slugOrId) {
      return { view: { type: 'product', productId: slugOrId } };
    }
    return { view: { type: 'not-found', path: normalized } };
  }

  if (lower === '/emi-plans') {
    return { view: { type: 'emi-plans' } };
  }

  if (lower === '/about') {
    return { view: { type: 'about' } };
  }

  if (lower === '/contact') {
    return { view: { type: 'contact' } };
  }

  if (lower === '/checkout') {
    return { view: { type: 'checkout' } };
  }

  if (lower === '/order-confirmation') {
    return {
      view: { type: 'order-confirmation', orderId: params.get('id') || '' },
    };
  }

  if (lower === '/admin') {
    return { view: { type: 'admin' } };
  }

  return { view: { type: 'not-found', path: normalized } };
}
