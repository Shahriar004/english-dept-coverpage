/* ==========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   Anonymous Visitor & Download Counter
========================================== */

const Counter = {

  values: {
    views: null,
    downloads: null
  },


  /* API Base URL */

  base() {
    const c = (window.SITE || {}).counter;

    return c && c.namespace
      ? 'https://abacus.jasoncameron.dev'
      : null;
  },


  /* Counter Namespace */

  namespace() {
    const c = (window.SITE || {}).counter;

    return c && c.namespace
      ? String(c.namespace)
      : '';
  },


  /* Fetch or Increment Counter */

  async hit(key, up = false) {

    const base = this.base();

    if (!base) return null;

    const namespace = encodeURIComponent(
      this.namespace()
    );

    const action = up ? 'hit' : 'get';

    const url =
      `${base}/${action}/${namespace}/${encodeURIComponent(key)}`;

    const controller = new AbortController();

    const timer = setTimeout(() => {
      controller.abort();
    }, 8000);

    try {

      const response = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: controller.signal
      });

      if (response.status === 404 && !up) {
        return 0;
      }

      if (!response.ok) {
        return null;
      }

      const data = await response.json();

      return (
        typeof data.value === 'number' &&
        Number.isFinite(data.value)
      ) ? data.value : null;

    } catch (error) {

      return null;

    } finally {

      clearTimeout(timer);

    }

  },


  /* Format English or Bengali Numbers */

  format(value) {

    if (value == null) return '–';

    const bn =
      typeof state !== 'undefined' &&
      state.lang === 'bn';

    return Number(value).toLocaleString(
      bn ? 'bn-BD' : 'en-US'
    );

  },


  /* Display Counter */

  show(id, value) {

    const el = document.getElementById(id);

    if (!el) return;

    el.textContent = this.format(value);

  },


  /* Refresh Counter Display */

  render() {

    this.show(
      'cViews',
      this.values.views
    );

    this.show(
      'cDl',
      this.values.downloads
    );

  },


  /* Initialize Visitor Counter */

  async init() {

    if (!this.base()) return;

    const stats = document.getElementById('stats');

    if (!stats) return;

    stats.hidden = false;

    let first = true;

    const sessionKey =
      `cpg-v-${this.namespace()}`;

    try {

      first = !sessionStorage.getItem(
        sessionKey
      );

    } catch (error) {}

    const [views, downloads] = await Promise.all([

      this.hit('views', first),

      this.hit('downloads', false)

    ]);

    this.values.views = views;
    this.values.downloads = downloads;

    if (first && views !== null) {

      try {

        sessionStorage.setItem(
          sessionKey,
          '1'
        );

      } catch (error) {}

    }

    this.render();

    /* Refresh numbers when website language changes */

    document.querySelectorAll(
      '#langSw button'
    ).forEach(button => {

      button.addEventListener('click', () => {

        this.render();

      });

    });

  },


  /* Increment Successful Download Counter */

  async download() {

    if (!this.base()) return;

    const value = await this.hit(
      'downloads',
      true
    );

    if (value !== null) {

      this.values.downloads = value;

    }

    this.render();

  }

};