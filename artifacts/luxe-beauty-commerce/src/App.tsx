import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { ClerkProvider, SignIn, SignUp, useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';
import { shadcn } from '@clerk/themes';
import { Link, Route, Switch, Router as WouterRouter, useLocation, useParams } from 'wouter';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleUserRound, Heart, Instagram, Menu, Package, Search, ShoppingBag,
  SlidersHorizontal, Sparkles, Star, Truck, X,
} from 'lucide-react';
import type {
  Category, CategoryInput, CheckoutAddress, CheckoutLineInput, CheckoutQuoteInput, DeliveryZoneInput,
  DiscountInput, ProductCard, ProductDetail, ProductInput, ReviewInput,
} from '@workspace/api-client-react';
import {
  getGetAdminSummaryQueryKey, getListAdminBannersQueryKey, getListAdminCustomersQueryKey,
  getListAdminDeliveryZonesQueryKey,
  getListAdminDiscountsQueryKey, getListAdminOrdersQueryKey, getListAdminProductsQueryKey,
  getListAdminReviewsQueryKey, getListAccountOrdersQueryKey, getListCategoriesQueryKey,
  getGetHomeQueryKey, getGetProductQueryKey, getListProductsQueryKey, getListWishlistQueryKey,
  useAddWishlistItem, useCreateAdminBanner,
  useCreateAdminCategory, useCreateAdminDiscount, useCreateAdminProduct, useCreateReview,
  useDeleteAdminBanner, useDeleteAdminDiscount, useDeleteAdminProduct, useGetAccount,
  useGetAdminSummary, useGetCheckoutQuote, useGetCheckoutStatus, useGetHome, useGetProduct,
  useInitializeCheckout, useListAccountOrders, useListAdminBanners, useListAdminCustomers,
  useListAdminDiscounts, useListAdminOrders, useListAdminProducts, useListAdminReviews,
  useListCategories, useListProducts, useListWishlist, useRemoveWishlistItem,
  useRequestUploadUrl, useSubscribeNewsletter, useTrackOrder, useUpdateAdminBanner,
  useListDeliveryZones, useListAdminDeliveryZones, useCreateAdminDeliveryZone,
  useUpdateAdminDeliveryZone, useUpdateAdminCategory, useDeleteAdminCategory,
  useUpdateAdminDiscount, useUpdateAdminOrderStatus, useUpdateAdminProduct,
  useUpdateAdminReviewStatus,
} from '@workspace/api-client-react';
import { categoryImageFor, showcaseCards, showcaseCategories, showcaseHome, showcaseProducts } from './catalog';

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, '');
const showcaseMode = import.meta.env.VITE_SHOWCASE_MODE !== 'false';
const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const clerkAppearance = {
  theme: shadcn,
  cssLayerName: 'clerk',
  options: {
    logoPlacement: 'inside',
    logoLinkUrl: basePath || '/',
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: '#8c7552', colorForeground: '#302923', colorMutedForeground: '#766b5f',
    colorDanger: '#a83d36', colorBackground: '#fbf8f2', colorInput: '#fffdf9',
    colorInputForeground: '#302923', colorNeutral: '#302923', fontFamily: 'DM Sans, sans-serif',
    borderRadius: '0.4rem',
  },
  elements: {
    rootBox: 'w-full flex justify-center',
    cardBox: 'bg-[#fbf8f2] rounded-xl w-[440px] max-w-full overflow-hidden border border-[#e8e0d3]',
    card: '!shadow-none !border-0 !bg-transparent !rounded-none',
    footer: '!shadow-none !border-0 !bg-transparent !rounded-none',
    headerTitle: 'font-serif text-[#302923]',
    headerSubtitle: 'text-[#766b5f]',
    socialButtonsBlockButtonText: 'text-[#302923]',
    formFieldLabel: 'text-[#302923]',
    footerActionLink: 'text-[#745e3e]',
    footerActionText: 'text-[#766b5f]',
    dividerText: 'text-[#766b5f]',
    identityPreviewEditButton: 'text-[#745e3e]',
    formFieldSuccessText: 'text-[#49634f]',
    alertText: 'text-[#302923]',
    logoBox: 'mb-4',
    logoImage: 'max-h-12',
    socialButtonsBlockButton: 'border-[#e8e0d3] bg-[#fffdf9]',
    formButtonPrimary: 'bg-[#302923] text-[#fbf8f2] hover:bg-[#55493e]',
    formFieldInput: 'border-[#d9cfbf] bg-[#fffdf9] text-[#302923]',
    footerAction: 'text-[#766b5f]',
    dividerLine: 'bg-[#e8e0d3]',
    alert: 'border-[#e8e0d3]',
    otpCodeFieldInput: 'border-[#d9cfbf]',
    formFieldRow: 'text-[#302923]',
    main: 'text-[#302923]',
  },
} as any;
const clerkLocalization = {
  signIn: { start: { title: 'Welcome back to Lumé', subtitle: 'Your considered edit, all in one place.' } },
  signUp: { start: { title: 'A little more Lumé', subtitle: 'Create your account for a more personal edit.' } },
} as any;

const money = (amount?: number | null) => `GH₵ ${(amount ?? 0).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const errorMessage = (error: unknown) => {
  if (error && typeof error === 'object' && 'message' in error) return String((error as { message: string }).message);
  return 'Something needs another moment. Please try again.';
};
const fallbackImages: Record<string, string> = {
  hair: '/lume-hair-editorial.jpg', wig: '/lume-hair-editorial.jpg', clothing: '/lume-fashion-editorial.jpg',
  dress: '/lume-fashion-editorial.jpg', fashion: '/lume-fashion-editorial.jpg',
};
const productImage = (p: ProductCard) => p.images?.[0] || fallbackImages[p.categorySlug] || '/lume-editorial-hero.jpg';

const readCart = (): CheckoutLineInput[] => {
  try {
    const value = JSON.parse(localStorage.getItem('lume-cart') || '[]');
    return Array.isArray(value) ? value.filter((line) => Number.isInteger(line.productId) && Number.isInteger(line.quantity) && line.quantity > 0) : [];
  } catch {
    return [];
  }
};

const writeCart = (lines: CheckoutLineInput[]) => {
  localStorage.setItem('lume-cart', JSON.stringify(lines));
  window.dispatchEvent(new Event('lume-cart-updated'));
};

const readWishlist = (): string[] => {
  try {
    const value = JSON.parse(localStorage.getItem('lume-wishlist') || '[]');
    return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === 'string') : [];
  } catch {
    return [];
  }
};

const writeWishlist = (slugs: string[]) => {
  localStorage.setItem('lume-wishlist', JSON.stringify(slugs));
  window.dispatchEvent(new Event('lume-wishlist-updated'));
};

function useLocalWishlist() {
  const [slugs, setSlugs] = useState<string[]>(readWishlist);
  useEffect(() => {
    const refresh = () => setSlugs(readWishlist());
    window.addEventListener('storage', refresh);
    window.addEventListener('lume-wishlist-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('lume-wishlist-updated', refresh);
    };
  }, []);
  return { slugs, toggle: (slug: string) => writeWishlist(slugs.includes(slug) ? slugs.filter((item) => item !== slug) : [...slugs, slug]) };
}

function addCartLine(productId: number, variantId: number | null, quantity = 1) {
  const lines = readCart();
  const existing = lines.find((line) => line.productId === productId && line.variantId === variantId);
  if (existing) existing.quantity = Math.min(20, existing.quantity + quantity);
  else lines.push({ productId, variantId, quantity: Math.min(20, quantity) });
  writeCart(lines);
}

function Brand() {
  return <Link href="/" className="brand-link" aria-label="Lumé home" data-testid="link-brand"><span className="brand-word">lumé</span><span className="brand-sub">BEAUTY & FASHION</span></Link>;
}

function Header() {
  const { isSignedIn, user } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [cartLines, setCartLines] = useState<CheckoutLineInput[]>(readCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [, setLocation] = useLocation();
  const cartCount = cartLines.reduce((count, line) => count + line.quantity, 0);
  useEffect(() => {
    const update = () => setCartLines(readCart());
    update();
    window.addEventListener('storage', update);
    window.addEventListener('lume-cart-updated', update);
    return () => { window.removeEventListener('storage', update); window.removeEventListener('lume-cart-updated', update); };
  }, []);
  const suggestions = searchTerm.trim()
    ? showcaseCards.filter((item) => `${item.name} ${item.categoryName} ${item.description}`.toLowerCase().includes(searchTerm.toLowerCase())).slice(0, 4)
    : [];
  return <>
    <div className="announcement"><span>Accra, with love</span><span className="announcement-dot" /><span>Beauty and style, thoughtfully chosen</span><Link href="/shop" data-testid="link-discover">Discover the edit <ArrowRight size={12} /></Link></div>
    <header className="site-header">
      <div className="header-main shell">
        <button className="icon-button mobile-only" aria-label="Open navigation" data-testid="button-menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <nav className={`header-nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          <div className="nav-mega">
            <Link href="/shop" data-testid="link-shop">Shop <ChevronDown size={12} /></Link>
            <div className="mega-menu">
              <div className="mega-links">{showcaseCategories.map((category) => <Link key={category.id} href={`/shop?category=${category.slug}`} onClick={() => setMenuOpen(false)}>{category.name}<ArrowUpRight size={12} /></Link>)}</div>
              <Link href="/about" className="mega-feature" onClick={() => setMenuOpen(false)}><img src="/images/lume-fashion.jpg" alt="" /><span><small>THE LUMÉ POINT OF VIEW</small><b>Beauty, with a little more soul.</b><i>Meet Lumé <ArrowRight size={13} /></i></span></Link>
            </div>
          </div>
          <Link href="/shop?category=makeup" onClick={() => setMenuOpen(false)} data-testid="link-beauty">Beauty</Link>
          <Link href="/shop?category=hair" onClick={() => setMenuOpen(false)} data-testid="link-hair">Hair & Wigs</Link>
          <Link href="/shop?category=dresses" onClick={() => setMenuOpen(false)} data-testid="link-fashion">Fashion</Link>
          <Link href="/shop?category=handbags" onClick={() => setMenuOpen(false)} data-testid="link-accessories">Accessories</Link>
          <Link href="/about" onClick={() => setMenuOpen(false)} data-testid="link-about">Our story</Link>
        </nav>
        <Brand />
        <div className="header-actions">
          <button className="icon-button" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)} data-testid="button-search"><Search size={19} /></button>
          {isSignedIn ? <Link className="icon-button user-mini" href="/account" aria-label={`Account for ${user?.firstName || 'you'}`} data-testid="link-account"><CircleUserRound size={19} /></Link> : <Link className="icon-button" href="/sign-in" aria-label="Sign in" data-testid="link-sign-in"><CircleUserRound size={19} /></Link>}
          <Link className="icon-button" href="/wishlist" aria-label="Your wishlist" data-testid="link-header-wishlist"><Heart size={18} /></Link>
          <button className="icon-button bag-button" onClick={() => setCartOpen(true)} aria-label={`Shopping bag, ${cartCount} items`} data-testid="button-open-cart"><ShoppingBag size={19} /><span>{cartCount}</span></button>
        </div>
      </div>
      {searchOpen && <div className="search-panel shell"><form className="header-search" onSubmit={(e) => { e.preventDefault(); setSearchOpen(false); setLocation(`/shop?query=${encodeURIComponent(searchTerm.trim())}`); }}><Search size={16} /><input name="q" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search the collection" aria-label="Search the collection" data-testid="input-header-search" autoFocus /><button type="button" onClick={() => { setSearchTerm(''); setSearchOpen(false); }} aria-label="Close search" data-testid="button-close-search"><X size={16} /></button></form>
        {suggestions.length > 0 && <div className="search-suggestions" role="listbox" aria-label="Search suggestions">{suggestions.map((item) => <Link key={item.id} href={`/product/${item.slug}`} onClick={() => setSearchOpen(false)} data-testid={`link-search-suggestion-${item.id}`}><img src={productImage(item)} alt="" /><span><small>{item.categoryName}</small><b>{item.name}</b></span><span>{money(item.priceGhs)}</span></Link>)}<button onClick={() => { setSearchOpen(false); setLocation(`/shop?query=${encodeURIComponent(searchTerm.trim())}`); }} data-testid="button-view-search-results">View all results <ArrowRight size={13} /></button></div>}
        {searchTerm && !suggestions.length && <div className="search-suggestions search-no-results">No pieces match yet. Try hair, dresses, or skincare.</div>}
      </div>}
    </header>
    <div className="preview-banner" role="note" data-testid="status-store-preview"><span>Store preview</span><i /> Sample catalogue · checkout and orders are not live</div>
    {cartOpen && <CartDrawer lines={cartLines} onClose={() => setCartOpen(false)} />}
  </>;
}

