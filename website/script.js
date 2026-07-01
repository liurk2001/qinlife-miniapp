const header = document.querySelector('[data-header]');
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const languageToggle = document.querySelector('[data-language-toggle]');
const translatableItems = document.querySelectorAll('[data-en]');
const mobileNavQuery = window.matchMedia('(max-width: 980px)');

translatableItems.forEach((item) => {
  item.dataset.zh = item.innerHTML;
});

const updateYears = () => {
  document.querySelectorAll('[data-year]').forEach((item) => {
    item.textContent = String(new Date().getFullYear());
  });
};

const setLanguage = (language) => {
  const isEnglish = language === 'en';
  document.documentElement.lang = isEnglish ? 'en' : 'zh-CN';
  translatableItems.forEach((item) => {
    item.innerHTML = isEnglish ? item.dataset.en : item.dataset.zh;
  });
  document.title = isEnglish
    ? 'Hehe Qin House | Qin Stay & Guqin Study in Dali'
    : '和合琴馆｜大理琴宿与古琴修习';
  if (languageToggle) {
    languageToggle.setAttribute('aria-label', isEnglish ? '切换为中文' : 'Switch to English');
  }
  updateYears();
};

const localizedMessage = (zh, en) => document.documentElement.lang === 'en' ? en : zh;

const websiteApiBase = window.QINLIFE_API_BASE || (location.protocol.startsWith('http') ? `${location.origin}/api/v1` : '');
const byPageKey = (pages, key) => pages.find((item) => item.pageKey === key) || {};
const bySection = (media, sectionKey, mediaType) => media
  .filter((item) => item.sectionKey === sectionKey && (!mediaType || item.mediaType === mediaType))
  .sort((a, b) => Number(a.sortOrder || a.id || 0) - Number(b.sortOrder || b.id || 0));
