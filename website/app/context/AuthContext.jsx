'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isAuthHydrated, setIsAuthHydrated] = useState(false);

  const applyServerState = useCallback((data) => {
    if (Object.prototype.hasOwnProperty.call(data, 'user')) {
      setUser(data.user || null);
    }
    if (Array.isArray(data.addresses)) setAddresses(data.addresses);
    if (Array.isArray(data.orders)) setOrders(data.orders);
    if (Array.isArray(data.subscriptions)) setSubscriptions(data.subscriptions);
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok) {
        applyServerState(data);
      }
    } catch (e) {
      console.warn('Could not load session', e);
    } finally {
      setIsAuthHydrated(true);
    }
  }, [applyServerState]);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const registerWithEmail = async ({ name, email, password, phone }) => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, phone }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Could not create account.');
    }
    applyServerState(data);
    return data.user;
  };

  const loginWithEmail = async ({ email, password }) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Incorrect email or password.');
    }
    applyServerState(data);
    return data.user;
  };

  const exchangeFirebaseToken = async ({ idToken, name }) => {
    const res = await fetch('/api/auth/firebase', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken, name }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      throw new Error(data.error || 'Firebase verification failed.');
    }
    applyServerState(data);
    return data.user;
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setAddresses([]);
    setOrders([]);
    setSubscriptions([]);
  };

  const addAddress = async (addrInput) => {
    const res = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(addrInput),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      applyServerState(data);
    }
    return data;
  };

  const setDefaultAddress = async (addrId) => {
    const res = await fetch('/api/account/addresses', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: addrId }),
    });
    const data = await res.json();
    if (res.ok && data.ok) applyServerState(data);
  };

  const deleteAddress = async (addrId) => {
    const res = await fetch(`/api/account/addresses?id=${encodeURIComponent(addrId)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (res.ok && data.ok) applyServerState(data);
  };

  const addOrderAndSubscriptions = async (payload) => {
    const res = await fetch('/api/account/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      applyServerState(data);
      return { id: data.orderId };
    }
    return { id: `FV-${Date.now().toString().slice(-6)}` };
  };

  const createQuickSubscription = async (productId) => {
    const res = await fetch('/api/account/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId }),
    });
    const data = await res.json();
    if (res.ok && data.ok) applyServerState(data);
  };

  const updateSubscription = async (id, action, extra = {}) => {
    const res = await fetch('/api/account/subscriptions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action, ...extra }),
    });
    const data = await res.json();
    if (res.ok && data.ok) applyServerState(data);
  };

  const togglePauseSubscription = (id) => updateSubscription(id, 'toggle_pause');
  const skipNextDelivery = (id) => updateSubscription(id, 'skip');
  const swapSubscriptionFlavor = (id, productId) => updateSubscription(id, 'swap', { productId });
  const cancelSubscription = (id) => updateSubscription(id, 'cancel');

  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0] || null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthHydrated,
        addresses,
        defaultAddress,
        orders,
        subscriptions,
        refreshSession,
        registerWithEmail,
        loginWithEmail,
        exchangeFirebaseToken,
        logout,
        addAddress,
        setDefaultAddress,
        deleteAddress,
        addOrderAndSubscriptions,
        createQuickSubscription,
        togglePauseSubscription,
        skipNextDelivery,
        swapSubscriptionFlavor,
        cancelSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