function CartDrawer({ lines, onClose }: { lines: CheckoutLineInput[]; onClose: () => void }) {
  const items = lines.map((line) => ({ line, product: showcaseCards.find((item) => item.id === line.productId) })).filter((item) => item.product);
  const subtotal = items.reduce((sum, item) => sum + (item.product?.priceGhs || 0) * item.line.quantity, 0);
  const setQuantity = (line: CheckoutLineInput, quantity: number) =>
    writeCart(lines.map((item) => item.productId === line.productId && item.variantId === line.variantId ? { ...item, quantity } : item).filter((item) => item.quantity > 0));
  return <div className="drawer-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }} role="presentation">
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your shopping bag">
      <div className="drawer-heading"><div><span className="eyebrow">Your Lumé</span><h2 className="serif">Your bag <i>({lines.reduce((count, line) => count + line.quantity, 0)})</i></h2></div><button className="icon-button" aria-label="Close shopping bag" onClick={onClose} data-testid="button-close-cart"><X size={18} /></button></div>
      {items.length ? <><div className="drawer-lines">{items.map(({ line, product }) => product && <article className="drawer-line" key={`${line.productId}-${line.variantId}`}><Link href={`/product/${product.slug}`} onClick={onClose}><img src={productImage(product)} alt={product.name} /></Link><div className="drawer-line-copy"><span className="product-category">{product.categoryName}</span><Link href={`/product/${product.slug}`} onClick={onClose}>{product.name}</Link><b>{money(product.priceGhs)}</b><div className="qty-control"><button onClick={() => setQuantity(line, line.quantity - 1)} aria-label={`Remove one ${product.name}`} data-testid={`button-drawer-minus-${product.id}`}>−</button><span>{line.quantity}</span><button onClick={() => setQuantity(line, line.quantity + 1)} aria-label={`Add one ${product.name}`} data-testid={`button-drawer-plus-${product.id}`}>+</button></div></div><button className="remove-line" aria-label={`Remove ${product.name} from bag`} onClick={() => setQuantity(line, 0)} data-testid={`button-drawer-remove-${product.id}`}><X size={14} /></button></article>)}</div><div className="drawer-footer"><div className="drawer-subtotal"><span>Preview subtotal</span><b>{money(subtotal)}</b></div><p>Sample catalogue pricing. No order or payment is created.</p><Link className="button-dark" href="/checkout" onClick={onClose} data-testid="link-drawer-checkout">Continue to checkout <ArrowRight size={15} /></Link></div></> : <div className="empty-page small drawer-empty"><ShoppingBag size={25} /><h3 className="serif">Your bag is waiting.</h3><p>Begin with something that feels like you.</p><Link className="button-dark" href="/shop" onClick={onClose} data-testid="link-drawer-shop">Explore the collection <ArrowRight size={15} /></Link></div>}
    </aside>
  </div>;
}
function Footer() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const subscribe = useSubscribeNewsletter();
  const submit = (e: FormEvent) => { e.preventDefault(); subscribe.mutate({ data: { email } }, { onSuccess: (res) => setMessage(res.message), onError: (err) => setMessage(errorMessage(err)) }); };
  return <footer className="site-footer">
    <div className="shell footer-top">
      <div className="footer-news"><span className="eyebrow">A note from Lumé</span><h2 className="serif">Good things,<br /><i>occasionally.</i></h2><p>New arrivals, thoughtful edits and a little beauty in your inbox.</p>
        <form className="newsletter-form" onSubmit={submit}><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Your email address" data-testid="input-newsletter-email" /><button disabled={subscribe.isPending} aria-label="Subscribe to newsletter" data-testid="button-newsletter-submit">{subscribe.isPending ? 'Joining…' : <ArrowRight size={18} />}</button></form>
        {message && <p className="form-note" role="status" data-testid="status-newsletter">{message}</p>}
      </div>
      <div className="footer-links"><div><b>Explore</b><Link href="/shop" data-testid="footer-shop">Shop all</Link><Link href="/shop?sort=newest" data-testid="footer-new">New arrivals</Link><Link href="/about" data-testid="footer-story">Our story</Link><Link href="/contact" data-testid="footer-contact">Contact</Link></div><div><b>Your Lumé</b><Link href="/account" data-testid="footer-account">My account</Link><Link href="/wishlist" data-testid="footer-wishlist">Wishlist</Link><Link href="/orders" data-testid="footer-orders">Orders</Link><Link href="/order-tracking" data-testid="footer-tracking">Track an order</Link></div><div><b>Visit & follow</b><p>Accra, Ghana<br />Monday – Saturday</p><a href="https://instagram.com" target="_blank" rel="noreferrer" data-testid="footer-instagram">Instagram <ArrowUpRight size={13} /></a></div></div>
    </div>
    <div className="shell footer-bottom"><Brand /><span>© Lumé Beauty & Fashion, Accra · Ghana</span><span>Made for your every day, and the days that matter.</span></div>
  </footer>;
}

function Frame({ children }: { children: ReactNode }) {
  return <><Header /><main>{children}</main><Footer /><a className="back-top" href="#top" aria-label="Back to top" data-testid="link-back-to-top"><ArrowDown size={15} /></a></>;
}

function SectionTitle({ eyebrow, title, detail, href = '/shop', linkText = 'View all' }: { eyebrow: string; title: string; detail?: string; href?: string; linkText?: string }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2 className="serif">{title}</h2>{detail && <p>{detail}</p>}</div><Link href={href} className="text-link" data-testid={`link-section-${eyebrow.toLowerCase().replaceAll(' ', '-')}`}>{linkText}<ArrowRight size={15} /></Link></div>;
}

function ProductCardView({ product, index = 0 }: { product: ProductCard; index?: number }) {
  const { slugs, toggle } = useLocalWishlist();
  const [quickOpen, setQuickOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const saved = slugs.includes(product.slug);
  const detail = showcaseProducts.find((item) => item.slug === product.slug);
  const firstVariantId = detail?.variants[0]?.id ?? null;
  const addToBag = () => {
    addCartLine(product.id, firstVariantId);
    setNotice('Added to your bag');
  };
  return <>
    <article className="product-card" data-testid={`card-product-${product.id}`} style={{ animationDelay: `${Math.min(index * 70, 350)}ms` }}>
      <div className="product-media">
        <Link href={`/product/${product.slug}`} className="product-image image-zoom" data-testid={`link-product-${product.id}`}>
          <img className="image-primary" src={productImage(product)} alt={product.name} loading="lazy" data-testid={`img-product-${product.id}`} />
          {product.images?.[1] && <img className="image-secondary" src={product.images[1]} alt="" loading="lazy" />}
          {product.badge && <span className={`product-badge badge-${product.badge}`}>{product.badge.replace('-', ' ')}</span>}
        </Link>
        <button className={`wishlist-heart ${saved ? 'is-saved' : ''}`} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} onClick={() => toggle(product.slug)} data-testid={`button-wishlist-${product.id}`}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
        <button className="product-quick" onClick={() => setQuickOpen(true)} data-testid={`button-quick-view-${product.id}`}>Quick view <ArrowUpRight size={14} /></button>
      </div>
      <div className="product-meta"><div><span className="product-category">{product.categoryName}</span><Link href={`/product/${product.slug}`} className="product-name" data-testid={`text-product-name-${product.id}`}>{product.name}</Link></div><span className="product-price">{product.compareAtPriceGhs && <del>{money(product.compareAtPriceGhs)}</del>}{money(product.priceGhs)}</span></div>
      <div className="product-swatches" aria-label={`Available options for ${product.name}`}>{product.colors.slice(0, 4).map((color, colorIndex) => <span key={color} className={`swatch swatch-${colorIndex + 1}`} title={color} />)}{product.sizes.length > 0 && <span className="product-size-note">{product.sizes.length === 1 ? product.sizes[0] : `${product.sizes.length} options`}</span>}</div>
      {product.reviewCount > 0 ? <div className="product-rating"><Star size={12} fill="currentColor" /> {product.rating.toFixed(1)} <span>({product.reviewCount})</span></div> : <div className="product-rating no-reviews">A new piece in the edit</div>}
      {notice && <span className="product-added" role="status" data-testid={`status-added-${product.id}`}>{notice}</span>}
    </article>
    {quickOpen && detail && <div className="quick-view-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setQuickOpen(false); }}>
      <section className="quick-view" role="dialog" aria-modal="true" aria-label={`Quick view: ${product.name}`}>
        <button className="quick-close icon-button" aria-label="Close quick view" onClick={() => setQuickOpen(false)} data-testid="button-close-quick-view"><X size={19} /></button>
        <img src={productImage(product)} alt={product.name} />
        <div className="quick-view-copy"><span className="eyebrow">{product.categoryName}</span><h2 className="serif">{product.name}</h2><p className="quick-price">{money(product.priceGhs)} {product.compareAtPriceGhs && <del>{money(product.compareAtPriceGhs)}</del>}</p><p>{product.description}</p><div className="quick-options">{[...product.colors, ...product.sizes].slice(0, 5).map((option) => <span key={option}>{option}</span>)}</div><button className="button-dark" onClick={() => { addToBag(); setQuickOpen(false); }} data-testid={`button-quick-add-${product.id}`}>Add to bag <ShoppingBag size={15} /></button><Link href={`/product/${product.slug}`} onClick={() => setQuickOpen(false)} className="text-link" data-testid={`link-quick-detail-${product.id}`}>View full details <ArrowRight size={14} /></Link></div>
      </section>
    </div>}
  </>;
}

