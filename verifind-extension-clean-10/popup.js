
const SUPABASE_URL  = "https://sncbghlolcsykaubcprw.supabase.co";
const SUPABASE_ANON = "sb_publishable_sOhPUePeyH86J2M15K4FIQ_yJ_zTcFZ";
const VERIFIND_URL  = "http://localhost:5173";
const BACKEND_URL   = "http://localhost:3001";


const states = {
  loading:   document.getElementById("state-loading"),
  login:     document.getElementById("state-login"),
  noProduct: document.getElementById("state-no-product"),
  product:   document.getElementById("state-product"),
  success:   document.getElementById("state-success"),
};

function showState(name) {
  Object.values(states).forEach(el => el.classList.remove("active"));
  states[name].classList.add("active");
}

function setStatus(msg, type = "info") {
  const el = document.getElementById("status-msg");
  el.textContent = msg;
  el.className = "status " + type;
}

document.getElementById("open-app-link").href = VERIFIND_URL + "/wish-list";

//auth
let currentUser = null;
let detectedProduct = null;
let bestPriceUrl = null;

async function loadAuth() {
  return new Promise((resolve) => {
    chrome.tabs.query({ url: [VERIFIND_URL + "/*"] }, (tabs) => {
      const tab = tabs?.[0];
      if (!tab?.id) {
        chrome.storage.local.get(["verifind_user_id", "verifind_username", "verifind_token"], (data) => {
          resolve(data.verifind_token
            ? { id: data.verifind_user_id, username: data.verifind_username, token: data.verifind_token }
            : null);
        });
        return;
      }
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (ref) => {
          const raw = localStorage.getItem(`sb-${ref}-auth-token`);
          if (!raw) return null;
          try {
            const p = JSON.parse(raw);
            return { token: p.access_token, id: p.user?.id, username: p.user?.user_metadata?.username ?? "" };
          } catch (_) { return null; }
        },
        args: ["sncbghlolcsykaubcprw"],
      }, (results) => {
        const data = results?.[0]?.result ?? null;
        if (data?.token) {
          chrome.storage.local.set({ verifind_user_id: data.id, verifind_username: data.username, verifind_token: data.token });
        }
        resolve(data);
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  showState("loading");

  const auth = await loadAuth();
  if (!auth?.id || !auth?.token) { showState("login"); return; }

  currentUser = { id: auth.id, username: auth.username || "you", token: auth.token };
  document.getElementById("username-label").textContent = currentUser.username;

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id) { showState("noProduct"); return; }

  chrome.tabs.sendMessage(tab.id, { type: "GET_PRODUCT" }, async (response) => {
    if (chrome.runtime.lastError || !response?.title) {
      showState("noProduct");
      return;
    }
    detectedProduct = response;
    renderProduct(response, tab.url);
    showState("product");

    //Fetch price comparisons in background after showing product
    await fetchComparisons(response.title, response.priceNumeric, tab.url);
  });
});

//render product
function renderProduct(p, tabUrl) {
  document.getElementById("prod-title").textContent = p.title || "Unknown product";

  const prodImg = document.getElementById("prod-img");
  const prodImgPh = document.getElementById("prod-img-ph");
  if (p.image) {
    prodImg.src = p.image;
    prodImg.addEventListener("error", () => {
      prodImg.style.display = "none";
      prodImgPh.style.display = "flex";
    }, { once: true });
  } else {
    prodImg.style.display = "none";
    prodImgPh.style.display = "flex";
  }

  if (p.price) document.getElementById("prod-price").textContent = p.price;
  try {
    document.getElementById("prod-site").textContent = new URL(tabUrl || p.url).hostname.replace("www.", "");
  } catch (_) {}
}

//price comparison
async function fetchComparisons(title, currentPrice, tabUrl) {
  const container = document.getElementById("compare-rows");

  try {
    const res = await fetch(`${BACKEND_URL}/api/compare?query=${encodeURIComponent(title)}`);
if (!res.ok) {
  const errBody = await res.json().catch(() => ({}));
  container.innerHTML = `<p style="font-size:11px;color:#aaa;text-align:center;padding:6px 0;">${
    errBody.error || "SerpAPI limit reached — update your API key."
  }</p>`;
  return;
}
    const data = await res.json();

    //data.results = [{ retailer, price, url }]
    const results = (data.results || [])
      .filter(r => r.price != null)
      .sort((a, b) => a.price - b.price);

    if (results.length === 0) {
      container.innerHTML = `<p style="font-size:11px;color:#aaa;text-align:center;padding:6px 0;">No comparison prices found.</p>`;
      return;
    }

    const currentHost = (() => {
      try { return new URL(tabUrl).hostname.replace("www.", ""); } catch (_) { return ""; }
    })();

    const bestPrice = results[0].price;
    bestPriceUrl = results[0].url;

    //Show savings banner if best price is cheaper than current page price
    if (currentPrice && bestPrice < currentPrice) {
      const saving = (currentPrice - bestPrice).toFixed(2);
      const pct = Math.round(((currentPrice - bestPrice) / currentPrice) * 100);
      document.getElementById("savings-banner").classList.remove("hidden");
      document.getElementById("savings-text").textContent = `Save ${pct}% vs this page`;
      document.getElementById("savings-amount").textContent = `$${saving}`;

      //Show "Go to best price" only if best isn't current site
      if (!results[0].retailer.toLowerCase().includes(currentHost.split(".")[0])) {
        const goBest = document.getElementById("go-best-btn");
        goBest.textContent = `Go to best price on ${results[0].retailer}`;
        goBest.classList.remove("hidden");
      }
    }

    // Render rows
    container.innerHTML = results.map((r, i) => {
      const isBest = i === 0;
      const isCurrentSite = r.retailer.toLowerCase().includes(currentHost.split(".")[0]);
      const rowClass = isBest ? "compare-row best" : isCurrentSite ? "compare-row current-site" : "compare-row";
      const priceClass = isBest ? "compare-price price-best" : "compare-price price-normal";

      const badges = [];
      if (isBest) badges.push(`<span class="badge badge-best">BEST</span>`);
      if (isCurrentSite) badges.push(`<span class="badge badge-here">HERE</span>`);
      if (!isBest && currentPrice && r.price < currentPrice) {
        const s = (currentPrice - r.price).toFixed(2);
        badges.push(`<span class="badge badge-save">-$${s}</span>`);
      }

      return `
        <div class="${rowClass}" style="cursor:${r.url ? 'pointer' : 'default'}" data-url="${r.url || ''}">
          <div class="compare-left">
            ${badges.join("")}
            <span class="compare-retailer">${r.retailer}</span>
          </div>
          <span class="${priceClass}">$${r.price.toFixed(2)}</span>
        </div>`;
    }).join("");

    // Click row to open that retailer
    container.querySelectorAll(".compare-row[data-url]").forEach(row => {
      const url = row.getAttribute("data-url");
      if (url) {
        row.addEventListener("click", () => chrome.tabs.create({ url }));
      }
    });

  } catch (err) {
    console.error("Compare error:", err);
    container.innerHTML = `<p style="font-size:11px;color:#aaa;text-align:center;padding:6px 0;">Could not load prices — is the backend running?</p>`;
  }
}

//go to best price 
document.getElementById("go-best-btn").addEventListener("click", () => {
  if (bestPriceUrl) chrome.tabs.create({ url: bestPriceUrl });
});

//save to wishlist
document.getElementById("add-btn").addEventListener("click", async () => {
  if (!detectedProduct || !currentUser) return;

  const btn = document.getElementById("add-btn");
  btn.disabled = true;
  setStatus("Saving…", "info");

  //Use the best available price (from comparison) or detected price as target
  const targetPrice = detectedProduct.priceNumeric || 0;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/wishlists`, {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "apikey":        SUPABASE_ANON,
        "Authorization": `Bearer ${currentUser.token}`,
        "Prefer":        "return=minimal",
      },
      body: JSON.stringify({
        user_id:       currentUser.id,
        product_title: detectedProduct.title,
        product_image: detectedProduct.image ?? "",
        target_price:  targetPrice,
      }),
    });

    if (res.ok || res.status === 201) {
      document.getElementById("success-title").textContent =
        detectedProduct.title?.slice(0, 60) + (detectedProduct.title?.length > 60 ? "…" : "");
      showState("success");
      chrome.runtime.sendMessage({ type: "SET_BADGE", text: "✓" });
      setTimeout(() => chrome.runtime.sendMessage({ type: "SET_BADGE", text: "" }), 3000);
    } else {
      const body = await res.text();
      console.error("Supabase error:", body);
      setStatus("Failed to save — please try again.", "err");
      btn.disabled = false;
    }
  } catch (err) {
    console.error(err);
    setStatus("Network error — check your connection.", "err");
    btn.disabled = false;
  }
});
//cool buttons
document.getElementById("go-login-btn").addEventListener("click", () => {
  chrome.tabs.create({ url: VERIFIND_URL + "/login" });
  window.close();
});

document.getElementById("view-wishlist-btn").addEventListener("click", () => {
  chrome.tabs.create({ url: VERIFIND_URL + "/wish-list" });
  window.close();
});

document.getElementById("add-another-btn").addEventListener("click", () => {
  document.getElementById("add-btn").disabled = false;
  setStatus("", "info");
  showState("product");
});