const assetSrc = (url) => {
  const text = String(url || '').trim();
  if (!text) return '';
  if (/^(https?:|data:|blob:|\/)/.test(text)) return text;
  return text;
};
const qrAssetSrc = (url) => {
  const src = assetSrc(url);
  return src.endsWith('wechat-ruanruan.jpg') ? src.replace('wechat-ruanruan.jpg', 'wechat-ruanruan-qr.jpg') : src;
};
const contactQrLabel = (contact) => contact.qrLabel || String(contact.name || '').replace(/^阮/, '').trim() || '微信';
const fontStacks = {
  lishu: 'var(--lishu)',
  songti: '"Songti SC", "STSong", "Noto Serif CJK SC", serif',
  sans: 'var(--sans)'
};
const setText = (selector, value) => {
  const node = document.querySelector(selector);
  if (node && value) node.textContent = value;
};
const applyTextStyle = (selector, fontFamily, fontSize) => {
  const node = document.querySelector(selector);
  if (!node) return;
  const stack = fontStacks[String(fontFamily || '').trim()];
  if (stack) node.style.fontFamily = stack;
  if (fontSize) node.style.fontSize = `${Number(fontSize)}px`;
};
const setPageCopy = (key, selectors, pages) => {
  const page = byPageKey(pages, key);
  setText(selectors.kicker, page.kicker);
  setText(selectors.title, page.title);
  setText(selectors.subtitle, page.subtitle || page.bodyText);
  applyTextStyle(selectors.title, page.titleFontFamily, page.titleFontSize);
  applyTextStyle(selectors.subtitle, page.bodyFontFamily, page.bodyFontSize);
};
const createPhotoFigure = (item) => {
  const figure = document.createElement('figure');
  const image = document.createElement('img');
  image.src = assetSrc(item.imageUrl);
  image.alt = item.title || '和合琴馆空间';
  image.loading = 'lazy';
  const caption = document.createElement('figcaption');
  const span = document.createElement('span');
  span.textContent = item.title || '';
  const small = document.createElement('small');
  small.textContent = item.subtitle || item.sectionKey || '';
  caption.append(span, small);
  figure.append(image, caption);
  return figure;
};
const buildPhotoMarquee = (root, figures) => {
  if (!root || !figures.length) return;
  root.innerHTML = '';
  root.photoItems = figures.map((figure) => {
    const image = figure.querySelector('img');
    return {
      src: image?.src || image?.getAttribute('src') || '',
      alt: image?.alt || '和合琴馆照片',
      caption: figure.querySelector('figcaption span')?.textContent || figure.querySelector('figcaption')?.textContent || ''
    };
  });
  const mid = Math.ceil(figures.length / 2);
  const rows = [
    { className: 'mobile-photo-track is-forward', items: figures.slice(0, mid) },
    { className: 'mobile-photo-track is-reverse', items: figures.slice(mid).length ? figures.slice(mid) : figures.slice(0, mid) },
  ];
  rows.forEach((row) => {
    const track = document.createElement('div');
    track.className = row.className;
    [...row.items, ...row.items, ...row.items].forEach((figure) => {
      track.append(figure.cloneNode(true));
    });
    root.append(track);
  });
};
const renderSpaceCards = (selector, items) => {
  const root = document.querySelector(selector);
  if (!root || !items.length) return;
  if (selector === '.mobile-photo-marquee') {
    buildPhotoMarquee(root, items.map(createPhotoFigure));
    return;
  }
  root.innerHTML = '';
  items.forEach((item, index) => {
    const figure = document.createElement('figure');
    figure.className = selector === '.space-grid' && index === 0 ? 'space-card large' : selector === '.space-grid' ? 'space-card' : '';
    const image = document.createElement('img');
    image.src = assetSrc(item.imageUrl);
    image.alt = item.title || '和合琴馆空间';
    image.loading = 'lazy';
    const caption = document.createElement('figcaption');
    if (selector === '.mobile-card-grid') {
      const span = document.createElement('span');
      span.textContent = item.title || '';
      const small = document.createElement('small');
      small.textContent = item.subtitle || item.sectionKey || '';
      caption.append(span, small);
    } else {
      caption.textContent = item.title || '';
    }
    figure.append(image, caption);
    root.append(figure);
  });
};
const renderVideos = (selector, items) => {
  const root = document.querySelector(selector);
  if (!root || !items.length) return;
  root.innerHTML = '';
  items.forEach((item) => {
    const figure = document.createElement('figure');
    const video = document.createElement('video');
    video.controls = true;
    video.preload = 'metadata';
    video.playsInline = true;
    video.setAttribute('webkit-playsinline', '');
    if (item.posterImage) video.poster = assetSrc(item.posterImage);
    const source = document.createElement('source');
    source.src = assetSrc(item.videoUrl);
    source.type = 'video/mp4';
    video.append(source);
    const caption = document.createElement('figcaption');
    caption.textContent = item.title || '';
    figure.append(video, caption);
    root.append(figure);
  });
  if (selector === '.mobile-video-list') setupMobileVideoCarousel(root);
};
const setupMobileVideoCarousel = (root = document.querySelector('.mobile-video-list')) => {
  if (!root || root.dataset.carouselReady === 'true' || reduceMotion) return;
  root.dataset.carouselReady = 'true';
  const cards = Array.from(root.querySelectorAll('figure'));
  if (cards.length < 2) return;
  cards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('video').forEach((video) => {
      video.controls = false;
      video.muted = true;
      video.tabIndex = -1;
    });
    root.append(clone);
  });
  let userPaused = false;
  let rafId = 0;
  let resumeTimer = 0;
  const originalWidth = () => {
    const firstClone = root.querySelector(`figure:nth-child(${cards.length + 1})`);
    return firstClone ? firstClone.offsetLeft - cards[0].offsetLeft : root.scrollWidth / 2;
  };
  const setPaused = (paused) => {
    window.clearTimeout(resumeTimer);
    userPaused = paused;
    root.classList.toggle('is-user-paused', paused);
    if (paused) {
      resumeTimer = window.setTimeout(() => {
        if (!activeVideo()) setPaused(false);
      }, 8000);
    }
  };
  const activeVideo = () => Array.from(root.querySelectorAll('video')).some((video) => !video.paused && !video.ended);
  const advance = () => {
    if (userPaused || activeVideo() || document.hidden) return;
    const loopWidth = originalWidth();
    if (loopWidth > 0 && root.scrollLeft >= loopWidth) root.scrollLeft -= loopWidth;
    root.scrollLeft += 0.42;
  };
  const tick = () => {
    advance();
    rafId = window.requestAnimationFrame(tick);
  };
  root.classList.add('is-looping');
  root.addEventListener('pointerdown', () => setPaused(true), { passive: true });
  root.addEventListener('touchstart', () => setPaused(true), { passive: true });
  root.addEventListener('pointerup', () => setPaused(true), { passive: true });
  root.addEventListener('touchend', () => setPaused(true), { passive: true });
  root.addEventListener('mouseleave', () => setPaused(false), { passive: true });
  root.querySelectorAll('video').forEach((video) => {
    video.addEventListener('play', () => setPaused(true));
    video.addEventListener('pause', () => setPaused(false));
    video.addEventListener('ended', () => setPaused(false));
  });
  window.cancelAnimationFrame(rafId);
  rafId = window.requestAnimationFrame(tick);
};
const renderContacts = (contacts) => {
  const contact = contacts[0];
  if (!contact) return;
  const phoneHref = contact.phone ? `tel:${contact.phone}` : '#';
  const qrs = contacts
    .filter((item) => item.wechatQr)
    .map((item) => `
      <span class="qr-card">
        <img src="${qrAssetSrc(item.wechatQr)}" alt="${contactQrLabel(item)}微信二维码" loading="lazy">
        <b>${contactQrLabel(item)}</b>
      </span>
    `)
    .join('');
  document.querySelectorAll('.contact-placeholder, .mobile-contact-list').forEach((root) => {
    root.innerHTML = `
      <div><dt>联系人</dt><dd>${contact.name || ''}</dd></div>
      <div><dt>电话</dt><dd><a href="${phoneHref}">${contact.phone || ''}</a></dd></div>
      <div><dt>地址</dt><dd>${contact.address || ''}</dd></div>
      <div class="wechat-contact mobile-qr-row"><dt>微信</dt><dd class="qr-list">${qrs}</dd></div>
    `;
  });
};
const enhanceStaticPhotoMarquee = () => {
  const root = document.querySelector('.mobile-photo-marquee');
  if (!root || root.querySelector('.mobile-photo-track')) return;
  const figures = Array.from(root.querySelectorAll('figure'));
  buildPhotoMarquee(root, figures);
};
const applyWebsiteDisplay = ({ pages = [], media = [], contacts = [] }) => {
  const top = byPageKey(pages, 'top');
  setText('#hero-title span', top.title);
  setText('.hero .eyebrow', top.kicker);
  setText('.hero-intro', top.subtitle || top.bodyText);

  setPageCopy('spaces', { kicker: '#mobile-spaces .eyebrow', title: '#mobile-spaces-title', subtitle: '#mobile-spaces .mobile-panel-copy p:not(.eyebrow)' }, pages);
  setPageCopy('video', { kicker: '#mobile-video .eyebrow', title: '#mobile-video-title', subtitle: '#mobile-video .mobile-panel-copy p:not(.eyebrow)' }, pages);
  setPageCopy('contact', { kicker: '#mobile-contact .eyebrow', title: '#mobile-contact-title', subtitle: '#mobile-contact .mobile-panel-copy p:not(.eyebrow)' }, pages);

  setPageCopy('spaces', { kicker: '#spaces .eyebrow', title: '#spaces-title', subtitle: '#spaces .section-heading p:last-child' }, pages);
  setPageCopy('video', { kicker: '#panorama .eyebrow', title: '#panorama-title', subtitle: '#panorama .section-heading p:last-child' }, pages);

  const spaceImages = bySection(media, 'spaces', 'image');
  const videos = bySection(media, 'video', 'video');
  renderSpaceCards('.space-grid', spaceImages);
  renderSpaceCards('.mobile-photo-marquee', spaceImages);
  renderVideos('.panorama-grid', videos);
  renderVideos('.mobile-video-list', videos);
  renderContacts(contacts);
};

