// content.js — runs on every page at document_idle
// Scrapes product data and responds to popup requests via chrome.runtime messages.

(function () {
 
  if (window.__verifindLoaded) return;
  window.__verifindLoaded = true;
//helper functions
  function getText(selectors) {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el?.innerText?.trim()) return el.innerText.trim();
      } catch (_) {}
    }
    return null;
  }

  function getMeta(property) {
    return (
      document.querySelector(`meta[property="${property}"]`)?.content ||
      document.querySelector(`meta[name="${property}"]`)?.content ||
      null
    );
  }

  function getAttr(selectors, attr) {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        const val = el?.getAttribute(attr);
        if (val?.trim()) return val.trim();
      } catch (_) {}
    }
    return null;
  }

//scrapers using serpapi
  const host = location.hostname;

  function scrapeAmazon() {
    return {
      title: getText(["#productTitle", "h1.a-size-large"]),
      price: getText([
        ".a-price .a-offscreen",
        "#priceblock_ourprice",
        "#priceblock_dealprice",
        ".apexPriceToPay .a-offscreen",
        "#corePrice_feature_div .a-offscreen",
      ]),
      image: getAttr(["#landingImage", "#imgTagWrapperId img", "#main-image"], "src"),
    };
  }

  function scrapeEbay() {
    return {
      title: getText(["h1.x-item-title__mainTitle span", "h1#itemTitle"]),
      price: getText([
        ".x-price-primary .ux-textspans",
        "#prcIsum",
        ".mainPrice .x-bin-price .x-price-primary span",
      ]),
      image: getAttr(["#icImg", ".ux-image-carousel-item.active img"], "src"),
    };
  }

  function scrapeWalmart() {
    // Walmart rendering via react
    const title =
      getText(['h1[itemprop="name"]']) ||
      document.querySelector('[data-testid="product-title"] h1')?.innerText?.trim() ||
      document.querySelector('h1.f3')?.innerText?.trim() ||
      document.querySelector('h1.lh-title')?.innerText?.trim() ||
      (() => {
        const all = [...document.querySelectorAll('h1')];
        const real = all.find(el =>
          !el.closest('[role="dialog"]') &&
          !el.closest('[data-testid="modal"]') &&
          el.innerText.length > 10
        );
        return real?.innerText?.trim() || null;
      })();

    const price =
      getText(['[data-testid="buybox-container"] [itemprop="price"]']) ||
      document.querySelector('[data-testid="buybox-container"] [class*="price"]')?.innerText?.trim() ||
      document.querySelector('[class*="PriceDisplay"]')?.innerText?.trim() ||
      document.querySelector('[data-automation="buybox-price"]')?.innerText?.trim() ||
      document.querySelector('[itemprop="price"]')?.getAttribute('content') ||
      getText(['[class*="price-characteristic"]', '.b.black.lh-copy.f5.f4-l']);

    const image =
      getAttr(['img[data-testid="hero-image"]'], "src") ||
      document.querySelector('[data-testid="media-thumbnail"] img')?.src ||
      document.querySelector('[data-testid="product-image"] img')?.src ||
      document.querySelector('img[class*="hero"]')?.src ||
      getMeta("og:image");

    return { title, price, image };
  }

  function scrapeBestBuy() {
    return {
      title: getText(["div.sku-title h1", "h1.heading-5.v-fw-regular"]),
      price: getText([".priceView-hero-price span:first-child", ".priceView-customer-price span"]),
      image: getAttr(["img.primary-image", "img.zoom-image-container"], "src"),
    };
  }

  function scrapeTarget() {
    return {
      title: getText(['h1[data-test="product-title"]']),
      price: getText(['[data-test="product-price"]']),
      image: getAttr(['picture img', 'img[data-test="product-image"]'], "src"),
    };
  }

  function scrapeEtsy() {
    return {
      title: getText(["h1.wt-text-body-03", "h1"]),
      price: getText(['[data-buy-box-region="price"] .currency-value', ".wt-text-title-03"]),
      image: getAttr(['img[data-image-index="0"]', ".listing-page-image-carousel img"], "src"),
    };
  }

  function scrapeGeneric() {
// Open Graph is the most reliable cross-site standard
    const title = getMeta("og:title") || getMeta("twitter:title") || document.title || null;
    const image = getMeta("og:image") || getMeta("twitter:image") || null;
    const price =
      getText(['[itemprop="price"]', ".price", "#price", ".product-price", '[data-testid="product-price"]']) ||
      document.querySelector('meta[property="product:price:amount"]')?.content ||
      null;
    return { title, price, image };
  }

  //correct scraper
  function scrape() {
    let data;
    if      (host.includes("amazon."))   data = scrapeAmazon();
    else if (host.includes("ebay."))     data = scrapeEbay();
    else if (host.includes("walmart."))  data = scrapeWalmart();
    else if (host.includes("bestbuy."))  data = scrapeBestBuy();
    else if (host.includes("target."))   data = scrapeTarget();
    else if (host.includes("etsy."))     data = scrapeEtsy();
    else                                 data = scrapeGeneric();

    // Fill any missing fields with OG fallbacks
    // Ignore modal/overlay titles like "Added to cart"
    const ogTitle = getMeta("og:title") || "";
    const pageTitle = document.title || "";
    const badTitle = (t) => !t || ["added to cart","sign in","checkout","your cart"].some(b => t.toLowerCase().includes(b));
    data.title = !badTitle(data.title) ? data.title : !badTitle(ogTitle) ? ogTitle : !badTitle(pageTitle) ? pageTitle : "";
    data.image = data.image || getMeta("og:image") || "";

    // Normalise price string → numeric
    const raw = data.price?.replace(/[^0-9.]/g, "") ?? "";
    data.priceNumeric = raw ? parseFloat(raw) : null;
    data.url = location.href;

    return data;
  }


  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === "GET_PRODUCT") {
      sendResponse(scrape());
    }
    return true;
  });
})();
