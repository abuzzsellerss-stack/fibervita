'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  CATALOG_PRODUCTS,
  PROMO_OFFERS,
  SUBSCRIPTION_DISCOUNT_RATE,
  getSubscribedUnitPrice,
  getBestOfferForQty,
  getNetPackPricing,
} from '../../lib/catalog';
import { getMetaSku, trackMetaEvent } from '../../lib/meta';

export const SUBSCRIPTIONS_ENABLED = false;

export {
  CATALOG_PRODUCTS,
  PROMO_OFFERS,
  SUBSCRIPTION_DISCOUNT_RATE,
  getSubscribedUnitPrice,
  getBestOfferForQty,
  getNetPackPricing,
};

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [appliedOfferCode, setAppliedOfferCode] = useState(null);
  const [offerOptOut, setOfferOptOut] = useState(false);
  const [catalogProducts, setCatalogProducts] = useState(CATALOG_PRODUCTS);
  const [promoOffers, setPromoOffers] = useState(PROMO_OFFERS);

  const refreshStorefrontConfig = async () => {
    try {
      const res = await fetch('/api/storefront/config', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        setCatalogProducts(data.products);
        setCart((prevCart) =>
          prevCart.map((item) => {
            const live = data.products.find((p) => p.id === item.id);
            return live ? { ...item, price: live.price, name: live.name, benefitTag: live.benefitTag } : item;
          })
        );
      }
      if (Array.isArray(data.promoOffers)) {
        setPromoOffers(data.promoOffers);
      }
    } catch (e) {
      console.warn('Could not load live storefront config', e);
    }
  };

  // Load cart, applied offer, and live storefront pricing/offers
  useEffect(() => {
    try {
      const saved = localStorage.getItem('fibervita_cart');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(
            parsed.map((item) => ({
              ...item,
              isSubscription: SUBSCRIPTIONS_ENABLED ? Boolean(item.isSubscription) : false,
            }))
          );
        }
      }
      const savedOffer = localStorage.getItem('fibervita_offer');
      if (savedOffer) {
        setAppliedOfferCode(savedOffer);
      }
    } catch (e) {
      console.warn('Could not load cart from localStorage', e);
    }
    setIsHydrated(true);
    refreshStorefrontConfig();
  }, []);

  // Sync cart and applied offer to localStorage
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem('fibervita_cart', JSON.stringify(cart));
        if (appliedOfferCode) {
          localStorage.setItem('fibervita_offer', appliedOfferCode);
        } else {
          localStorage.removeItem('fibervita_offer');
        }
      } catch (e) {
        console.warn('Could not save cart to localStorage', e);
      }
    }
  }, [cart, appliedOfferCode, isHydrated]);

  const addToCart = (product, quantity = 1) => {
    const qtyAdded = Math.max(1, Math.min(10, Number(quantity) || 1));
    const unitPrice =
      SUBSCRIPTIONS_ENABLED && product.isSubscription
        ? getSubscribedUnitPrice(Number(product.price || 820))
        : Number(product.price || 820);
    const metaSku = getMetaSku(product.slug || product.id);
    trackMetaEvent('AddToCart', {
      content_type: 'product',
      content_ids: [metaSku],
      content_name: product.name,
      contents: [{ id: metaSku, quantity: qtyAdded, item_price: unitPrice }],
      currency: 'INR',
      value: unitPrice * qtyAdded,
    });

    setOfferOptOut(false);
    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prevCart];
        const newQty = Math.min(10, updated[existingIndex].quantity + quantity);
        const resolvedSub = SUBSCRIPTIONS_ENABLED
          ? typeof product.isSubscription === 'boolean'
            ? product.isSubscription
            : Boolean(updated[existingIndex].isSubscription)
          : false;
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          isSubscription: resolvedSub,
        };
        return updated;
      }
      return [
        ...prevCart,
        {
          ...product,
          quantity: Math.min(10, quantity),
          isSubscription: SUBSCRIPTIONS_ENABLED ? Boolean(product.isSubscription) : false,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const addComboToCart = (entries = []) => {
    const validEntries = entries.filter((entry) => entry?.product?.id);
    if (validEntries.length === 0) return;

    const totalQtyAdded = validEntries.reduce((sum, e) => sum + Math.max(1, Number(e.quantity) || 1), 0);
    const comboValue = validEntries.reduce(
      (sum, e) => sum + Number(e.product.price || 820) * Math.max(1, Number(e.quantity) || 1),
      0
    );
    trackMetaEvent('AddToCart', {
      content_type: 'product',
      content_ids: validEntries.map((e) => getMetaSku(e.product.slug || e.product.id)),
      content_name: 'FIBERVITA 3-Flavor Discovery Trio',
      contents: validEntries.map((e) => ({
        id: getMetaSku(e.product.slug || e.product.id),
        quantity: Math.max(1, Number(e.quantity) || 1),
        item_price: Number(e.product.price || 820),
      })),
      num_items: totalQtyAdded,
      currency: 'INR',
      value: comboValue,
    });

    setOfferOptOut(false);
    setCart((prevCart) => {
      const updated = [...prevCart];
      for (const entry of validEntries) {
        const qtyAdded = Math.max(1, Math.min(10, Number(entry.quantity) || 1));
        const prod = entry.product;
        const idx = updated.findIndex((item) => item.id === prod.id);
        if (idx > -1) {
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(10, updated[idx].quantity + qtyAdded),
          };
        } else {
          updated.push({
            ...prod,
            quantity: qtyAdded,
            isSubscription: false,
          });
        }
      }
      return updated;
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id, delta) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: Math.min(10, newQty) } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const setItemSubscription = (id, isSubscription) => {
    if (!SUBSCRIPTIONS_ENABLED) return;
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, isSubscription: Boolean(isSubscription) } : item
      )
    );
  };

  const subscribeAllMonthly = () => {
    if (!SUBSCRIPTIONS_ENABLED) return;
    setCart((prevCart) => prevCart.map((item) => ({ ...item, isSubscription: true })));
  };

  const removeFromCart = (id) => {
    setCart((prevCart) => prevCart.filter((item) => item.id !== id));
  };

  const clearCart = () => {
    setCart([]);
    setAppliedOfferCode(null);
    setOfferOptOut(false);
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const mrpSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const subscriptionDiscount = SUBSCRIPTIONS_ENABLED
    ? cart.reduce((sum, item) => {
        if (!item.isSubscription) return sum;
        const perUnitSave = item.price - getSubscribedUnitPrice(item.price);
        return sum + perUnitSave * item.quantity;
      }, 0)
    : 0;
  const subtotalAfterSub = mrpSubtotal - subscriptionDiscount;

  // Validate currently selected offer and auto-apply/upgrade the highest eligible tier
  const activeOffer = promoOffers.find(
    (offer) => offer.code === appliedOfferCode && totalItems >= offer.minQty
  ) || null;

  useEffect(() => {
    if (!isHydrated) return;

    if (totalItems === 0) {
      if (appliedOfferCode) setAppliedOfferCode(null);
      if (offerOptOut) setOfferOptOut(false);
      return;
    }

    if (appliedOfferCode && !activeOffer) {
      setAppliedOfferCode(null);
      return;
    }

    if (offerOptOut) return;

    const bestOffer = getBestOfferForQty(promoOffers, totalItems);
    if (!bestOffer) return;

    const currentDiscount = activeOffer ? Number(activeOffer.discountAmount || 0) : -1;
    if (!activeOffer || Number(bestOffer.discountAmount || 0) > currentDiscount) {
      setAppliedOfferCode(bestOffer.code);
    }
  }, [isHydrated, totalItems, promoOffers, appliedOfferCode, activeOffer, offerOptOut]);

  const applyOfferCode = (rawCode) => {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      return { ok: false, message: 'Enter an offer code to apply.' };
    }
    const found = promoOffers.find((o) => o.code === code);
    if (!found) {
      const sampleCodes = promoOffers.slice(0, 3).map((o) => o.code).join(', ');
      return {
        ok: false,
        message: sampleCodes
          ? `Code not recognized. Try ${sampleCodes}.`
          : 'Code not recognized.',
      };
    }
    if (totalItems < found.minQty) {
      const need = found.minQty - totalItems;
      return {
        ok: false,
        message: `Add ${need} more box${need > 1 ? 'es' : ''} to unlock ${found.code} (${found.title}).`,
      };
    }
    setOfferOptOut(false);
    setAppliedOfferCode(found.code);
    return { ok: true, message: `${found.code} applied! Saved ₹${found.discountAmount}.` };
  };

  const removeOfferCode = () => {
    setOfferOptOut(true);
    setAppliedOfferCode(null);
  };

  const offerDiscount = activeOffer ? Math.min(subtotalAfterSub, activeOffer.discountAmount) : 0;
  const finalTotal = Math.max(0, subtotalAfterSub - offerDiscount);
  const totalSavings = subscriptionDiscount + offerDiscount;
  const hasSubscription = SUBSCRIPTIONS_ENABLED && cart.some((item) => item.isSubscription);

  return (
    <CartContext.Provider
      value={{
        cart,
        catalogProducts,
        promoOffers,
        refreshStorefrontConfig,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        addComboToCart,
        updateQuantity,
        setItemSubscription,
        subscribeAllMonthly,
        removeFromCart,
        clearCart,
        totalItems,
        mrpSubtotal,
        subtotal: finalTotal,
        subscriptionDiscount,
        activeOffer,
        offerDiscount,
        applyOfferCode,
        removeOfferCode,
        finalTotal,
        totalSavings,
        hasSubscription,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