enhanceStaticPhotoMarquee();
setupMobileVideoCarousel();

const loadWebsiteDisplay = async () => {
  if (!websiteApiBase) return;
  try {
    const response = await fetch(`${websiteApiBase}/website-display`);
    if (!response.ok) return;
    const body = await response.json();
    applyWebsiteDisplay(body?.data || body || {});
  } catch (error) {
    console.info('Website display API unavailable; using static content.');
  }
};

languageToggle?.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'en' ? 'zh-CN' : 'en');
});

const setHeaderState = () => {
  header?.classList.toggle('is-scrolled', window.scrollY > 30);
};

setHeaderState();
window.addEventListener('scroll', setHeaderState, { passive: true });

navToggle?.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!isOpen));
  nav?.classList.toggle('is-open', !isOpen);
});

nav?.querySelectorAll('a').forEach((link) => {
  link.dataset.desktopHref = link.getAttribute('href');
  link.addEventListener('click', () => {
    navToggle?.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  });
});

const syncNavTargets = () => {
  nav?.querySelectorAll('a[data-mobile-href]').forEach((link) => {
    link.setAttribute('href', mobileNavQuery.matches ? link.dataset.mobileHref : link.dataset.desktopHref);
  });
};

syncNavTargets();
mobileNavQuery.addEventListener?.('change', syncNavTargets);