function ProductRow({ items, loading, error, empty = 'We are preparing this edit.' }: { items?: ProductCard[]; loading?: boolean; error?: unknown; empty?: string }) {
  if (loading) return <div className="product-grid">{[1, 2, 3, 4].map((i) => <div className="product-skeleton" key={i}><div /><span /><span /></div>)}</div>;
  if (error) return <div className="notice error-notice" role="alert" data-testid="status-product-error">{errorMessage(error)} <button onClick={() => window.location.reload()} data-testid="button-retry-products">Try again</button></div>;
  if (!items?.length) return <div className="empty-inline" data-testid="status-product-empty"><Sparkles size={18} />{empty}</div>;
  return <div className="product-grid">{items.map((p, i) => <ProductCardView product={p} index={i} key={p.id} />)}</div>;
}

function HomePage() {
  const home = useGetHome({ query: { enabled: !showcaseMode, queryKey: getGetHomeQueryKey() } });
  const categories = useListCategories({ query: { enabled: !showcaseMode, queryKey: getListCategoriesQueryKey() } });
  const homeContent = showcaseMode ? showcaseHome : home.data;
  const categoryContent = showcaseMode ? showcaseCategories : categories.data;
  const arrivals = homeContent?.newArrivals;
  const bestSellers = homeContent?.bestSellers;
  const trending = homeContent?.trending;
  const banner = homeContent?.banners?.find((b) => b.active);
  const [recent] = useState<ProductCard[]>(() => { try { return JSON.parse(localStorage.getItem('lume-recent') || '[]') as ProductCard[]; } catch { return []; } });
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('[data-scroll-reveal]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((target) => target.dataset.visible = 'true');
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        (entry.target as HTMLElement).dataset.visible = 'true';
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return <div id="top">
    <section className="hero shell">
      <div className="hero-copy"><span className="eyebrow reveal">A considered edit · Accra, Ghana</span><h1 className="serif reveal-delay">For the art<br />of <i>becoming.</i></h1><p className="hero-description reveal-late">{banner?.subtitle || 'Beauty, fashion and the small details that make a woman feel entirely herself.'}</p><div className="hero-links reveal-late"><Link className="button-dark" href={banner?.ctaHref || '/shop'} data-testid="button-hero-shop">{banner?.ctaLabel || 'Explore the collection'}<ArrowRight size={15} /></Link><Link className="text-link" href="/about" data-testid="button-hero-story">Our point of view <ArrowUpRight size={14} /></Link></div><div className="hero-note"><span className="gold-line" /> Thoughtfully chosen. Beautifully yours.</div></div>
      <div className="hero-art" onPointerMove={(event) => { if (event.pointerType !== 'mouse') return; const bounds = event.currentTarget.getBoundingClientRect(); setTilt({ x: ((event.clientY - bounds.top) / bounds.height - 0.5) * -3, y: ((event.clientX - bounds.left) / bounds.width - 0.5) * 4 }); }} onPointerLeave={() => setTilt({ x: 0, y: 0 })}><div className="hero-halo" /><div className="hero-image image-zoom" style={{ transform: `perspective(1100px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}><img src={banner?.imageUrl || '/lume-editorial-hero.jpg'} alt="Lumé editorial portrait from Accra" fetchPriority="high" /></div><div className="hero-float-product hero-float-left"><img src="/images/lume-skincare.jpg" alt="" /><span>THE SKIN EDIT</span></div><div className="hero-float-product hero-float-right"><img src="/images/lume-fragrance.jpg" alt="" /><span>AFTER HOURS</span></div><div className="hero-stamp float-slow"><span>THE LUMÉ</span><b>EDIT</b><i>EST. IN ACCRA</i></div><div className="hero-caption"><span className="eyebrow">{banner?.eyebrow || 'The Lumé woman'}</span><span>01 / 04</span></div></div>
    </section>
    <div className="promise-strip"><span><Truck size={16} /> Made in Ghana, for everywhere</span><i /><span><Sparkles size={16} /> Curated, never crowded</span><i /><span><Heart size={16} /> A little joy, every day</span></div>
    <section className="shell collection-section" data-scroll-reveal><SectionTitle eyebrow="Find your feeling" title="The collections" detail="A beautiful place to begin." /><div className="collection-grid">{(categoryContent || []).slice(0, 8).map((cat, i) => <Link href={`/shop?category=${cat.slug}`} className={`collection-tile tile-${i + 1}`} key={cat.id} data-testid={`card-category-${cat.id}`}><img src={cat.imageUrl || categoryImageFor(cat.slug)} alt={`${cat.name} collection`} loading="lazy" /><div className="collection-overlay" /><div className="collection-label"><span className="eyebrow">0{i + 1} / {String(cat.productCount).padStart(2, '0')} PIECES</span><h3 className="serif">{cat.name}</h3><span className="collection-arrow"><ArrowUpRight size={17} /></span></div></Link>)}</div>{!showcaseMode && categories.isLoading && <div className="empty-inline"><span className="skeleton-line" />Finding your collections…</div>}{!showcaseMode && categories.isError && <div className="notice" data-testid="status-categories-error">Collections could not load. <button onClick={() => categories.refetch()} data-testid="button-retry-categories">Try again</button></div>}</section>
    <section className="editorial-band"><div className="editorial-image"><img src="/lume-hair-editorial.jpg" alt="Lumé hair and beauty still life" loading="lazy" /></div><div className="editorial-copy"><span className="eyebrow">The Lumé hair edit</span><h2 className="serif">Your crown.<br /><i>Your terms.</i></h2><p>Beautiful hair should feel like yours from the very first wear. Explore our hand-selected collection of human hair and wigs, chosen for their natural movement and lasting quality.</p><Link href="/shop?category=hair" className="text-link" data-testid="link-editorial-hair">Discover hair & wigs <ArrowRight size={15} /></Link><span className="editorial-index">A GOOD HAIR DAY, EVERY DAY · 01</span></div></section>
    <section className="shell product-section" data-scroll-reveal><SectionTitle eyebrow="Just arrived" title="New, and already lovely" detail="The latest pieces to find their way to Lumé." linkText="Explore new pieces" href="/shop?sort=newest" /><ProductRow items={arrivals} loading={!showcaseMode && home.isLoading} error={!showcaseMode ? home.error : undefined} /></section>
    <section className="best-seller-section" data-scroll-reveal><div className="shell"><SectionTitle eyebrow="The Lumé edit" title="A few lovely things" detail="A thoughtful place to find your next favourite." /><ProductRow items={bestSellers} loading={!showcaseMode && home.isLoading} error={!showcaseMode ? home.error : undefined} /></div></section>
    <section className="trend-section shell" data-scroll-reveal><div className="trend-copy"><span className="eyebrow">A little ahead of the moment</span><h2 className="serif">In good<br /><i>company.</i></h2><p>Discover the pieces our community is reaching for now — and the feeling they leave behind.</p><Link className="text-link" href="/shop?sort=popular" data-testid="link-trending">See what’s trending <ArrowRight size={15} /></Link></div><div className="trend-products"><ProductRow items={trending?.slice(0, 2)} loading={!showcaseMode && home.isLoading} error={!showcaseMode ? home.error : undefined} /></div></section>
    <section className="offer-band"><div className="offer-image"><img src="/lume-fashion-editorial.jpg" alt="Fashion in the Accra sun" loading="lazy" /></div><div className="offer-panel"><span className="eyebrow">The good things, for less</span><h2 className="serif">A softer kind<br />of <i>splurge.</i></h2><p>Find your next favourite in our considered selection of special offers.</p><Link href="/shop?sort=price_low" className="button-dark" data-testid="button-offers">Shop the offers <ArrowRight size={15} /></Link></div></section>
    <section className="lookbook shell"><div className="lookbook-heading"><span className="eyebrow">The Lumé lookbook · No. 01</span><h2 className="serif">A life, <i>well dressed.</i></h2><p>Inspired by the beautiful everyday. Made for wherever it takes you.</p></div><div className="lookbook-grid"><figure className="lookbook-large"><img src="/lume-fashion-editorial.jpg" alt="Lumé lookbook, a sunlit Accra afternoon" loading="lazy" /><figcaption><span>THE ACCRA AFTERNOON</span><Link href="/shop?category=dresses" data-testid="link-lookbook-dresses">Shop the look <ArrowUpRight size={14} /></Link></figcaption></figure><div className="lookbook-aside"><img src="/lume-editorial-hero.jpg" alt="A Lumé beauty look in warm light" loading="lazy" /><div><span className="eyebrow">From the journal</span><p>How to wear the things that feel like you.</p><Link href="/about" data-testid="link-journal">Read the story <ArrowRight size={14} /></Link></div></div></div></section>
    <section className="testimonial-section"><div className="shell testimonial-content"><span className="eyebrow">{homeContent?.testimonials?.length ? 'Notes from our community' : 'A note from our studio'}</span><div className="quote-mark">“</div>{homeContent?.testimonials?.length ? <><blockquote className="serif">“{homeContent.testimonials[0].quote}”</blockquote><div className="quote-author"><span>{homeContent.testimonials[0].customerName}</span><i />{homeContent.testimonials[0].city}</div><div className="stars" aria-label={`${homeContent.testimonials[0].rating} stars`}>{Array.from({ length: homeContent.testimonials[0].rating }, (_, i) => <Star key={i} />)}</div></> : <><blockquote className="serif">“The best things are the ones that make you feel more like yourself.”</blockquote><span className="quote-author">Lumé, Accra</span></>}</div></section>
    <section className="social-section shell"><div className="social-heading"><div><span className="eyebrow">A little Lumé in real life</span><h2 className="serif">Seen on <i>you.</i></h2></div><a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-link" data-testid="link-social-instagram"><Instagram size={15} /> @lume.beauty</a></div><div className="social-grid">{['/lume-editorial-hero.jpg', '/lume-fashion-editorial.jpg', '/lume-hair-editorial.jpg', '/lume-editorial-hero.jpg', '/lume-fashion-editorial.jpg'].map((img, i) => <a key={i} href="https://instagram.com" target="_blank" rel="noreferrer" aria-label={`Open Lumé community photo ${i + 1}`} data-testid={`link-social-image-${i + 1}`}><img src={img} alt={`Lumé community style ${i + 1}`} loading="lazy" /><span><Instagram size={17} /></span></a>)}</div></section>
    {recent.length > 0 && <section className="shell product-section recently"><SectionTitle eyebrow="Still on your mind" title="Recently viewed" /><ProductRow items={recent} /></section>}
  </div>;
}

function ShopPage() {
  const params = new URLSearchParams(window.location.search);
  const [query, setQuery] = useState(params.get('query') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [sort, setSort] = useState(params.get('sort') || 'popular');
  const [maxPrice, setMaxPrice] = useState('');
  const categories = useListCategories();
  const filters = useMemo(() => ({ query: query || undefined, category: category || undefined, maxPrice: maxPrice ? Number(maxPrice) : undefined, sort: sort as 'popular' | 'price_low' | 'price_high' | 'newest' | 'rating', page: 1, pageSize: 24 }), [query, category, maxPrice, sort]);
  const products = useListProducts(filters);
  return <div className="shell page-shell"><div className="page-intro"><span className="eyebrow">The Lumé collection</span><h1 className="serif">Shop, with <i>feeling.</i></h1><p>Find the pieces that feel like they were always yours.</p></div><div className="shop-toolbar"><label className="search-field"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the collection" data-testid="input-shop-search" /><button onClick={() => setQuery('')} aria-label="Clear search" data-testid="button-clear-search"><X size={15} /></button></label><div className="filter-control"><SlidersHorizontal size={15} /><select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" data-testid="select-shop-category"><option value="">All collections</option>{categories.data?.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}</select><ChevronDown size={14} /></div><div className="filter-control"><span>Up to GH₵</span><input type="number" min="0" placeholder="Any price" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} aria-label="Maximum price in Ghana cedis" data-testid="input-shop-max-price" /></div><div className="filter-control"><select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" data-testid="select-shop-sort"><option value="popular">Most loved</option><option value="newest">Just arrived</option><option value="price_low">Price: low to high</option><option value="price_high">Price: high to low</option><option value="rating">Top rated</option></select><ChevronDown size={14} /></div></div><div className="results-label"><span>{products.data?.total ?? '—'} pieces</span><span>Thoughtfully chosen, always.</span></div><ProductRow items={products.data?.items} loading={products.isLoading} error={products.error} empty="No pieces found just yet. Try a different search." />{products.data && products.data.total > products.data.pageSize && <div className="pagination"><button disabled={products.data.page <= 1} onClick={() => {}} aria-label="Previous page" data-testid="button-shop-prev"><ChevronLeft /></button><span>Page {products.data.page}</span><button disabled={products.data.items.length < products.data.pageSize} onClick={() => {}} aria-label="Next page" data-testid="button-shop-next"><ChevronRight /></button></div>}</div>;
}

function ProductPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const product = useGetProduct(slug);
  const [activeImage, setActiveImage] = useState(0);
  const [variantId, setVariantId] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const [review, setReview] = useState<ReviewInput>({ productId: 0, rating: 5, body: '' });
  const [notice, setNotice] = useState('');
  const reviewAction = useCreateReview();
  const save = useAddWishlistItem();
  const addToCart = () => {
    if (!product.data) return;
    const lines = JSON.parse(localStorage.getItem('lume-cart') || '[]') as CheckoutLineInput[];
    const found = lines.find((line) => line.productId === product.data?.id && line.variantId === variantId);
    if (found) found.quantity += 1;
    else lines.push({ productId: product.data.id, variantId, quantity: 1 });
    localStorage.setItem('lume-cart', JSON.stringify(lines));
    window.dispatchEvent(new Event('lume-cart-updated'));
    setNotice('Added to your bag.');
  };
  useEffect(() => {
    if (!product.data) return;
    setReview((prev) => ({ ...prev, productId: product.data!.id }));
    const recents = JSON.parse(localStorage.getItem('lume-recent') || '[]') as ProductCard[];
    localStorage.setItem('lume-recent', JSON.stringify([product.data, ...recents.filter((p) => p.id !== product.data!.id)].slice(0, 4)));
  }, [product.data]);
  if (product.isLoading) return <div className="shell page-shell"><div className="product-detail-skeleton" /></div>;
  if (product.isError || !product.data) return <div className="shell page-shell"><div className="empty-page"><span className="eyebrow">A little detour</span><h1 className="serif">We can’t find that piece.</h1><Link className="button-dark" href="/shop" data-testid="link-product-not-found">Back to the collection <ArrowLeft size={15} /></Link></div></div>;
  const p = product.data;
  const submitReview = (e: FormEvent) => { e.preventDefault(); reviewAction.mutate({ data: review }, { onSuccess: (res) => setNotice(res.message), onError: (err) => setNotice(errorMessage(err)) }); };
  return <div className="shell product-detail page-shell"><div className="detail-gallery"><div className={`detail-main-image ${zoom ? 'zoomed' : ''}`} onClick={() => setZoom(!zoom)} role="button" tabIndex={0} aria-label="Zoom product image" onKeyDown={(e) => { if (e.key === 'Enter') setZoom(!zoom); }} data-testid="button-product-zoom"><img src={p.images?.[activeImage] || productImage(p)} alt={p.name} /></div><div className="detail-thumbs">{(p.images?.length ? p.images : [productImage(p)]).map((img, i) => <button key={img + i} className={i === activeImage ? 'active' : ''} onClick={() => setActiveImage(i)} aria-label={`View image ${i + 1}`} data-testid={`button-product-image-${i + 1}`}><img src={img} alt="" /></button>)}</div></div><div className="detail-copy"><span className="eyebrow">{p.categoryName}</span><h1 className="serif">{p.name}</h1><div className="detail-rating"><Star size={14} fill="currentColor" /> {p.rating.toFixed(1)} <span>({p.reviewCount} reviews)</span></div><p className="detail-price">{money(p.priceGhs)}{p.compareAtPriceGhs && <del>{money(p.compareAtPriceGhs)}</del>}</p><p className="detail-description">{p.description}</p><div className="variant-group"><span className="eyebrow">Choose your finish</span><div className="variant-chips">{p.variants.map((v) => <button key={v.id} className={variantId === v.id ? 'selected' : ''} onClick={() => setVariantId(v.id)} data-testid={`button-variant-${v.id}`}>{v.color || v.size || v.sku}</button>)}</div></div><div className="detail-actions"><button className="button-dark" onClick={addToCart} data-testid="button-add-to-bag">Add to bag <ShoppingBag size={15} /></button><button className="button-outline" onClick={() => save.mutate({ data: { productSlug: p.slug } }, { onSuccess: () => setNotice('Saved to your wishlist.'), onError: (err) => setNotice(errorMessage(err)) })} data-testid="button-product-save"><Heart size={16} /> Save</button></div>{notice && <div role="status" className="form-note" data-testid="status-product-action">{notice}</div>}<div className="delivery-note"><Truck size={16} /><span>Delivered with care across Ghana.<br /><Link href="/contact" data-testid="link-delivery-info">Ask us about your delivery</Link></span></div><details className="product-details"><summary>Details & care <ChevronDown size={15} /></summary><p>{p.details}</p>{p.ingredients && <p>{p.ingredients}</p>}</details><details className="product-details"><summary>Reviews ({p.reviews.length}) <ChevronDown size={15} /></summary><div className="reviews-list">{p.reviews.length ? p.reviews.filter((r) => r.status === 'approved').map((r) => <blockquote key={r.id}><span>{'★'.repeat(r.rating)}</span><p>{r.body}</p><cite>{r.customerName}</cite></blockquote>) : <p>Be the first to leave a note about this piece.</p>}</div><form className="review-form" onSubmit={submitReview}><label>Your rating<select value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })} data-testid="select-review-rating"><option value="5">5 — Loved it</option><option value="4">4 — Lovely</option><option value="3">3 — Good</option><option value="2">2 — Not quite</option><option value="1">1 — Disappointed</option></select></label><textarea required minLength={8} maxLength={1200} placeholder="Share a thoughtful note (8–1200 characters)" value={review.body} onChange={(e) => setReview({ ...review, body: e.target.value })} data-testid="input-review-body" /><button className="button-dark" disabled={reviewAction.isPending} data-testid="button-submit-review">{reviewAction.isPending ? 'Sending…' : 'Submit a review'}</button></form></details></div><section className="related-section"><SectionTitle eyebrow="Keep exploring" title="You may also love" /><ProductRow items={p.relatedProducts} empty="More beautiful things, coming soon." /></section></div>;
}

function WishlistPage() {
  const list = useListWishlist();
  const remove = useRemoveWishlistItem();
  const query = useQueryClient();
  if (list.isError) return <div className="shell empty-page page-shell"><span className="eyebrow">Your Lumé</span><h1 className="serif">A little more personal.</h1><p>Sign in to keep your wishlist close.</p><Link className="button-dark" href="/sign-in" data-testid="link-wishlist-sign-in">Sign in to your account <ArrowRight size={15} /></Link><p className="notice" role="status" data-testid="status-wishlist-error">{errorMessage(list.error)}</p></div>;
  return <div className="shell page-shell"><div className="page-intro"><span className="eyebrow">Saved for later</span><h1 className="serif">Your <i>wishlist.</i></h1><p>The things you want to keep close.</p></div>{list.isLoading ? <div className="product-grid">{[1, 2, 3].map((i) => <div className="product-skeleton" key={i}><div /></div>)}</div> : list.data?.length ? <><div className="wishlist-tools"><span>{list.data.length} pieces saved</span></div><div className="product-grid">{list.data.map((p, i) => <div className="wishlist-item" key={p.id}><ProductCardView product={p} index={i} /><button className="text-link" onClick={() => remove.mutate({ productSlug: p.slug }, { onSuccess: () => query.invalidateQueries({ queryKey: getListWishlistQueryKey() }) })} data-testid={`button-remove-wishlist-${p.id}`}>Remove from wishlist <X size={13} /></button></div>)}</div></> : <div className="empty-page small"><Heart size={25} /><h2 className="serif">Nothing saved, yet.</h2><p>When something feels like you, tap the heart to keep it here.</p><Link className="text-link" href="/shop" data-testid="link-wishlist-shop">Explore the collection <ArrowRight size={14} /></Link></div>}</div>;
}

function CheckoutPage() {
  const [lines, setLines] = useState<CheckoutLineInput[]>(() => JSON.parse(localStorage.getItem('lume-cart') || '[]'));
  const [quote, setQuote] = useState<CheckoutQuoteInput>({ items: lines, region: '', discountCode: null });
  const [address, setAddress] = useState<CheckoutAddress>({ firstName: '', lastName: '', email: '', phone: '+233', region: '', city: '', streetAddress: '', landmark: null });
  const quoteAction = useGetCheckoutQuote();
  const status = useGetCheckoutStatus();
  const zones = useListDeliveryZones();
  const initCheckout = useInitializeCheckout();
  const products = useListProducts({ pageSize: 48 });
  const refreshLines = (next: CheckoutLineInput[]) => { setLines(next); localStorage.setItem('lume-cart', JSON.stringify(next)); window.dispatchEvent(new Event('lume-cart-updated')); };
  const updateQty = (line: CheckoutLineInput, qty: number) => refreshLines(lines.map((l) => l.productId === line.productId && l.variantId === line.variantId ? { ...l, quantity: qty } : l).filter((l) => l.quantity > 0));
  useEffect(() => { setQuote((prev) => ({ ...prev, items: lines, region: address.region })); }, [lines, address.region]);
  const getQuote = () => quoteAction.mutate({ data: { ...quote, items: lines, region: address.region } });
  const checkout = (e: FormEvent) => {
    e.preventDefault();
    if (!lines.length || !status.data?.onlinePaymentsEnabled) return;
    initCheckout.mutate({ data: { items: lines, delivery: address, discountCode: quote.discountCode, paymentMethod: 'mobile_money' } as any }, { onError: (err) => { /* the server must remain authoritative for payment availability */ console.error(err); } });
  };
  const regionOptions = zones.data?.filter((zone) => zone.active).map((zone) => zone.region) || [];
  const cartProducts = lines.map((line) => ({ line, product: products.data?.items.find((item) => item.id === line.productId) })).filter((item) => item.product);
  return <div className="shell page-shell"><div className="page-intro"><span className="eyebrow">A considered checkout</span><h1 className="serif">Almost <i>yours.</i></h1><p>Tell us where to bring your Lumé pieces.</p></div>{!lines.length ? <div className="empty-page small"><ShoppingBag size={26} /><h2 className="serif">Your bag is waiting.</h2><p>Begin with something that feels like you.</p><Link href="/shop" className="button-dark" data-testid="link-empty-cart-shop">Explore the collection <ArrowRight size={15} /></Link></div> : <div className="checkout-layout"><form className="checkout-form" onSubmit={checkout}><section><h2 className="serif">01 <i>Delivery details</i></h2><div className="form-grid"><Field label="First name" value={address.firstName} set={(v) => setAddress({ ...address, firstName: v })} id="checkout-first-name" required /><Field label="Last name" value={address.lastName} set={(v) => setAddress({ ...address, lastName: v })} id="checkout-last-name" required /><Field label="Email address" type="email" value={address.email} set={(v) => setAddress({ ...address, email: v })} id="checkout-email" required /><Field label="Phone (+233, 9 digits)" value={address.phone} set={(v) => setAddress({ ...address, phone: v.startsWith('+233') ? v : `+233${v.replace(/\\D/g, '')}` })} id="checkout-phone" required pattern="\\+233[0-9]{9}" /><label className="field full">Region<select required value={address.region} onChange={(e) => { setAddress({ ...address, region: e.target.value, city: '' }); setQuote({ ...quote, region: e.target.value }); }} data-testid="select-checkout-region"><option value="">Choose your region</option>{regionOptions.map((r) => <option key={r}>{r}</option>)}</select></label><Field label="City or town" value={address.city} set={(v) => setAddress({ ...address, city: v })} id="checkout-city" required /><Field label="Street address" value={address.streetAddress} set={(v) => setAddress({ ...address, streetAddress: v })} id="checkout-street" required /><Field label="Landmark (optional)" value={address.landmark || ''} set={(v) => setAddress({ ...address, landmark: v || null })} id="checkout-landmark" /></div></section><section><h2 className="serif">02 <i>Payment</i></h2><div className="payment-unavailable" role="status" data-testid="status-payment-ready"><span className="payment-icon"><Package size={18} /></span><div><b>Online payment is not available yet</b><p>{status.data?.message || 'We are not accepting online payments right now. Your order will not be placed.'}</p></div></div><p className="small-copy">We’ll let you know as soon as secure checkout is ready. No payment will be taken and no order will be created here.</p></section></form><aside className="order-summary"><h2 className="serif">Your bag <i>({lines.reduce((n, l) => n + l.quantity, 0)})</i></h2><div className="bag-lines">{cartProducts.map(({ line, product }) => product && <div className="bag-line" key={`${line.productId}-${line.variantId}`}><img src={productImage(product)} alt="" /><div><b>{product.name}</b><span>{money(product.priceGhs)}</span><div className="qty-control"><button onClick={() => updateQty(line, line.quantity - 1)} aria-label="Decrease quantity" data-testid={`button-qty-minus-${line.productId}`}>−</button><span>{line.quantity}</span><button onClick={() => updateQty(line, line.quantity + 1)} aria-label="Increase quantity" data-testid={`button-qty-plus-${line.productId}`}>+</button></div></div><button className="remove-line" onClick={() => updateQty(line, 0)} aria-label={`Remove ${product.name}`} data-testid={`button-remove-cart-${line.productId}`}><X size={14} /></button></div>)}</div>{products.isError && <p className="notice" data-testid="status-cart-load-error">Bag details could not load. {errorMessage(products.error)}</p>}<label className="field">Discount code<div className="discount-row"><input value={quote.discountCode || ''} onChange={(e) => setQuote({ ...quote, discountCode: e.target.value || null })} placeholder="If you have one" data-testid="input-discount-code" /><button type="button" onClick={getQuote} disabled={quoteAction.isPending} data-testid="button-apply-discount">{quoteAction.isPending ? 'Checking…' : 'Apply'}</button></div></label><button type="button" className="quote-button" onClick={getQuote} disabled={quoteAction.isPending || !address.region} data-testid="button-get-delivery-quote">{quoteAction.isPending ? 'Calculating…' : 'Calculate delivery & total'} <ArrowRight size={15} /></button>{quoteAction.isError && <p className="notice" role="alert" data-testid="status-quote-error">{errorMessage(quoteAction.error)}</p>}{quoteAction.data && <div className="summary-totals" data-testid="status-checkout-quote"><div><span>Subtotal</span><b>{money(quoteAction.data.subtotalGhs)}</b></div><div><span>Discount</span><b>− {money(quoteAction.data.discountGhs)}</b></div><div><span>Delivery</span><b>{money(quoteAction.data.deliveryFeeGhs)}</b></div><div className="total"><span>Total</span><b>{money(quoteAction.data.totalGhs)}</b></div><p>{quoteAction.data.note || 'Quote only — checkout is not available yet.'}</p></div>}<button type="submit" form="checkout-form" className="button-dark checkout-submit" disabled={!status.data?.onlinePaymentsEnabled || initCheckout.isPending} onClick={checkout} data-testid="button-place-order">{initCheckout.isPending ? 'Preparing…' : status.data?.onlinePaymentsEnabled ? 'Continue to secure payment' : 'Online payment unavailable'} <ArrowRight size={15} /></button>{initCheckout.isError && <p className="notice" role="alert" data-testid="status-checkout-error">{errorMessage(initCheckout.error)}</p>}<p className="checkout-trust">Your details are handled with care. No payment will be collected until secure payment is available.</p></aside></div>}</div>;
}

function Field({ label, value, set, id, type = 'text', required = false, pattern }: { label: string; value: string; set: (v: string) => void; id: string; type?: string; required?: boolean; pattern?: string }) {
  return <label className="field">{label}<input type={type} required={required} pattern={pattern} value={value} onChange={(e) => set(e.target.value)} data-testid={`input-${id}`} /></label>;
}

function AccountPage() {
  const account = useGetAccount();
  const { user, isSignedIn } = useUser();
  if (!isSignedIn) return <div className="shell page-shell empty-page"><span className="eyebrow">Your Lumé</span><h1 className="serif">Good to see <i>you.</i></h1><p>Sign in to see your details, orders and saved pieces.</p><Link className="button-dark" href="/sign-in" data-testid="link-account-sign-in">Sign in <ArrowRight size={15} /></Link><Link className="text-link" href="/sign-up" data-testid="link-account-sign-up">Create an account</Link></div>;
  if (account.isLoading) return <div className="shell page-shell"><div className="product-detail-skeleton" /></div>;
  if (account.isError) return <div className="shell page-shell"><div className="notice error-notice" data-testid="status-account-error">{errorMessage(account.error)}</div></div>;
  return <div className="shell page-shell"><div className="page-intro"><span className="eyebrow">Your Lumé</span><h1 className="serif">Good to see <i>{account.data?.name || user?.firstName || 'you'}.</i></h1><p>Your own little corner of Lumé.</p></div><div className="account-grid"><div className="account-card"><span className="eyebrow">Your details</span><h2 className="serif">{account.data?.name}</h2><p>{account.data?.email}</p><p>{account.data?.phone || 'Add your phone at checkout'}</p></div><div className="account-card"><span className="eyebrow">The good things</span><h2 className="serif">{account.data?.ordersCount} <i>orders</i></h2><p>Total spent · {money(account.data?.totalSpentGhs)}</p></div><Link className="account-card account-link" href="/orders" data-testid="link-account-orders"><span className="eyebrow">At your door</span><h2 className="serif">Your orders <ArrowUpRight size={16} /></h2><p>See what’s on its way.</p></Link><Link className="account-card account-link" href="/wishlist" data-testid="link-account-wishlist"><span className="eyebrow">Saved with love</span><h2 className="serif">Your wishlist <ArrowUpRight size={16} /></h2><p>The things you want to keep close.</p></Link></div></div>;
}

function OrdersPage() {
  const { isSignedIn } = useUser();
  const orders = useListAccountOrders();
  if (!isSignedIn) return <div className="shell page-shell empty-page"><h1 className="serif">Your orders, <i>in one place.</i></h1><p>Sign in to see your Lumé orders.</p><Link className="button-dark" href="/sign-in" data-testid="link-orders-sign-in">Sign in <ArrowRight size={15} /></Link></div>;
  return <div className="shell page-shell"><div className="page-intro"><span className="eyebrow">The details, taken care of</span><h1 className="serif">Your <i>orders.</i></h1></div>{orders.isLoading ? <div className="skeleton-line" /> : orders.isError ? <div className="notice" role="alert" data-testid="status-orders-error">{errorMessage(orders.error)}</div> : orders.data?.length ? <div className="table-wrap"><table><thead><tr><th>Order</th><th>Placed</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead><tbody>{orders.data.map((o) => <tr key={o.id} data-testid={`row-order-${o.id}`}><td>{o.orderNumber}</td><td>{new Date(o.createdAt).toLocaleDateString()}</td><td><span className={`status-pill status-${o.status}`}>{o.status}</span></td><td>{o.paymentStatus}</td><td>{money(o.totalGhs)}</td></tr>)}</tbody></table></div> : <div className="empty-page small"><Package size={24} /><h2 className="serif">No orders, just yet.</h2><p>When you find your first piece, we’ll take it from there.</p><Link className="text-link" href="/shop" data-testid="link-orders-shop">Explore the collection <ArrowRight size={15} /></Link></div>}</div>;
}

function TrackingPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('+233');
  const [params, setParams] = useState<{ orderNumber: string; phone: string } | null>(null);
  const tracking = useTrackOrder(params || { orderNumber: '', phone: '' }, { query: { enabled: Boolean(params), queryKey: ['trackOrder', params] } });
  const submit = (e: FormEvent) => { e.preventDefault(); setParams({ orderNumber, phone }); };
  return <div className="shell page-shell tracking-page"><div className="page-intro"><span className="eyebrow">Every detail, considered</span><h1 className="serif">Where is your <i>Lumé?</i></h1><p>Enter your order number and the phone number used at checkout.</p></div><form className="track-form" onSubmit={submit}><Field label="Order number" value={orderNumber} set={setOrderNumber} id="tracking-order" required /><Field label="Phone number (+233)" value={phone} set={setPhone} id="tracking-phone" required pattern="\\+233[0-9]{9}" /><button className="button-dark" data-testid="button-track-order">Find my order <ArrowRight size={15} /></button></form>{tracking.isLoading && <div className="notice">Finding your order…</div>}{tracking.isError && <div className="notice error-notice" role="alert" data-testid="status-tracking-error">{errorMessage(tracking.error)}</div>}{tracking.data && <div className="tracking-result" data-testid="status-tracking-result"><span className="eyebrow">{tracking.data.orderNumber}</span><h2 className="serif">Your order is <i>{tracking.data.status}.</i></h2><p>Payment · {tracking.data.paymentStatus}</p><small>Updated {new Date(tracking.data.updatedAt).toLocaleString()}</small></div>}</div>;
}

function StoryPage({ contact = false }: { contact?: boolean }) {
  return <div className="story-page"><div className="story-hero shell"><span className="eyebrow">{contact ? 'We’re right here' : 'A point of view, from Accra'}</span><h1 className="serif">{contact ? <>A conversation<br /><i>starts here.</i></> : <>Beauty, with<br /><i>a little more soul.</i></>}</h1><p>{contact ? 'Questions about a piece, a delivery or what might feel right? We’d love to hear from you.' : 'Lumé is a beauty and fashion house for women who know that how you feel in a thing matters as much as how it looks.'}</p></div><div className="story-photo"><img src={contact ? '/lume-editorial-hero.jpg' : '/lume-fashion-editorial.jpg'} alt={contact ? 'A Lumé editorial portrait' : 'A woman walking through an Accra courtyard'} /></div><div className="story-copy shell"><div><span className="eyebrow">{contact ? 'A note, a question, a hello' : 'The Lumé feeling'}</span><h2 className="serif">{contact ? 'Thoughtful answers, from real people.' : 'Not more. Just more you.'}</h2></div><div><p>{contact ? 'Reach our team through the contact form below. We’ll be in touch as soon as we can, Monday through Saturday.' : 'We started Lumé with a simple thought: getting dressed and taking care of yourself should feel like an act of recognition. We bring together the pieces that help you feel beautifully, unmistakably yourself — from Accra, for everywhere.'}</p>{contact ? <ContactForm /> : <Link className="button-dark" href="/shop" data-testid="button-story-shop">Discover Lumé <ArrowRight size={15} /></Link>}</div></div>{!contact && <div className="values-band"><div><span className="eyebrow">01 / Our eye</span><h3 className="serif">Thoughtfully chosen.</h3><p>Every piece earns its place in the edit.</p></div><div><span className="eyebrow">02 / Our home</span><h3 className="serif">Accra, always.</h3><p>A global sensibility with a Ghanaian point of view.</p></div><div><span className="eyebrow">03 / Our promise</span><h3 className="serif">Beauty that feels like you.</h3><p>Never a costume. Always an invitation.</p></div></div>}</div>;
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  return sent ? <p className="contact-success" role="status" data-testid="status-contact-success"><Check size={17} /> Your note is ready. Our contact channel is being prepared; please check back shortly.</p> : <form className="contact-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}><Field label="Your name" value="" set={() => {}} id="contact-name" required /><Field label="Email address" value="" set={() => {}} id="contact-email" type="email" required /><label className="field">What’s on your mind?<textarea required minLength={8} placeholder="Write us a note" data-testid="input-contact-message" /></label><button className="button-dark" data-testid="button-contact-send">Send a note <ArrowRight size={15} /></button><small>Message delivery is not connected yet. This form will not send or store your note.</small></form>;
}

function AdminPage() {
  const [, setLocation] = useLocation();
  const path = window.location.pathname.replace(basePath, '');
  const active = path.split('/')[2] || 'overview';
  const query = useQueryClient();
  const summary = useGetAdminSummary();
  const products = useListAdminProducts();
  const orders = useListAdminOrders();
  const customers = useListAdminCustomers();
  const discounts = useListAdminDiscounts();
  const banners = useListAdminBanners();
  const reviews = useListAdminReviews();
  const deliveryZones = useListAdminDeliveryZones();
  const createProduct = useCreateAdminProduct();
  const updateProduct = useUpdateAdminProduct();
  const deleteProduct = useDeleteAdminProduct();
  const createCategory = useCreateAdminCategory();
  const createDiscount = useCreateAdminDiscount();
  const updateDiscount = useUpdateAdminDiscount();
  const deleteDiscount = useDeleteAdminDiscount();
  const createBanner = useCreateAdminBanner();
  const updateBanner = useUpdateAdminBanner();
  const deleteBanner = useDeleteAdminBanner();
  const updateOrder = useUpdateAdminOrderStatus();
  const updateReview = useUpdateAdminReviewStatus();
  const createDeliveryZone = useCreateAdminDeliveryZone();
  const updateDeliveryZone = useUpdateAdminDeliveryZone();
  const updateCategory = useUpdateAdminCategory();
  const deleteCategory = useDeleteAdminCategory();
  const requestUpload = useRequestUploadUrl();
  const categoryList = useListCategories();
  const [notice, setNotice] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const adminErrors = [summary.error, products.error, orders.error, customers.error, discounts.error, banners.error, reviews.error, deliveryZones.error].filter(Boolean);
  const forbidden = adminErrors.find((error) => {
    const candidate = error as { status?: number; response?: { status?: number } };
    return candidate.status === 403 || candidate.response?.status === 403 || errorMessage(error).toLowerCase().includes('forbidden');
  });
  const invalidate = () => Promise.all([
    query.invalidateQueries({ queryKey: getGetAdminSummaryQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminProductsQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminOrdersQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminCustomersQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminDiscountsQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminBannersQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminReviewsQueryKey() }),
    query.invalidateQueries({ queryKey: getListAdminDeliveryZonesQueryKey() }),
    query.invalidateQueries({ queryKey: getListCategoriesQueryKey() }),
  ]);
  const success = (message: string) => ({ onSuccess: () => { setNotice(message); void invalidate(); setFormOpen(false); }, onError: (e: unknown) => setNotice(errorMessage(e)) });
  if (forbidden) return <div className="shell page-shell admin-forbidden"><span className="eyebrow">Lumé studio</span><h1 className="serif">This room is <i>private.</i></h1><p data-testid="status-admin-forbidden">Your account does not have access to the Lumé admin workspace. The API is authoritative for all admin access.</p><Link className="button-dark" href="/" data-testid="link-admin-home">Return to Lumé <ArrowRight size={15} /></Link></div>;
  const navItems = [['overview', 'Overview'], ['products', 'Products'], ['categories', 'Categories'], ['orders', 'Orders'], ['customers', 'Customers'], ['discounts', 'Discounts'], ['banners', 'Banners'], ['reviews', 'Reviews'], ['delivery-zones', 'Delivery zones']];
  const onUploadPick = (file?: File) => {
    if (!file) return;
    requestUpload.mutate({ data: { name: file.name, size: file.size, contentType: file.type || 'application/octet-stream' } }, { onSuccess: () => setNotice('Upload URL received, but image upload is not connected. No image was saved.'), onError: (e) => setNotice(`Uploads are unavailable: ${errorMessage(e)}`) });
  };
  return <div className="admin-shell">
    <aside className="admin-sidebar"><Brand /><span className="eyebrow">Lumé studio</span><nav>{navItems.map(([key, label]) => <button key={key} className={active === key ? 'active' : ''} onClick={() => setLocation(`/admin/${key === 'overview' ? '' : key}`)} data-testid={`admin-nav-${key}`}>{label}<ArrowUpRight size={13} /></button>)}</nav><Link href="/" className="text-link" data-testid="link-admin-store">← View storefront</Link></aside>
    <section className="admin-content"><div className="admin-top"><span className="eyebrow">MANAGE / {active.toUpperCase()}</span><Link href="/" data-testid="link-admin-public">Lumé Beauty & Fashion <ArrowUpRight size={14} /></Link></div><div className="admin-title"><div><h1 className="serif">{active === 'overview' ? 'A lovely overview.' : `${active.charAt(0).toUpperCase()}${active.slice(1)}.`}</h1><p>Quietly taking care of business.</p></div>{['products', 'categories', 'discounts', 'banners', 'delivery-zones'].includes(active) && <button className="button-dark" onClick={() => setFormOpen(!formOpen)} data-testid="button-admin-create">{formOpen ? 'Close form' : `Add ${active === 'categories' ? 'category' : active === 'delivery-zones' ? 'delivery zone' : active.slice(0, -1)}`} <span>+</span></button>}</div>
      {notice && <div className="notice" role="status" data-testid="status-admin-action">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss message" data-testid="button-dismiss-admin-notice"><X size={14} /></button></div>}
      {(summary.isLoading && active === 'overview') && <div className="admin-loading"><div /><div /><div /></div>}
      {summary.isError && active === 'overview' && <div className="notice error-notice" role="alert" data-testid="status-admin-summary-error">{errorMessage(summary.error)} <button onClick={() => summary.refetch()} data-testid="button-admin-retry">Retry</button></div>}
      {active === 'overview' && summary.data && <><div className="stat-grid">{[['Revenue', money(summary.data.revenueGhs)], ['Orders', summary.data.orderCount], ['To fulfil', summary.data.pendingOrders], ['Pieces', summary.data.productCount], ['Running low', summary.data.lowStockCount], ['Customers', summary.data.customerCount]].map(([name, val]) => <div className="stat-card" key={name}><span className="eyebrow">{name}</span><b>{val}</b></div>)}</div><h2 className="admin-subhead serif">Recent orders</h2><OrderTable rows={summary.data.recentOrders} statusAction={(id, status) => updateOrder.mutate({ id, data: { status } }, success('Order status updated.'))} /></>}
      {active === 'products' && <>{formOpen && <ProductAdminForm categories={categoryList.data || []} onSubmit={(data) => createProduct.mutate({ data }, success('Product created.'))} onUpload={onUploadPick} loading={createProduct.isPending} />}{products.isLoading ? <div className="skeleton-line" /> : products.isError ? <div className="notice error-notice" data-testid="status-admin-products-error">{errorMessage(products.error)}</div> : <div className="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>{products.data?.map((p) => <tr key={p.id} data-testid={`row-admin-product-${p.id}`}><td><div className="admin-product"><img src={productImage(p)} alt="" />{p.name}</div></td><td>{p.categoryName}</td><td>{money(p.priceGhs)}</td><td>{p.stock}</td><td><button onClick={() => { const input = window.prompt('Update stock quantity', String(p.stock)); if (input !== null && Number.isFinite(Number(input))) updateProduct.mutate({ id: p.id, data: { name: p.name, slug: p.slug, categoryId: categoryList.data?.find((c) => c.slug === p.categorySlug)?.id || 0, description: p.description, details: p.description, priceGhs: p.priceGhs, compareAtPriceGhs: p.compareAtPriceGhs, images: p.images.length ? p.images : [productImage(p)], colors: p.colors, sizes: p.sizes, stock: Number(input), badge: p.badge } }, success('Product updated.')); }} data-testid={`button-edit-product-${p.id}`}>Edit stock</button><button className="danger-text" onClick={() => { if (window.confirm(`Remove ${p.name}?`)) deleteProduct.mutate(p.id, success('Product removed.')); }} data-testid={`button-delete-product-${p.id}`}>Delete</button></td></tr>)}</tbody></table>{!products.data?.length && <div className="empty-inline">No products in the catalogue yet.</div>}</div>}</>}
      {active === 'categories' && <>{formOpen && <CategoryAdminForm onSubmit={(data) => createCategory.mutate({ data }, success('Category created.'))} onUpload={onUploadPick} />}{categoryList.isLoading ? <div className="skeleton-line" /> : categoryList.isError ? <div className="notice error-notice">{errorMessage(categoryList.error)}</div> : <div className="admin-card-list">{categoryList.data?.map((c) => <div key={c.id} data-testid={`row-admin-category-${c.id}`}><span>{c.name}</span><span>{c.productCount} pieces</span><span>{c.slug}</span><button onClick={() => { const name = window.prompt('Category name', c.name); if (name) updateCategory.mutate({ id: c.id, data: { name, slug: name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''), description: c.description, imageUrl: c.imageUrl } }, success('Category updated.')); }} data-testid={`button-edit-category-${c.id}`}>Edit</button><button className="danger-text" onClick={() => { if (window.confirm(`Delete ${c.name}?`)) deleteCategory.mutate(c.id, success('Category deleted.')); }} data-testid={`button-delete-category-${c.id}`}>Delete</button></div>)}</div>}</>}
      {active === 'delivery-zones' && <>{formOpen && <DeliveryZoneAdminForm onSubmit={(data) => createDeliveryZone.mutate({ data }, success('Delivery zone created.'))} loading={createDeliveryZone.isPending} />}{deliveryZones.isLoading ? <div className="skeleton-line" /> : deliveryZones.isError ? <div className="notice error-notice" role="alert" data-testid="status-admin-zones-error">{errorMessage(deliveryZones.error)}</div> : <div className="table-wrap"><table><thead><tr><th>Region</th><th>Delivery fee</th><th>State</th><th>Actions</th></tr></thead><tbody>{deliveryZones.data?.map((zone) => <tr key={zone.id} data-testid={`row-delivery-zone-${zone.id}`}><td>{zone.region}</td><td>{money(zone.feeGhs)}</td><td>{zone.active ? 'Active' : 'Paused'}</td><td><button onClick={() => { const value = window.prompt(`Delivery fee for ${zone.region} (GH₵)`, String(zone.feeGhs)); if (value !== null && Number.isFinite(Number(value))) updateDeliveryZone.mutate({ id: zone.id, data: { region: zone.region, feeGhs: Number(value), active: zone.active } }, success('Delivery fee updated.')); }} data-testid={`button-edit-zone-${zone.id}`}>Edit fee</button><button onClick={() => updateDeliveryZone.mutate({ id: zone.id, data: { region: zone.region, feeGhs: zone.feeGhs, active: !zone.active } }, success('Delivery zone updated.'))} data-testid={`button-toggle-zone-${zone.id}`}>{zone.active ? 'Pause' : 'Activate'}</button></td></tr>)}</tbody></table>{!deliveryZones.data?.length && <div className="empty-inline">No delivery zones configured.</div>}</div>}</>}
      {active === 'orders' && <>{orders.isError ? <div className="notice error-notice" data-testid="status-admin-orders-error">{errorMessage(orders.error)}</div> : <OrderTable rows={orders.data || []} statusAction={(id, status) => updateOrder.mutate({ id, data: { status } }, success('Order status updated.'))} />}</>}
      {active === 'customers' && <>{customers.isError ? <div className="notice error-notice">{errorMessage(customers.error)}</div> : <div className="table-wrap"><table><thead><tr><th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th><th>Lifetime value</th></tr></thead><tbody>{customers.data?.map((c) => <tr key={c.id} data-testid={`row-admin-customer-${c.id}`}><td>{c.name}</td><td>{c.email}</td><td>{c.phone || '—'}</td><td>{c.ordersCount}</td><td>{money(c.totalSpentGhs)}</td></tr>)}</tbody></table>{!customers.data?.length && <div className="empty-inline">No customer records yet.</div>}</div>}</>}
      {active === 'discounts' && <>{formOpen && <DiscountAdminForm onSubmit={(data) => createDiscount.mutate({ data }, success('Discount created.'))} loading={createDiscount.isPending} />}{discounts.isError ? <div className="notice error-notice">{errorMessage(discounts.error)}</div> : <div className="table-wrap"><table><thead><tr><th>Code</th><th>Value</th><th>State</th><th>Dates</th><th>Actions</th></tr></thead><tbody>{discounts.data?.map((d) => <tr key={d.id} data-testid={`row-admin-discount-${d.id}`}><td>{d.code}</td><td>{d.kind === 'percent' ? `${d.value}%` : money(d.value)}</td><td>{d.active ? 'Active' : 'Paused'}</td><td>{d.startsAt ? new Date(d.startsAt).toLocaleDateString() : '—'} – {d.endsAt ? new Date(d.endsAt).toLocaleDateString() : '—'}</td><td><button onClick={() => updateDiscount.mutate({ id: d.id, data: { code: d.code, kind: d.kind, value: d.value, active: !d.active, startsAt: d.startsAt, endsAt: d.endsAt } }, success('Discount updated.'))} data-testid={`button-toggle-discount-${d.id}`}>{d.active ? 'Pause' : 'Activate'}</button><button className="danger-text" onClick={() => { if (window.confirm(`Delete ${d.code}?`)) deleteDiscount.mutate(d.id, success('Discount deleted.')); }} data-testid={`button-delete-discount-${d.id}`}>Delete</button></td></tr>)}</tbody></table></div>}</>}
      {active === 'banners' && <>{formOpen && <BannerAdminForm onSubmit={(data) => createBanner.mutate({ data }, success('Banner created.'))} onUpload={onUploadPick} />}{banners.isError ? <div className="notice error-notice">{errorMessage(banners.error)}</div> : <div className="admin-card-list">{banners.data?.map((b) => <div key={b.id} data-testid={`row-admin-banner-${b.id}`}><b>{b.title}</b><span>{b.eyebrow}</span><span>{b.active ? 'Live' : 'Hidden'}</span><button onClick={() => updateBanner.mutate({ id: b.id, data: { eyebrow: b.eyebrow, title: b.title, subtitle: b.subtitle, imageUrl: b.imageUrl, ctaLabel: b.ctaLabel, ctaHref: b.ctaHref, active: !b.active } }, success('Banner updated.'))} data-testid={`button-toggle-banner-${b.id}`}>{b.active ? 'Hide' : 'Publish'}</button><button className="danger-text" onClick={() => { if (window.confirm(`Delete ${b.title}?`)) deleteBanner.mutate(b.id, success('Banner deleted.')); }} data-testid={`button-delete-banner-${b.id}`}>Delete</button></div>)}</div>}</>}
      {active === 'reviews' && <>{reviews.isError ? <div className="notice error-notice">{errorMessage(reviews.error)}</div> : <div className="admin-review-list">{reviews.data?.map((r) => <article key={r.id} data-testid={`row-admin-review-${r.id}`}><div><b>{r.customerName}</b><span>{'★'.repeat(r.rating)} · {r.status}</span></div><p>{r.body}</p><button onClick={() => updateReview.mutate({ id: r.id, data: { status: r.status === 'approved' ? 'hidden' : 'approved' } }, success('Review visibility updated.'))} data-testid={`button-review-status-${r.id}`}>{r.status === 'approved' ? 'Hide review' : 'Approve review'}</button></article>)}</div>}</>}
      {active === 'overview' && summary.isError && adminErrors.length > 0 && <p className="admin-loading-note" data-testid="status-admin-access-loading">Admin access is being checked by the API…</p>}
    </section>
  </div>;
}

function ProductAdminForm({ categories, onSubmit, onUpload, loading }: { categories: { id: number; name: string }[]; onSubmit: (data: ProductInput) => void; onUpload: (file?: File) => void; loading: boolean }) {
  return <form className="admin-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); const images = String(f.get('imageUrls')).split(/[\n,]+/).map((url) => url.trim()).filter(Boolean); onSubmit({ name: String(f.get('name')), slug: String(f.get('slug')), categoryId: Number(f.get('categoryId')), description: String(f.get('description')), details: String(f.get('description')), priceGhs: Number(f.get('priceGhs')), compareAtPriceGhs: null, images, colors: [], sizes: [], stock: Number(f.get('stock')), badge: null }); }}><h2 className="serif">Add a piece</h2><div className="form-grid"><AdminInput name="name" label="Name" required /><AdminInput name="slug" label="Slug" required /><label className="field">Category<select name="categoryId" required data-testid="select-admin-product-category"><option value="">Choose category</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label><AdminInput name="priceGhs" label="Price (GH₵)" type="number" required /><AdminInput name="stock" label="Stock" type="number" required /><label className="field full">Product image URLs<textarea name="imageUrls" required placeholder="One image URL per line (or comma separated)" data-testid="input-admin-product-image-urls" /><small>App Storage is unavailable. Add one or more image URLs; no local files will be saved.</small></label><label className="field">Check upload service<input type="file" accept="image/*" onChange={(e) => onUpload(e.target.files?.[0])} data-testid="input-admin-product-image" /><small>Selecting a file only checks URL availability. It does not upload or save the file.</small></label><label className="field full">Description<textarea name="description" required data-testid="input-admin-product-description" /></label></div><button className="button-dark" disabled={loading} data-testid="button-save-admin-product">{loading ? 'Saving…' : 'Create product'} <ArrowRight size={14} /></button></form>;
}

function CategoryAdminForm({ onSubmit, onUpload }: { onSubmit: (data: { name: string; slug: string; description: string | null; imageUrl: string | null }) => void; onUpload: (file?: File) => void }) {
  return <form className="admin-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); onSubmit({ name: String(f.get('name')), slug: String(f.get('slug')), description: String(f.get('description')) || null, imageUrl: String(f.get('imageUrl')) || null }); }}><h2 className="serif">Add a collection</h2><div className="form-grid"><AdminInput name="name" label="Name" required /><AdminInput name="slug" label="Slug" required /><AdminInput name="imageUrl" label="Image URL" /><label className="field">Image file<input type="file" accept="image/*" onChange={(e) => onUpload(e.target.files?.[0])} data-testid="input-admin-category-image" /></label><label className="field full">Description<textarea name="description" data-testid="input-admin-category-description" /></label></div><button className="button-dark" data-testid="button-save-category">Create collection <ArrowRight size={14} /></button></form>;
}

function DeliveryZoneAdminForm({ onSubmit, loading }: { onSubmit: (data: DeliveryZoneInput) => void; loading: boolean }) {
  return <form className="admin-form" onSubmit={(e) => { e.preventDefault(); const form = new FormData(e.currentTarget); onSubmit({ region: String(form.get('region')), feeGhs: Number(form.get('feeGhs')), active: true }); }}><h2 className="serif">Add a delivery region</h2><div className="form-grid"><AdminInput name="region" label="Region" required /><AdminInput name="feeGhs" label="Delivery fee (GH₵)" type="number" required /></div><p className="small-copy">Customers can choose active zones at checkout. Their quote will confirm the delivery fee before any payment.</p><button className="button-dark" disabled={loading} data-testid="button-save-delivery-zone">{loading ? 'Saving…' : 'Add delivery zone'} <ArrowRight size={14} /></button></form>;
}

function DiscountAdminForm({ onSubmit, loading }: { onSubmit: (data: DiscountInput) => void; loading: boolean }) {
  return <form className="admin-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); onSubmit({ code: String(f.get('code')).toUpperCase(), kind: String(f.get('kind')) as 'percent' | 'fixed', value: Number(f.get('value')), active: true, startsAt: null, endsAt: null }); }}><h2 className="serif">Create an offer</h2><div className="form-grid"><AdminInput name="code" label="Code" required /><label className="field">Type<select name="kind" data-testid="select-admin-discount-kind"><option value="percent">Percent</option><option value="fixed">Fixed amount</option></select></label><AdminInput name="value" label="Value" type="number" required /></div><button className="button-dark" disabled={loading} data-testid="button-save-discount">{loading ? 'Saving…' : 'Create discount'} <ArrowRight size={14} /></button></form>;
}

function BannerAdminForm({ onSubmit, onUpload }: { onSubmit: (data: { eyebrow: string; title: string; subtitle: string; imageUrl: string; ctaLabel: string; ctaHref: string; active: boolean }) => void; onUpload: (file?: File) => void }) {
  return <form className="admin-form" onSubmit={(e) => { e.preventDefault(); const f = new FormData(e.currentTarget); onSubmit({ eyebrow: String(f.get('eyebrow')), title: String(f.get('title')), subtitle: String(f.get('subtitle')), imageUrl: String(f.get('imageUrl')), ctaLabel: String(f.get('ctaLabel')), ctaHref: String(f.get('ctaHref')), active: true }); }}><h2 className="serif">Create a campaign</h2><div className="form-grid"><AdminInput name="eyebrow" label="Eyebrow" required /><AdminInput name="title" label="Title" required /><AdminInput name="ctaLabel" label="Button label" required /><AdminInput name="ctaHref" label="Button link" required /><AdminInput name="imageUrl" label="Image URL" required /><label className="field">Image file<input type="file" accept="image/*" onChange={(e) => onUpload(e.target.files?.[0])} data-testid="input-admin-banner-image" /></label><label className="field full">Subtitle<textarea name="subtitle" required data-testid="input-admin-banner-subtitle" /></label></div><button className="button-dark" data-testid="button-save-banner">Create campaign <ArrowRight size={14} /></button></form>;
}

function AdminInput({ name, label, type = 'text', required = false }: { name: string; label: string; type?: string; required?: boolean }) {
  return <label className="field">{label}<input name={name} type={type} required={required} data-testid={`input-admin-${name}`} /></label>;
}

function OrderTable({ rows, statusAction }: { rows: { id: number; orderNumber: string; customerName: string; city: string; totalGhs: number; status: string; paymentStatus: string; createdAt: string }[]; statusAction: (id: number, status: 'processing' | 'shipped' | 'delivered' | 'cancelled') => void }) {
  return <div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>City</th><th>Total</th><th>Payment</th><th>Status</th><th>Update</th></tr></thead><tbody>{rows.map((o) => <tr key={o.id} data-testid={`row-admin-order-${o.id}`}><td>{o.orderNumber}</td><td>{o.customerName}</td><td>{o.city}</td><td>{money(o.totalGhs)}</td><td>{o.paymentStatus}</td><td><span className={`status-pill status-${o.status}`}>{o.status}</span></td><td><select aria-label={`Update order ${o.orderNumber}`} value={o.status} onChange={(e) => statusAction(o.id, e.target.value as 'processing' | 'shipped' | 'delivered' | 'cancelled')} data-testid={`select-order-status-${o.id}`}><option value="pending" disabled>Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select></td></tr>)}</tbody></table>{rows.length === 0 && <div className="empty-inline">No orders to show yet.</div>}</div>;
}

function SignInPage() {
  return <div className="auth-screen"><div className="auth-side"><Brand /><span className="eyebrow">Beauty, with a little more soul.</span><h1 className="serif">Come on <i>in.</i></h1><img src="/lume-editorial-hero.jpg" alt="Lumé editorial portrait" /></div><div className="auth-card-wrap"><SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} /></div></div>;
}

function SignUpPage() {
  return <div className="auth-screen"><div className="auth-side"><Brand /><span className="eyebrow">A considered edit, just for you.</span><h1 className="serif">Make it <i>personal.</i></h1><img src="/lume-fashion-editorial.jpg" alt="Lumé fashion editorial" /></div><div className="auth-card-wrap"><SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} /></div></div>;
}

function StoreRouter() {
  return <Switch>
    <Route path="/sign-in/*?" component={SignInPage} />
    <Route path="/sign-up/*?" component={SignUpPage} />
    <Route path="/admin" component={AdminPage} />
    <Route path="/admin/:section" component={AdminPage} />
    <Route path="/" component={() => <Frame><HomePage /></Frame>} />
    <Route path="/shop" component={() => <Frame><ShopPage /></Frame>} />
    <Route path="/product/:slug" component={() => <Frame><ProductPage /></Frame>} />
    <Route path="/checkout" component={() => <Frame><CheckoutPage /></Frame>} />
    <Route path="/wishlist" component={() => <Frame><WishlistPage /></Frame>} />
    <Route path="/account" component={() => <Frame><AccountPage /></Frame>} />
    <Route path="/orders" component={() => <Frame><OrdersPage /></Frame>} />
    <Route path="/order-tracking" component={() => <Frame><TrackingPage /></Frame>} />
    <Route path="/about" component={() => <Frame><StoryPage /></Frame>} />
    <Route path="/contact" component={() => <Frame><StoryPage contact /></Frame>} />
    <Route component={() => <Frame><div className="shell empty-page page-shell"><span className="eyebrow">Lost in the edit</span><h1 className="serif">This page isn’t here.</h1><Link href="/" className="button-dark" data-testid="link-not-found-home">Back to Lumé <ArrowLeft size={15} /></Link></div></Frame>} />
  </Switch>;
}

function RoutedApp() {
  const [, setLocation] = useLocation();
  return <ClerkProvider publishableKey={clerkPubKey} proxyUrl={clerkProxyUrl} appearance={clerkAppearance} signInUrl={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} localization={clerkLocalization} routerPush={(to) => setLocation(to.startsWith(basePath) ? to.slice(basePath.length) || '/' : to)} routerReplace={(to) => setLocation(to.startsWith(basePath) ? to.slice(basePath.length) || '/' : to, { replace: true })}><QueryClientProvider client={queryClient}><StoreRouter /></QueryClientProvider></ClerkProvider>;
}

function App() {
  if (!clerkPubKey) {
    return <div className="clerk-missing"><Brand /><h1 className="serif">A moment before we open.</h1><p>Sign-in is being configured for Lumé. You can still explore the public collection.</p><Link className="button-dark" href="/shop" data-testid="link-clerk-missing-shop">Continue to the collection <ArrowRight size={15} /></Link></div>;
  }
  return <WouterRouter base={basePath}><RoutedApp /></WouterRouter>;
}

export default App;
