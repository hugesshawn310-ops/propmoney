import React from 'react';
import { PageId } from '../types';
import { PRODUCTS } from '../data/products';
import { CATEGORIES } from '../data/categories';
import { BLOG_POSTS } from '../data/blogData';

export const CATEGORY_SLUG_TO_CODE: Record<string, string> = {
  'australian-dollar': 'Australian Dollars',
  'old-australian-notes': 'Old Australian Notes',
  'british-pound': 'GBP',
  'euro': 'EUR',
  'canadian-dollar': 'CAD',
};

export const CURRENCY_TO_CATEGORY_SLUG: Record<string, string> = {
  AUD: 'australian-dollar',
  GBP: 'british-pound',
  EUR: 'euro',
  CAD: 'canadian-dollar',
};

export function getCategorySlugForProduct(currency?: string, category?: string): string | undefined {
  if (category === 'Old Australian Notes') return 'old-australian-notes';
  if (category === 'Australian Dollars') return 'australian-dollar';
  return currency ? CURRENCY_TO_CATEGORY_SLUG[currency] : undefined;
}

export interface RouteState {
  page: PageId;
  productSlug: string;
  blogSlug: string;
  categorySlug: string;
  faqView: boolean;
  canonicalPath: string;
}

export function isModifiedClick(e: React.MouseEvent): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;
}