const mobilePages = [
  document.getElementById('top'),
  document.getElementById('mobile-spaces'),
  document.getElementById('mobile-video'),
  document.getElementById('mobile-contact'),
].filter(Boolean);

const mobilePager = document.createElement('nav');
mobilePager.className = 'mobile-page-controls';
mobilePager.setAttribute('aria-label', '手机端分页导航');
mobilePager.innerHTML = `
  <button class="mobile-page-arrow mobile-page-arrow-up" type="button" data-mobile-page-prev aria-label="上一页"><span aria-hidden="true"></span></button>
  <div class="mobile-page-count" aria-live="polite"><b>1</b><i>/</i><span>${mobilePages.length}</span></div>
  <button class="mobile-page-arrow mobile-page-arrow-down" type="button" data-mobile-page-next aria-label="下一页"><span aria-hidden="true"></span></button>
`;
document.body.append(mobilePager);

const pageCountCurrent = mobilePager.querySelector('.mobile-page-count b');
const previousPageButton = mobilePager.querySelector('[data-mobile-page-prev]');
const nextPageButton = mobilePager.querySelector('[data-mobile-page-next]');
let currentMobilePage = 0;

const pageIndexFromHash = () => {
  const hash = window.location.hash.replace('#', '');
  const index = mobilePages.findIndex((page) => page.id === hash);
  return index >= 0 ? index : 0;
};

const setMobilePage = (index, options = {}) => {
  if (!mobilePages.length) return;
  const nextIndex = Math.max(0, Math.min(index, mobilePages.length - 1));
  currentMobilePage = nextIndex;

  mobilePages.forEach((page, pageIndex) => {
    const isActive = pageIndex === nextIndex;
    page.classList.toggle('is-mobile-page-active', isActive);
    page.setAttribute('aria-hidden', String(!isActive));
  });

  document.body.dataset.mobilePageTheme = mobilePages[nextIndex].id === 'top'
    ? 'hero'
    : mobilePages[nextIndex].classList.contains('mobile-video') ? 'dark' : 'light';
  if (pageCountCurrent) pageCountCurrent.textContent = String(nextIndex + 1);
  if (previousPageButton) previousPageButton.disabled = nextIndex === 0;
  if (nextPageButton) nextPageButton.disabled = nextIndex === mobilePages.length - 1;

  if (options.updateHash) {
    history.replaceState(null, '', `#${mobilePages[nextIndex].id}`);
  }
};

const syncMobilePager = () => {
  const isMobile = mobileNavQuery.matches;
  document.body.classList.toggle('mobile-pager-ready', isMobile);
  mobilePager.hidden = !isMobile;
  mobilePages.forEach((page) => page.classList.toggle('mobile-page', isMobile));
  if (isMobile) {
    setMobilePage(pageIndexFromHash());
  } else {
    mobilePages.forEach((page) => {
      page.classList.remove('mobile-page', 'is-mobile-page-active');
      page.removeAttribute('aria-hidden');
    });
    document.body.removeAttribute('data-mobile-page-theme');
  }
};

previousPageButton?.addEventListener('click', () => setMobilePage(currentMobilePage - 1, { updateHash: true }));
nextPageButton?.addEventListener('click', () => setMobilePage(currentMobilePage + 1, { updateHash: true }));

nav?.querySelectorAll('a[data-mobile-href]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!mobileNavQuery.matches) return;
    const targetId = (link.dataset.mobileHref || link.getAttribute('href') || '').replace('#', '');
    const targetIndex = mobilePages.findIndex((page) => page.id === targetId);
    if (targetIndex < 0) return;
    event.preventDefault();
    setMobilePage(targetIndex, { updateHash: true });
  });
});

document.querySelectorAll('.hero-routes a[data-mobile-href]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!mobileNavQuery.matches) return;
    const targetId = (link.dataset.mobileHref || '').replace('#', '');
    const targetIndex = mobilePages.findIndex((page) => page.id === targetId);
    if (targetIndex < 0) return;
    event.preventDefault();
    setMobilePage(targetIndex, { updateHash: true });
  });
});

