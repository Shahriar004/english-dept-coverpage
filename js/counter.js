/* ==================================================
   BAUST ENGLISH COVER PAGE GENERATOR
   Anonymous Visitor & Download Counter
   Version 15 - Professional Footer Support
================================================== */

const Counter = {

  values: {
    views: null,
    downloads: null
  },


  /* ==========================================
     01. API BASE URL
  ========================================== */

  base() {

    const c = (window.SITE || {}).counter;

    return c && c.namespace
      ? 'https://abacus.jasoncameron.dev'
      : null;

  },


  /* ==========================================
     02. COUNTER NAMESPACE
  ========================================== */

  namespace() {

    const c = (window.SITE || {}).counter;

    return c && c.namespace
      ? String(c.namespace)
      : '';

  },


  /* ==========================================
     03. FETCH OR INCREMENT COUNTER
  ========================================== */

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


  /* ==========================================
     04. ENGLISH & BENGALI NUMBER FORMAT
  ========================================== */

  format(value) {

    if (value == null) return '–';

    const bn =

      typeof state !== 'undefined' &&

      state.lang === 'bn';

    return Number(value).toLocaleString(

      bn ? 'bn-BD' : 'en-US'

    );

  },


  /* ==========================================
     05. DISPLAY COUNTER VALUE
  ========================================== */

  show(id, value) {

    const el = document.getElementById(id);

    if (!el) return;

    el.textContent = this.format(value);

  },


  /* ==========================================
     06. UPDATE STATISTICS CARDS
  ========================================== */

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


  /* ==========================================
     07. INITIALIZE VISITOR COUNTER
  ========================================== */

  async init() {

    if (!this.base()) return;

    const stats = document.getElementById('stats');

    if (!stats) return;


    /* Display Statistics Section */

    stats.hidden = false;


    /* Session-Based Visitor Counting */

    let first = true;

    const sessionKey =
      `cpg-v-${this.namespace()}`;

    try {

      first = !sessionStorage.getItem(

        sessionKey

      );

    } catch (error) {}


    /* Fetch Visitor and Download Statistics */

    const [views, downloads] = await Promise.all([

      this.hit('views', first),

      this.hit('downloads', false)

    ]);


    /* Save Counter Values */

    this.values.views = views;

    this.values.downloads = downloads;


    /* Prevent Repeated Session Counting */

    if (first && views !== null) {

      try {

        sessionStorage.setItem(

          sessionKey,

          '1'

        );

      } catch (error) {}

    }


    /* Update Footer Statistics */

    this.render();


    /* Refresh Numbers on Language Change */

    document.querySelectorAll(

      '#langSw button'

    ).forEach(button => {

      button.addEventListener('click', () => {

        this.render();

      });

    });

  },


  /* ==========================================
     08. INCREMENT DOWNLOAD COUNTER
  ========================================== */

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


/* ==================================================
   END OF COUNTER.JS

   BAUST ENGLISH COVER PAGE GENERATOR
   VERSION 15
   PROFESSIONAL FOOTER SUPPORT
================================================== */
