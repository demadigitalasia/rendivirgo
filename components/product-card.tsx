"use client";

import Image from "next/image";
import Link from "@/components/localized-link";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/catalog";
import { formatUSD, maxQuantityFor } from "@/lib/catalog";
import { useCart, useCopy, useLanguage } from "@/components/providers";
import { toast } from "@/components/toast";
import { HeartIcon } from "@/components/icons";
import { ProductArt } from "@/components/product-art";

const wishlistStorageKey = "rendi-virgo-wishlist";

export function ProductCard({ product }: { product: Product }) {
  const t = useCopy();
  const { language } = useLanguage();
  const { addToCart, quantityInCart } = useCart();
  const maxQuantity = maxQuantityFor(product);
  const inCart = quantityInCart(product.id);
  const unavailable = product.status !== "Available";
  const hasVariants = Boolean(product.variants?.length);
  const variantsInStock = product.variants?.some((variant) => variant.stockQuantity > 0) ?? false;
  const outOfStock = !hasVariants && product.stockModel === "Quantity" && maxQuantity === 0;
  const reachedLimit = hasVariants ? !variantsInStock : inCart >= maxQuantity;
  const [wishlisted, setWishlisted] = useState(false);
  const dimensions = product.dimensionsMm?.length && product.dimensionsMm.width
    ? `${product.dimensionsMm.length} × ${product.dimensionsMm.width}${product.dimensionsMm.height ? ` × ${product.dimensionsMm.height}` : ""} mm`
    : null;

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(wishlistStorageKey) ?? "[]");
      setWishlisted(Array.isArray(saved) && saved.includes(product.id));
    } catch {
      setWishlisted(false);
    }
  }, [product.id]);

  const toggleWishlist = () => {
    const nextValue = !wishlisted;
    setWishlisted(nextValue);

    try {
      const saved = JSON.parse(window.localStorage.getItem(wishlistStorageKey) ?? "[]");
      const ids = Array.isArray(saved) ? saved.filter((id): id is string => typeof id === "string") : [];
      const updated = nextValue ? [...new Set([...ids, product.id])] : ids.filter((id) => id !== product.id);
      window.localStorage.setItem(wishlistStorageKey, JSON.stringify(updated));
      window.dispatchEvent(new Event("rv:wishlist-change"));
      toast.success(nextValue ? t.wishlist.savedToast(product.name) : t.wishlist.removedToast(product.name));
    } catch {
      // Wishlist feedback remains available for the current session if storage is unavailable.
    }
  };

  const statusLabel = product.status === "Sold" ? t.common.sold : product.status === "Reserved" ? t.common.reserved : t.common.available;
  const buttonLabel = unavailable
    ? statusLabel
    : outOfStock || (hasVariants && !variantsInStock)
      ? t.common.outOfStock
    : hasVariants
      ? t.product.format
    : reachedLimit
      ? maxQuantity === 1
        ? t.common.inCart
        : t.common.maxReached
      : t.common.addToCart;

  return (
    <article className="product-card">
      <div className="product-card__visual">
        <Link href={`/shop/${product.categorySlug}/${product.slug}`} className="product-card__image-link">
          {product.images[0] ? (
            <Image
              className="product-card__photo"
              src={product.images[0]}
              alt={`${product.name} — ${product.stoneType}`}
              width={600}
              height={600}
              sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 320px"
            />
          ) : (
            <ProductArt tone={product.tone} label={product.stoneType} />
          )}
          {product.status === "Sold" || product.status === "Reserved" ? (
            <span className={`status-badge status-badge--${product.status.toLowerCase()}`}>{statusLabel}</span>
          ) : null}
        </Link>
        <button
          className={`wishlist-button ${wishlisted ? "is-active" : ""}`}
          type="button"
          aria-pressed={wishlisted}
          aria-label={wishlisted ? t.wishlist.remove(product.name) : t.wishlist.add(product.name)}
          onClick={toggleWishlist}
        >
          <HeartIcon />
        </button>
      </div>
      <div className="product-card__body">
        <div className="eyebrow" lang={product.categoryContentLocale}>
          {product.category}{product.origin ? ` · ${product.origin.split(",")[0]}` : ""}
        </div>
        {language === "id" && (product.contentLocale === "en" || product.categoryContentLocale === "en") ? <p className="muted" role="note">{t.draft.fallback}</p> : null}
        <Link href={`/shop/${product.categorySlug}/${product.slug}`} className="product-card__name" lang={product.contentLocale}>
          {product.name}
        </Link>
        {dimensions ? <p className="product-card__dimensions">{dimensions}</p> : null}
        {product.wholesale && !product.sku.startsWith("DEMO-WH-") ? (
          <Link className="product-card__wholesale" href={`/wholesale/finished?product=${product.slug}`}>
            {t.common.alsoWholesale}<span aria-hidden="true">↗</span>
          </Link>
        ) : null}
        <div className="product-card__footer">
          <strong>{formatUSD(product.price, language)}</strong>
          {hasVariants && !unavailable && variantsInStock ? (
            <Link
              className="button button--outline button--compact"
              href={`/shop/${product.categorySlug}/${product.slug}`}
            >
              {buttonLabel}
            </Link>
          ) : (
            <button
              className="button button--compact"
              type="button"
              disabled={unavailable || reachedLimit}
              onClick={() => {
                addToCart(product);
                toast.success(t.common.addedToast(product.name));
              }}
            >
              {buttonLabel}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