window.addEventListener('keydown', (event) => {
  if (!mobileNavQuery.matches || document.body.classList.contains('dialog-open')) return;
  if (event.key === 'ArrowDown' || event.key === 'PageDown') {
    event.preventDefault();
    setMobilePage(currentMobilePage + 1, { updateHash: true });
  }
  if (event.key === 'ArrowUp' || event.key === 'PageUp') {
    event.preventDefault();
    setMobilePage(currentMobilePage - 1, { updateHash: true });
  }
});


let touchStartY = 0;
let touchStartX = 0;
let touchStartedAt = 0;
const swipeThreshold = 56;
const swipeMaxSideDrift = 80;
const isInteractiveTouch = (target) => Boolean(target?.closest?.('video, audio, button, a, input, textarea, select, dialog, .photo-lightbox'));

window.addEventListener('touchstart', (event) => {
  if (!mobileNavQuery.matches || document.body.classList.contains('dialog-open')) return;
  if (isInteractiveTouch(event.target)) return;
  if (event.touches.length !== 1) return;
  const touch = event.touches[0];
  touchStartY = touch.clientY;
  touchStartX = touch.clientX;
  touchStartedAt = Date.now();
}, { passive: true });

window.addEventListener('touchend', (event) => {
  if (!mobileNavQuery.matches || document.body.classList.contains('dialog-open')) return;
  if (isInteractiveTouch(event.target)) return;
  const touch = event.changedTouches?.[0];
  if (!touch || !touchStartedAt) return;
  const deltaY = touch.clientY - touchStartY;
  const deltaX = touch.clientX - touchStartX;
  const elapsed = Date.now() - touchStartedAt;
  touchStartedAt = 0;

  if (elapsed > 900 || Math.abs(deltaY) < swipeThreshold || Math.abs(deltaX) > swipeMaxSideDrift) return;
  setMobilePage(currentMobilePage + (deltaY < 0 ? 1 : -1), { updateHash: true });
}, { passive: true });

window.addEventListener('hashchange', () => {
  if (mobileNavQuery.matches) setMobilePage(pageIndexFromHash());
});

syncMobilePager();
mobileNavQuery.addEventListener?.('change', syncMobilePager);

let currentPhotoIndex = 0;
const getPhotoItems = () => {
  const root = document.querySelector('.mobile-photo-marquee');
  if (root?.photoItems?.length) return root.photoItems;
  const seen = new Set();
  return Array.from(document.querySelectorAll('.mobile-photo-marquee figure')).map((figure) => {
    const image = figure.querySelector('img');
    const src = image?.src || '';
    if (!src || seen.has(src)) return null;
    seen.add(src);
    return {
      src,
      alt: image?.alt || '和合琴馆照片',
      caption: figure.querySelector('figcaption span')?.textContent || figure.querySelector('figcaption')?.textContent || ''
    };
  }).filter(Boolean);
};
const renderPhotoLightbox = (lightbox) => {
  const items = getPhotoItems();
  const item = items[currentPhotoIndex];
  if (!item) return;
  const preview = lightbox.querySelector('img');
  const caption = lightbox.querySelector('figcaption');
  preview.src = item.src;
  preview.alt = item.alt || item.caption || '和合琴馆照片';
  caption.textContent = item.caption || '';
  caption.hidden = !item.caption;
};
const closePhotoLightbox = () => {
  const lightbox = document.querySelector('.photo-lightbox.is-visible');
  if (!lightbox) return;
  lightbox.classList.remove('is-visible');
  document.body.classList.remove('dialog-open');
};
const movePhotoLightbox = (direction) => {
  const items = getPhotoItems();
  if (!items.length) return;
  currentPhotoIndex = (currentPhotoIndex + direction + items.length) % items.length;
  const lightbox = document.querySelector('.photo-lightbox');
  if (lightbox) renderPhotoLightbox(lightbox);
};
const showPhotoLightbox = (image) => {
  if (!image?.src) return;
  const items = getPhotoItems();
  const index = items.findIndex((item) => item.src === image.src);
  currentPhotoIndex = index >= 0 ? index : 0;
  let lightbox = document.querySelector('.photo-lightbox');
  if (!lightbox) {
    lightbox = document.createElement('div');
    lightbox.className = 'photo-lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure>';
    document.body.append(lightbox);
    let startX = 0;
    let startY = 0;
    let moved = false;
    let ignoreNextClick = false;
    lightbox.addEventListener('touchstart', (event) => {
      const touch = event.touches?.[0];
      if (!touch) return;
      startX = touch.clientX;
      startY = touch.clientY;
      moved = false;
    }, { passive: true });
    lightbox.addEventListener('touchmove', (event) => {
      const touch = event.touches?.[0];
      if (!touch) return;
      if (Math.abs(touch.clientX - startX) > 10 || Math.abs(touch.clientY - startY) > 10) moved = true;
    }, { passive: true });
    lightbox.addEventListener('touchend', (event) => {
      const touch = event.changedTouches?.[0];
      if (!touch) return;
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;
      if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
        movePhotoLightbox(deltaX < 0 ? 1 : -1);
        ignoreNextClick = true;
        return;
      }
      if (!moved) closePhotoLightbox();
    }, { passive: true });
    lightbox.addEventListener('click', (event) => {
      if (ignoreNextClick) {
        ignoreNextClick = false;
        return;
      }
      closePhotoLightbox();
    });
  }
  renderPhotoLightbox(lightbox);
  lightbox.classList.add('is-visible');
  document.body.classList.add('dialog-open');
};

