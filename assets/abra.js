(() => {
  const isAbraActive = () => {
    return document.body.classList.contains('abra--activated') || 
           document.body.classList.contains('abra--applied');
  };

  const hasYmqItems = () => {
    return document.querySelector('.ymq-option-value-item') !== null;
  };

  const applyDataAttributes = async () => {
    const items = document.querySelectorAll('.ymq-option-value-item');
    
    for (const item of items) {
      const input = item.querySelector('input[ymq-option-variant]');
      if (!input) continue;

      const variantId = input.getAttribute('ymq-option-variant');
      const productName = item.querySelector('.ymq-option-value')?.textContent?.trim();
      
      if (variantId) item.setAttribute('data-variant-id', variantId);
      if (!productName) continue;

      try {
        const res = await fetch(`/search/suggest.json?q=${encodeURIComponent(productName.split(' ').slice(0, 5).join(' '))}&resources[type]=product&resources[limit]=1`);
        const data = await res.json();
        const url = data.resources?.results?.products?.[0]?.url;
        if (!url) continue;

        const handle = url.match(/\/products\/([^?#\/]+)/)?.[1];
        if (!handle) continue;

        item.querySelector('a.ymq-abra-product-link')?.remove();
        
        const link = document.createElement('a');
        link.href = url;
        link.className = 'ymq-abra-product-link';
        link.style.cssText = 'display:none!important';
        link.setAttribute('aria-hidden', 'true');
        item.insertBefore(link, item.firstChild);

        item.setAttribute('data-product-handle', handle);
        item.querySelectorAll('[data-product-handle]').forEach(el => {
          el.setAttribute('data-product-handle', handle);
          el.setAttribute('data-variant-id', variantId);
        });
      } catch {}
    }

    window.Abra?.render?.();
  };

  const runWhenReady = () => {
    if (isAbraActive() && hasYmqItems()) {
      setTimeout(applyDataAttributes, 500);
      return true;
    }
    return false;
  };

  const init = () => {
    if (runWhenReady()) return;

    const observer = new MutationObserver(() => {
      if (runWhenReady()) {
        observer.disconnect();
      }
    });

    observer.observe(document.body, { 
      attributes: true, 
      attributeFilter: ['class'],
      childList: true,
      subtree: true
    });
  };

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();