export function resolvePathToState(pathname: string): RouteState {
  const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';

  if (clean === '/') {
    return { page: 'home', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/' };
  }
  if (clean === '/shop') {
    return { page: 'shop', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/shop' };
  }
  if (clean.startsWith('/shop/')) {
    const catSlug = decodeURIComponent(clean.replace('/shop/', '').trim());
    if (CATEGORIES[catSlug]) {
      return {
        page: 'shop',
        productSlug: '',
        blogSlug: '',
        categorySlug: catSlug,
        faqView: false,
        canonicalPath: `/shop/${catSlug}`,
      };
    }
    return { page: 'not-found', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: clean };
  }
  if (clean.startsWith('/product/') || clean.startsWith('/products/')) {
    const rawSlug = decodeURIComponent(
      clean.replace(/^\/products?\//, '').trim()
    );
    const matched = PRODUCTS.find((p) => p.slug === rawSlug || p.id === rawSlug);
    if (matched) {
      const slug = matched.slug || matched.id;
      return {
        page: 'product',
        productSlug: slug,
        blogSlug: '',
        categorySlug: '',
        faqView: false,
        canonicalPath: `/product/${slug}`,
      };
    }
    return { page: 'not-found', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: clean };
  }
  if (clean === '/blog') {
    return { page: 'blog', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/blog' };
  }
  if (clean.startsWith('/blog/')) {
    const bSlug = decodeURIComponent(clean.replace('/blog/', '').trim());
    const matchedPost = BLOG_POSTS.find((b) => b.slug === bSlug);
    if (matchedPost) {
      return {
        page: 'blog',
        productSlug: '',
        blogSlug: matchedPost.slug,
        categorySlug: '',
        faqView: false,
        canonicalPath: `/blog/${matchedPost.slug}`,
      };
    }
    return { page: 'not-found', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: clean };
  }
  if (clean === '/faq') {
    return { page: 'rba-guidelines', productSlug: '', blogSlug: '', categorySlug: '', faqView: true, canonicalPath: '/faq' };
  }
  if (clean === '/rba-guidelines') {
    return { page: 'rba-guidelines', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/rba-guidelines' };
  }
  if (clean === '/about') {
    return { page: 'about', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/about' };
  }
  if (clean === '/terms') {
    return { page: 'terms', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/terms' };
  }
  if (clean === '/privacy') {
    return { page: 'privacy', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/privacy' };
  }
  if (clean === '/contact') {
    return { page: 'contact', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/contact' };
  }
  if (clean === '/full-stacks') {
    return { page: 'full-stacks', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/full-stacks' };
  }
  if (clean === '/bulk-studio') {
    return { page: 'bulk-studio', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/bulk-studio' };
  }
  if (clean === '/studio-portal') {
    return { page: 'studio-portal', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: '/studio-portal' };
  }

  return { page: 'not-found', productSlug: '', blogSlug: '', categorySlug: '', faqView: false, canonicalPath: clean };
}

export function getRouteMetadata(route: RouteState): { title: string; description: string } {
  if (route.page === 'product' && route.productSlug) {
    const product = PRODUCTS.find((p) => p.slug === route.productSlug || p.id === route.productSlug);
    if (product) {
      return {
        title: `${product.name} | RBA Compliant Prop Money | AUS PROP CASH`,
        description: `${product.shortDesc} 100% Reserve Bank of Australia compliant for 4K film and TV.`,
      };
    }
  }
  if (route.page === 'shop' && route.categorySlug && CATEGORIES[route.categorySlug]) {
    const cat = CATEGORIES[route.categorySlug];
    return {
      title: cat.metaTitle,
      description: cat.metaDescription,
    };
  }
  if (route.page === 'blog' && route.blogSlug) {
    const post = BLOG_POSTS.find((p) => p.slug === route.blogSlug);
    if (post) {
      return {
        title: `${post.title} | AUS PROP CASH`,
        description: post.excerpt,
      };
    }
  }

  const staticMeta: Record<PageId, { title: string; description: string }> = {
    home: {
      title: 'Australian Prop Money | Realistic Motion Picture Banknotes | AUS PROP CASH',
      description: 'Buy cinema-grade Australian Dollar (AUD) prop money. Anti-glare 110gsm notes, RBA Section 22 compliant. Fast express shipping across Australia.',
    },
    shop: {
      title: 'Shop Australian Prop Money, Old Paper Notes & Replica Banknotes | AUS PROP CASH',
      description: 'Explore cinema-grade replica Australian Dollars, Old Australian Paper Notes (1966–1996), Euros, British Pounds, and Canadian Dollars. 100% compliant for 4K film and TV.',
    },
    'full-stacks': {
      title: 'Full Strapped 100-Note Prop Cash Bricks | AUS PROP CASH',
      description: 'Shop single-denomination 50, 100, 250, and 1,000-note strapped studio prop currency bricks for film vaults and production scenes.',
    },
    'bulk-studio': {
      title: 'Bulk Film & TV Studio Orders | Production Tier Pricing | AUS PROP CASH',
      description: 'Calculate studio bulk prop currency discounts up to 45% off with instant ABN tax invoicing and express dispatch.',
    },
    'rba-guidelines': {
      title: route.faqView
        ? 'Frequently Asked Questions & RBA Legal Rules | AUS PROP CASH'
        : 'RBA Legal Guidelines & Crimes Act 1981 Compliance | AUS PROP CASH',
      description: 'Reserve Bank of Australia Section 22 compliance guidelines, extreme weather set durability, and international customs rules.',
    },
    'studio-portal': {
      title: 'Studio Portal, ABN Tax Invoices & Order Tracking | AUS PROP CASH',
      description: 'Track your studio order dispatch, download ABN tax invoices, and message our Melbourne production concierge.',
    },
    about: {
      title: 'About Us | Australian Cinema Prop Currency Specialists | AUS PROP CASH',
      description: 'Founded by Australian film art department technicians, AUS PROP CASH provides camera-tested, RBA compliant prop banknotes.',
    },
    terms: {
      title: 'Terms & Conditions | Legal Notice & Crimes Act Compliance | AUS PROP CASH',
      description: 'Commercial agreement, terms of sale, and federal Crimes (Currency) Act 1981 statutory compliance policies.',
    },
    privacy: {
      title: 'Privacy Policy & Australian Production Security | AUS PROP CASH',
      description: 'Privacy standards and discreet production security protocols under the Australian Privacy Principles.',
    },
    contact: {
      title: 'Contact Melbourne Logistics Desk & Urgent Studio Inquiries | AUS PROP CASH',
      description: 'Reach our Melbourne dispatch hub at 113 Parkes Road, Melbourne VIC 3000 or +61 480 812 592 for film set inquiries.',
    },
    blog: {
      title: 'Cinematography Prop Guides & Legal Filming Articles | AUS PROP CASH',
      description: 'Read expert articles from Australian prop masters on lighting prop currency on 4K cameras and RBA legal compliance.',
    },
    product: {
      title: 'Cinema Prop Banknotes | AUS PROP CASH',
      description: 'Studio-grade RBA compliant prop currency stacks.',
    },
    'not-found': {
      title: '404 Page Not Found | AUS PROP CASH',
      description: 'The requested page or product could not be found.',
    },
  };

  return staticMeta[route.page] || staticMeta.home;
}

export function syncDocumentMeta(route: RouteState): void {
  if (typeof document === 'undefined') return;
  const { title, description } = getRouteMetadata(route);
  document.title = title;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', description);
  }

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', title);
  }

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) {
    ogDesc.setAttribute('content', description);
  }

  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && route.page !== 'not-found') {
    canonical.setAttribute('href', `https://www.propmoneyaustralia.com.au${route.canonicalPath}`);
  }
}