document.querySelector('.mobile-photo-marquee')?.addEventListener('click', (event) => {
  const figure = event.target.closest('figure');
  const image = figure?.querySelector('img');
  if (!image) return;
  showPhotoLightbox(image);
});

window.addEventListener('keydown', (event) => {
  if (!['Escape', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  const lightbox = document.querySelector('.photo-lightbox.is-visible');
  if (!lightbox) return;
  if (event.key === 'ArrowLeft') movePhotoLightbox(-1);
  else if (event.key === 'ArrowRight') movePhotoLightbox(1);
  else closePhotoLightbox();
});

const reveals = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  reveals.forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  reveals.forEach((item) => revealObserver.observe(item));
}

const parallaxItems = document.querySelectorAll('[data-parallax]');
let parallaxQueued = false;
const updateParallax = () => {
  parallaxItems.forEach((item) => {
    const rect = item.parentElement.getBoundingClientRect();
    const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
    item.style.transform = `translate3d(0, ${(progress - 0.5) * 90}px, 0)`;
  });
  parallaxQueued = false;
};

if (!reduceMotion && parallaxItems.length) {
  window.addEventListener('scroll', () => {
    if (!parallaxQueued) {
      requestAnimationFrame(updateParallax);
      parallaxQueued = true;
    }
  }, { passive: true });
  updateParallax();
}


const miniappMessage = () => localizedMessage(
  '当前网页先作为小程序入口提示。备案和微信开放标签完成后，可在微信内一键打开小程序；现在可先在微信搜索“大理和合琴馆”或添加页面中的微信咨询。',
  'This website currently shows the mini program entrance. After ICP filing and WeChat open-tag verification, it can launch the mini program directly in WeChat.'
);
let miniappToastTimer = null;
const showMiniappTip = () => {
  let toast = document.querySelector('[data-miniapp-toast]');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'miniapp-toast';
    toast.dataset.miniappToast = 'true';
    toast.setAttribute('role', 'status');
    document.body.append(toast);
  }
  toast.innerHTML = `<strong>${localizedMessage('小程序入口', 'Mini Program')}</strong><p>${miniappMessage()}</p>`;
  toast.classList.add('is-visible');
  clearTimeout(miniappToastTimer);
  miniappToastTimer = setTimeout(() => toast.classList.remove('is-visible'), 5200);
};

document.querySelectorAll('[data-open-miniapp-tip]').forEach((button) => {
  button.addEventListener('click', showMiniappTip);
});

const mobileBottomCta = document.createElement('nav');
mobileBottomCta.className = 'mobile-bottom-cta';
mobileBottomCta.setAttribute('aria-label', '手机端快捷入口');
mobileBottomCta.innerHTML = `
  <a href="#mobile-spaces">空间</a>
  <a href="#mobile-video">视频</a>
  <a href="#mobile-contact">联系</a>
`;
document.body.append(mobileBottomCta);
mobileBottomCta.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (!mobileNavQuery.matches) return;
    event.preventDefault();
    const href = event.currentTarget.getAttribute('href') || '#mobile-spaces';
    const targetIndex = mobilePages.findIndex((page) => page.id === href.replace('#', ''));
    if (targetIndex >= 0) setMobilePage(targetIndex, { updateHash: true });
  });
});
const dialogs = document.querySelectorAll('dialog');
let lastTrigger = null;

