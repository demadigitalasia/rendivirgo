"use client";

import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from "lucide-react";
import { useCart, useCopy } from "@/components/providers";
import { LocalizedLink as Link } from "@/components/localized-link";
import { stripLocalePrefix } from "@/lib/locale";
import { isStorefrontRouteActive, storefrontRoutes } from "@/lib/navigation";

type ShopNavCategory = { slug: string; name: string };

export function SiteHeader({ categories }: { categories: ShopNavCategory[] }) {
  const t = useCopy();
  const { itemCount } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [shopMenuOpen, setShopMenuOpen] = useState(false);
  const [materialsMenuOpen, setMaterialsMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const headerRef = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const shopMenuButtonRef = useRef<HTMLButtonElement>(null);
  const materialsMenuButtonRef = useRef<HTMLButtonElement>(null);
  const navItems = [
    { href: storefrontRoutes.home, label: t.nav.home },
    { href: storefrontRoutes.about, label: t.nav.about },
    { href: storefrontRoutes.journal, label: t.nav.blog },
    { href: storefrontRoutes.contact, label: t.nav.contact },
  ];
  const routePath = stripLocalePrefix(pathname);
  const shopActive = isStorefrontRouteActive(routePath, storefrontRoutes.shop);
  const materialsActive = isStorefrontRouteActive(routePath, storefrontRoutes.materials);
  const shopCategories = categories.slice(0, 6);

  useEffect(() => {
    if (menuOpen) navRef.current?.querySelector<HTMLAnchorElement>("a")?.focus({ preventScroll: true });
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen && !shopMenuOpen && !materialsMenuOpen && !searchOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (searchOpen) { setSearchOpen(false); searchButtonRef.current?.focus({ preventScroll: true }); }
      if (shopMenuOpen) { setShopMenuOpen(false); shopMenuButtonRef.current?.focus({ preventScroll: true }); }
      if (materialsMenuOpen) { setMaterialsMenuOpen(false); materialsMenuButtonRef.current?.focus({ preventScroll: true }); }
      if (menuOpen) { setMenuOpen(false); menuButtonRef.current?.focus({ preventScroll: true }); }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
        setShopMenuOpen(false);
        setMaterialsMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [materialsMenuOpen, menuOpen, searchOpen, shopMenuOpen]);

  useEffect(() => { setMenuOpen(false); setShopMenuOpen(false); setMaterialsMenuOpen(false); setSearchOpen(false); }, [pathname]);

  useEffect(() => {
    const compact = window.matchMedia("(max-width: 980px)");
    const onResize = () => {
      setMenuOpen(false);
      setShopMenuOpen(false);
      setMaterialsMenuOpen(false);
    };
    compact.addEventListener("change", onResize);
    return () => compact.removeEventListener("change", onResize);
  }, []);

  const submitSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(term ? `/search?q=${encodeURIComponent(term)}` : "/search");
  };

  return (
    <header className="storefront-header" ref={headerRef} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) { setMenuOpen(false); setShopMenuOpen(false); setMaterialsMenuOpen(false); setSearchOpen(false); }
    }}>
      <div className="announcement-bar">
        <div className="announcement-message"><span>{t.announcement.authentic}</span><i aria-hidden="true" /><span>{t.announcement.worldwide}</span></div>
      </div>
      <div className="site-header">
        <Link href="/" className="brand-lockup" aria-label="RENDI VIRGO">
          <Image src="/brand/rendi-virgo-flat-green.webp" alt="RENDI VIRGO" width={1200} height={298}
            sizes="(max-width: 370px) 142px, (max-width: 720px) 150px, (max-width: 980px) 168px, (max-width: 1100px) 196px, 208px" loading="eager" />
        </Link>
        <nav ref={navRef} id="primary-navigation" className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label={t.nav.primary}>
          <Link href={navItems[0].href} className={`nav-link ${isStorefrontRouteActive(routePath, navItems[0].href) ? "is-active" : ""}`}
            aria-current={isStorefrontRouteActive(routePath, navItems[0].href) ? "page" : undefined}
            onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}>{navItems[0].label}</Link>
          <div className={`main-nav__shop${shopMenuOpen ? " is-open" : ""}`}>
            <Link href={storefrontRoutes.shop} className={`nav-link${shopActive ? " is-active" : ""}`}
              aria-current={shopActive ? "page" : undefined}
              onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}>{t.nav.shop}</Link>
            <button
              ref={shopMenuButtonRef}
              type="button"
              className="main-nav__shop-toggle"
              aria-label={shopMenuOpen ? t.nav.closeShopCategories : t.nav.openShopCategories}
              aria-expanded={shopMenuOpen}
              aria-controls="shop-category-navigation"
              onClick={() => { setShopMenuOpen((open) => !open); setMaterialsMenuOpen(false); }}
            >
              <ChevronDown className="rv-icon" size={14} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <div id="shop-category-navigation" className="main-nav__shop-panel" hidden={!shopMenuOpen}>
              <div className="main-nav__shop-panel-head">
                <p className="main-nav__shop-heading">{t.nav.shopCategories}</p>
                <span className="main-nav__shop-panel-mark"><Sparkles className="rv-icon" size={15} strokeWidth={1.6} aria-hidden="true" /></span>
              </div>
              <div className="main-nav__shop-links">
                {shopCategories.map((category) => {
                  const categoryPath = `${storefrontRoutes.shop}/${category.slug}`;
                  const active = isStorefrontRouteActive(routePath, categoryPath);
                  return <Link key={category.slug} href={categoryPath} aria-current={active ? "page" : undefined}
                    onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}><span>{category.name}</span><ArrowUpRight className="rv-icon" size={13} strokeWidth={1.6} aria-hidden="true" /></Link>;
                })}
              </div>
              <Link className="main-nav__shop-all" href={storefrontRoutes.shop} aria-current={routePath === storefrontRoutes.shop ? "page" : undefined}
                onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}>{t.nav.shopAll}<ArrowRight className="rv-icon" size={15} strokeWidth={1.6} aria-hidden="true" /></Link>
            </div>
          </div>
          <div className={`main-nav__shop main-nav__materials${materialsMenuOpen ? " is-open" : ""}`}>
            <Link href={storefrontRoutes.materials} className={`nav-link${materialsActive ? " is-active" : ""}`}
              aria-current={materialsActive ? "page" : undefined}
              onClick={() => { setMenuOpen(false); setShopMenuOpen(false); setMaterialsMenuOpen(false); }}>{t.nav.materials}</Link>
            <button
              ref={materialsMenuButtonRef}
              type="button"
              className="main-nav__shop-toggle"
              aria-label={materialsMenuOpen ? t.nav.closeMaterials : t.nav.openMaterials}
              aria-expanded={materialsMenuOpen}
              aria-controls="materials-navigation"
              onClick={() => { setMaterialsMenuOpen((open) => !open); setShopMenuOpen(false); }}
            >
              <ChevronDown className="rv-icon" size={14} strokeWidth={1.6} aria-hidden="true" />
            </button>
            <div id="materials-navigation" className="main-nav__shop-panel" hidden={!materialsMenuOpen}>
              <div className="main-nav__shop-panel-head">
                <p className="main-nav__shop-heading">{t.nav.materialsLines}</p>
                <span className="main-nav__shop-panel-mark"><Sparkles className="rv-icon" size={15} strokeWidth={1.6} aria-hidden="true" /></span>
              </div>
              <div className="main-nav__shop-links">
                <Link href={storefrontRoutes.materialsDial} aria-current={routePath === storefrontRoutes.materialsDial ? "page" : undefined}
                  onClick={() => { setMenuOpen(false); setMaterialsMenuOpen(false); }}><span>{t.nav.materialsDial}</span><ArrowUpRight className="rv-icon" size={13} strokeWidth={1.6} aria-hidden="true" /></Link>
                <Link href={storefrontRoutes.materialsArchitectural} aria-current={routePath === storefrontRoutes.materialsArchitectural ? "page" : undefined}
                  onClick={() => { setMenuOpen(false); setMaterialsMenuOpen(false); }}><span>{t.nav.materialsArchitectural}</span><ArrowUpRight className="rv-icon" size={13} strokeWidth={1.6} aria-hidden="true" /></Link>
              </div>
              <Link className="main-nav__shop-all" href={storefrontRoutes.materials} aria-current={routePath === storefrontRoutes.materials ? "page" : undefined}
                onClick={() => { setMenuOpen(false); setMaterialsMenuOpen(false); }}>{t.nav.materialsAll}<ArrowRight className="rv-icon" size={15} strokeWidth={1.6} aria-hidden="true" /></Link>
            </div>
          </div>
          <Link href={storefrontRoutes.wholesaleHome} className={`nav-link ${isStorefrontRouteActive(routePath, storefrontRoutes.wholesaleHome) ? "is-active" : ""}`}
            aria-current={isStorefrontRouteActive(routePath, storefrontRoutes.wholesaleHome) ? "page" : undefined}
            onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}>{t.nav.wholesale}</Link>
          <Link href={storefrontRoutes.lapidary} className={`nav-link ${isStorefrontRouteActive(routePath, storefrontRoutes.lapidary) ? "is-active" : ""}`}
            aria-current={isStorefrontRouteActive(routePath, storefrontRoutes.lapidary) ? "page" : undefined}
            onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}>{t.nav.lapidary}</Link>
          {navItems.slice(1).map(({ href, label }) => {
            const active = isStorefrontRouteActive(routePath, href);
            return <Link key={href} href={href} className={`nav-link ${active ? "is-active" : ""}`}
              aria-current={active ? "page" : undefined} onClick={() => { setMenuOpen(false); setShopMenuOpen(false); }}>{label}</Link>;
          })}
          <Link className="mobile-wishlist nav-link" href="/wishlist" onClick={() => setMenuOpen(false)}>{t.nav.wishlist}<Heart className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /></Link>
        </nav>
        <div className="header-actions">
          <button ref={searchButtonRef} type="button" className="icon-button"
            onClick={() => { setSearchOpen((value) => !value); setMenuOpen(false); setShopMenuOpen(false); setMaterialsMenuOpen(false); }}
            aria-label={t.nav.search} aria-expanded={searchOpen} aria-controls="site-search"><Search className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /></button>
          <Link className="icon-button header-wishlist" href="/wishlist" aria-label={t.nav.wishlist}><Heart className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /></Link>
          <Link className="icon-button header-account" href={storefrontRoutes.account} aria-label={t.nav.account}><User className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /></Link>
          <Link className="icon-button icon-button--bag" href="/cart" aria-label={itemCount > 0 ? `${t.nav.cart} (${itemCount})` : t.nav.cart}>
            <ShoppingBag className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" />{itemCount > 0 && <span aria-hidden="true">{itemCount}</span>}
          </Link>
          <button ref={menuButtonRef} type="button" className="mobile-menu-button"
            onClick={() => { setMenuOpen((value) => !value); setSearchOpen(false); setShopMenuOpen(false); setMaterialsMenuOpen(false); }}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu} aria-expanded={menuOpen} aria-controls="primary-navigation">
            {menuOpen ? <X className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /> : <Menu className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" />}
          </button>
        </div>
      </div>
      {searchOpen && (
        <div className="search-panel" id="site-search">
          <form className="page-container search-panel__inner" role="search" onSubmit={submitSearch}>
            <Search className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" />
            <input autoFocus type="search" name="q" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.nav.searchPlaceholder} aria-label={t.nav.search} />
            <button type="submit" aria-label={t.nav.search}><ArrowRight className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /></button>
            <button type="button" onClick={() => { setSearchOpen(false); searchButtonRef.current?.focus(); }} aria-label={t.nav.closeSearch}><X className="rv-icon" size={20} strokeWidth={1.6} aria-hidden="true" /></button>
          </form>
        </div>
      )}
    </header>
  );
}
