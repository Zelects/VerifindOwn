import { Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import Header from "./Header";
import Search from "./sub-pages/Search/Search";
import WishList from "./sub-pages/WishList";
import WhatIsVerifind from "./sub-pages/WhatIsVerifind";
import Login from "./sub-pages/Login";
import SignUp from "./sub-pages/SignUp";
import Settings from "./sub-pages/Settings";
import Marketplace from "./sub-pages/marketplace";
import CartPage from "./sub-pages/CartPages";
import FavouritesPage from "./sub-pages/FavouritesPage";
import { SearchProvider } from "./Contexts/SearchContext";
import { UserProvider } from "./Contexts/UserContext";
import { supabase } from "./supabase-client";

declare const chrome: {
  storage: {
    local: {
      set: (items: Record<string, string>) => void;
      remove: (keys: string[]) => void;
    };
  };
} | undefined;

// Extracted helper so both getSession and onAuthStateChange use the same logic
function syncToExtension(session: {
  user: { id: string; user_metadata?: { username?: string } };
  access_token: string;
} | null) {
  if (typeof chrome === "undefined" || !chrome?.storage?.local) return;

  if (session) {
    chrome.storage.local.set({
      verifind_user_id:  session.user.id,
      verifind_username: session.user.user_metadata?.username ?? "",
      verifind_token:    session.access_token,
    });
  } else {
    chrome.storage.local.remove([
      "verifind_user_id",
      "verifind_username",
      "verifind_token",
    ]);
  }
}

function App() {
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      syncToExtension(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncToExtension(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <>
      <Header />
      <SearchProvider>
        <UserProvider>
          <Routes>
            <Route path="/"                 element={<Search />}         />
            <Route path="/search"           element={<Search />}         />
            <Route path="/wish-list"        element={<WishList />}       />
            <Route path="/what-is-verifind" element={<WhatIsVerifind />} />
            <Route path="/login"            element={<Login />}          />
            <Route path="/signup"           element={<SignUp />}         />
            <Route path="/settings"         element={<Settings />}       />
            <Route path="/marketplace"      element={<Marketplace />}    />
            <Route path="/marketplace/*"    element={<Marketplace />}    />
            <Route path="/cart"             element={<CartPage />}       />
            <Route path="/favourites"       element={<FavouritesPage />} />
          </Routes>
        </UserProvider>
      </SearchProvider>
    </>
  );
}

export default App;