const closeDialog = (dialog) => {
  if (!dialog?.open) return;
  dialog.close();
  document.body.classList.remove('dialog-open');
  lastTrigger?.focus();
};

document.querySelectorAll('[data-open-dialog]').forEach((button) => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.openDialog);
    if (!dialog) return;
    lastTrigger = button;
    const requestedCourse = button.dataset.course;
    if (requestedCourse) {
      const courseSelect = dialog.querySelector('select[name="course"]');
      if (courseSelect) courseSelect.value = requestedCourse;
    }
    dialog.showModal();
    document.body.classList.add('dialog-open');
    dialog.querySelector('input, select, textarea')?.focus();
  });
});

dialogs.forEach((dialog) => {
  dialog.querySelector('[data-close-dialog]')?.addEventListener('click', () => closeDialog(dialog));
  dialog.addEventListener('click', (event) => {
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeDialog(dialog);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDialog(dialog);
  });
  dialog.addEventListener('close', () => document.body.classList.remove('dialog-open'));
});

const contactLooksValid = (value) => {
  const compact = value.replace(/\s/g, '');
  return compact.length >= 5 && /[\dA-Za-z\u4e00-\u9fff]/.test(compact);
};

document.querySelectorAll('[data-netlify-form]').forEach((form) => {
  const errorBox = form.querySelector('.form-error');
  const successBox = form.querySelector('.form-success');
  const submitButton = form.querySelector('.submit-button');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    let firstInvalid = null;
    let message = '';

    form.querySelectorAll('[required]').forEach((field) => {
      field.removeAttribute('aria-invalid');
      const isEmpty = field.type === 'checkbox' ? !field.checked : !field.value.trim();
      if (isEmpty) {
        field.setAttribute('aria-invalid', 'true');
        firstInvalid ||= field;
      }
    });

    const contact = form.elements.contact;
    if (contact?.value && !contactLooksValid(contact.value)) {
      contact.setAttribute('aria-invalid', 'true');
      firstInvalid ||= contact;
      message = localizedMessage('请填写有效的手机号码或微信号。', 'Please enter a valid phone number or WeChat ID.');
    }

    const date = form.elements.date;
    if (date?.value) {
      const selected = new Date(`${date.value}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selected < today) {
        date.setAttribute('aria-invalid', 'true');
        firstInvalid ||= date;
        message = localizedMessage('入住日期不能早于今天。', 'The arrival date cannot be earlier than today.');
      }
    }

    if (firstInvalid) {
      errorBox.textContent = message || localizedMessage('请填写所有标注为必填的内容。', 'Please complete all required fields.');
      errorBox.hidden = false;
      firstInvalid.focus();
      return;
    }

    errorBox.hidden = true;
    const languageField = form.elements.language;
    if (languageField) languageField.value = document.documentElement.lang;

    const isEnglish = document.documentElement.lang === 'en';
    submitButton.disabled = true;
    submitButton.textContent = isEnglish ? submitButton.dataset.loadingEn : submitButton.dataset.loadingZh;

    try {
      const formData = new FormData(form);
      const response = await fetch(form.getAttribute('action') || '/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString(),
      });

      if (!response.ok) throw new Error(`Submission failed with status ${response.status}`);

      form.reset();
      form.classList.add('is-success');
      successBox.hidden = false;
      successBox.focus();
    } catch (error) {
      console.error('Form submission failed:', error);
      errorBox.textContent = localizedMessage(
        '提交未成功，请检查网络后重试。若当前是本地预览，请在网站发布后测试真实提交。',
        'Submission failed. Please check your connection and try again. If this is a local preview, test again after the site is published.'
      );
      errorBox.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = isEnglish ? submitButton.dataset.en : submitButton.dataset.zh;
    }
  });

  form.addEventListener('input', (event) => {
    event.target.removeAttribute('aria-invalid');
    errorBox.hidden = true;
  });

  form.querySelector('[data-reset-form]')?.addEventListener('click', () => {
    form.reset();
    form.classList.remove('is-success');
    successBox.hidden = true;
    errorBox.hidden = true;
    form.querySelector('input, select, textarea')?.focus();
  });
});

const today = new Date();
document.querySelectorAll('input[type="date"]').forEach((input) => {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  input.min = `${year}-${month}-${day}`;
});

updateYears();
void loadWebsiteDisplay();
