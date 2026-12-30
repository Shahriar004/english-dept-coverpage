/* =========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   MAIN APPLICATION
========================================= */

const KEY = 'baust-english-cover-v4';

const LAST = 4;

const VALID_THEMES = [
  'bw',
  'navy',
  'royal',
  'grey',
  'charcoal'
];

const VALID_LANGUAGES = ['en', 'bn'];

const VALID_TEMPLATES = [1, 2, 3, 4, 5];


/* =========================================
   DEFAULT APPLICATION STATE
========================================= */

const defaults = () => ({

  step: 1,

  maxStep: 1,

  template: 1,

  theme: 'bw',

  lang: 'en',

  coverLang: 'en',

  doc: {

    type: '',

    otherType: '',

    code: '',

    courseTitle: '',

    title: '',

    expNo: '',

    expDate: '',

    subDate: isoToday(),

    desc: ''

  },

  teachers: [LISTS.teachers.blank()],

  students: [LISTS.students.blank()]

});


let state = defaults();


/* =========================================
   MAIN APPLICATION CONTROLLER
========================================= */

const App = {


  /* =======================================
     SAVE APPLICATION STATE
  ======================================= */

  save() {

    try {

      localStorage.setItem(
        KEY,
        JSON.stringify(state)
      );

    } catch (e) {

      console.warn('Unable to save application state.', e);

    }

    if (document.getElementById('page')) {

      Preview.render(state);

    }

  },


  /* =======================================
     LOAD SAVED APPLICATION STATE
  ======================================= */

  load() {

    const initial = defaults();

    try {

      const saved = JSON.parse(
        localStorage.getItem(KEY)
      );

      if (saved && saved.doc) {

        state = {

          ...initial,

          ...saved,

          doc: {

            ...initial.doc,

            ...saved.doc

          }

        };

      }

    } catch (e) {

      state = initial;

    }


    // Validate website language

    if (!VALID_LANGUAGES.includes(state.lang)) {

      state.lang = 'en';

    }


    // Validate cover page language

    if (!VALID_LANGUAGES.includes(state.coverLang)) {

      state.coverLang = 'en';

    }


    // Validate saved color theme

    if (!VALID_THEMES.includes(state.theme)) {

      state.theme = 'bw';

    }


    // Validate saved template

    state.template = Number(state.template);

    if (!VALID_TEMPLATES.includes(state.template)) {

      state.template = 1;

    }


    // Validate teachers

    if (
      !Array.isArray(state.teachers) ||
      !state.teachers.length
    ) {

      state.teachers = [LISTS.teachers.blank()];

    }


    // Validate students

    if (
      !Array.isArray(state.students) ||
      !state.students.length
    ) {

      state.students = [LISTS.students.blank()];

    }


    // Validate navigation steps

    state.step = Math.max(
      1,
      Math.min(
        LAST,
        Math.trunc(Number(state.step)) || 1
      )
    );

    state.maxStep = Math.max(
      state.step,
      Math.min(
        LAST,
        Math.trunc(Number(state.maxStep)) || 1
      )
    );

  },


  /* =======================================
     TOAST NOTIFICATION
  ======================================= */

  toast(t) {

    const el = document.getElementById('toast');

    if (!el) return;

    el.textContent = t;

    el.classList.add('show');

    clearTimeout(this._t);

    this._t = setTimeout(() => {

      el.classList.remove('show');

    }, 3200);

  },


  /* =======================================
     NAVIGATION LABELS
  ======================================= */

  labels() {

    const nextBtn =
      document.getElementById('nextBtn');

    if (!nextBtn) return;

    nextBtn.textContent = T(

      state.step === LAST - 1
        ? 'Design'
        : 'Next'

    );

  },


  /* =======================================
     SYNCHRONIZE DESIGN SELECTORS
  ======================================= */

  syncDesign() {

    const tplSel =
      document.getElementById('tplSel');

    const themeSel =
      document.getElementById('themeSel');

    const coverLangSel =
      document.getElementById('coverLangSel');


    if (tplSel) {

      tplSel.value = String(state.template);

    }

    if (themeSel) {

      themeSel.value = state.theme;

    }

    if (coverLangSel) {

      coverLangSel.value = state.coverLang;

    }

  },


  /* =======================================
     TEMPLATE SELECTION
  ======================================= */

  setTemplate(value) {

    const template = Number(value);

    if (!VALID_TEMPLATES.includes(template)) {

      return;

    }

    state.template = template;

    this.syncDesign();

    this.save();

  },


  /* =======================================
     COLOR THEME SELECTION
  ======================================= */

  setTheme(value) {

    const theme = String(value || 'bw')
      .trim()
      .toLowerCase();


    // Validate selected theme

    if (!VALID_THEMES.includes(theme)) {

      return;

    }


    // Update application state

    state.theme = theme;


    // Synchronize selected theme

    this.syncDesign();


    // Save and render the updated preview

    this.save();

  },


  /* =======================================
     SHOW SELECTED FORM STEP
  ======================================= */

  show(n) {

    n = Math.max(
      1,
      Math.min(LAST, Math.trunc(Number(n)) || 1)
    );

    state.step = n;

    state.maxStep = Math.max(
      state.maxStep,
      n
    );


    document.querySelectorAll('.step')
      .forEach(s => {

        s.hidden = +s.dataset.step !== n;

      });


    document.querySelectorAll('#steps li')
      .forEach((li, i) => {

        li.classList.toggle(
          'active',
          i + 1 === n
        );

        li.classList.toggle(

          'done',

          i + 1 !== n &&
          i + 1 <= state.maxStep

        );

        if (li.firstElementChild) {

          li.firstElementChild.disabled =
            i + 1 > state.maxStep;

        }

      });


    const pct = n === LAST

      ? 100

      : Math.round(
          (n - 1) * 100 / (LAST - 1)
        );


    document.getElementById('pct')
      .textContent = pct + '%';


    document.getElementById('barFill')
      .style.width = pct + '%';


    document.getElementById('backBtn')
      .style.visibility =
        n === 1 ? 'hidden' : 'visible';


    document.getElementById('nextBtn')
      .style.visibility =
        n === LAST ? 'hidden' : 'visible';


    this.labels();

    this.syncDesign();

    this.save();


    if (this._ready) {

      document.getElementById('create')
        .scrollIntoView({

          behavior: 'smooth',

          block: 'start'

        });

    }

  },


  /* =======================================
     STEP VALIDATION
  ======================================= */

  go(n) {

    n = Math.max(
      1,
      Math.min(LAST, Math.trunc(Number(n)) || 1)
    );

    const root =
      document.getElementById('stepBox');


    for (let s = state.step; s < n; s++) {

      if (!Validation.check(s, state, root)) {

        this.show(s);

        this.toast(

          T('Please fix the highlighted fields.')

        );

        return;

      }

    }

    this.show(n);

  },


  /* =======================================
     DOWNLOAD VALIDATION
  ======================================= */

  guard() {

    const root =
      document.getElementById('stepBox');


    for (let s = 1; s < LAST; s++) {

      if (!Validation.check(s, state, root)) {

        this.show(s);

        Validation.check(s, state, root);

        this.toast(

          T(
            'Please fill in all information before downloading.'
          )

        );

        return false;

      }

    }

    return true;

  },


  /* =======================================
     DOWNLOAD CONTROLLER
  ======================================= */

  async run(fn, label) {

    if (!this.guard()) return;

    try {

      // Ensure the latest design is rendered

      this.save();

      await fn();

      this.toast(

        label + ' ' + T('ready.')

      );

      Counter.download();

    } catch (e) {

      console.error(e);

      this.toast(

        label + ': ' +
        (e.message || String(e))

      );

    }

  },


  /* =======================================
     WEBSITE INTERFACE LANGUAGE
  ======================================= */

  setLang(l) {

    if (!VALID_LANGUAGES.includes(l)) {

      return;

    }

    state.lang = l;

    applyLang();

    Form.fill();

    this.labels();

    this.syncDesign();

    this.save();

  },


  /* =======================================
     INDEPENDENT COVER PAGE LANGUAGE
  ======================================= */

  setCoverLang(l) {

    if (!VALID_LANGUAGES.includes(l)) {

      return;

    }

    state.coverLang = l;

    this.syncDesign();

    this.save();

  },


  /* =======================================
     SAMPLE ACADEMIC INFORMATION
  ======================================= */

  sample() {

    Object.assign(state.doc, {

      type: 'Assignment',

      otherType: '',

      code: 'ENG2202',

      courseTitle:

        state.coverLang === 'bn'

          ? 'ইংরেজি ভাষার পরিচিতি'

          : 'Introduction to English',


      title:

        state.coverLang === 'bn'

          ? 'নমুনা অ্যাসাইনমেন্টের শিরোনাম'

          : 'Sample assignment title',


      expNo: '01',

      expDate: isoToday(),

      subDate: isoToday(),

      desc: ''

    });


    state.teachers = [{

      name:

        state.coverLang === 'bn'

          ? 'মোঃ নমুনা শিক্ষক'

          : 'Md. Sample Teacher',

      desig: 'Assistant Professor'

    }];


    state.students = [{

      name:

        state.coverLang === 'bn'

          ? 'নমুনা শিক্ষার্থীর নাম'

          : 'Sample Student Name',

      id: '0000000000000000',

      level: '2',

      term: 'I',

      batch: '21st'

    }];


    Form.fill();

    this.syncDesign();

    this.save();

    this.toast(

      T('Sample data filled.')

    );

  },


  /* =======================================
     RESET APPLICATION FORM
  ======================================= */

  reset() {

    if (!confirm(

      T(
        'Reset the form? All entered information will be deleted.'
      )

    )) {

      return;

    }


    const currentLang = state.lang;

    const currentCoverLang = state.coverLang;


    state = {

      ...defaults(),

      lang: currentLang,

      coverLang: currentCoverLang

    };


    Form.fill();

    applyLang();

    this.syncDesign();

    this.show(1);

    this.toast(

      T('Form reset.')

    );

  },


  /* =======================================
     INITIALIZE APPLICATION
  ======================================= */

  init() {

    this.load();

    Form.init();

    applyLang();


    const $ = id =>
      document.getElementById(id);


    /* Navigation buttons */

    $('nextBtn').onclick = () => {

      this.go(state.step + 1);

    };


    $('backBtn').onclick = () => {

      this.show(state.step - 1);

    };


    /* Step navigation */

    document.querySelectorAll('#steps button')
      .forEach(b => {

        b.onclick = () => {

          const n = +b.dataset.step;

          if (n > state.step) {

            this.go(n);

          } else {

            this.show(n);

          }

        };

      });


    /* Synchronize saved design settings */

    this.syncDesign();


    /* Template selection */

    $('tplSel').onchange = e => {

      this.setTemplate(e.target.value);

    };


    /* Color theme selection */

    $('themeSel').onchange = e => {

      this.setTheme(e.target.value);

    };


    /* Cover page language selection */

    $('coverLangSel').onchange = e => {

      this.setCoverLang(e.target.value);

    };


    /* PDF download */

    $('dlPdf').onclick = () => {

      this.run(

        () => Download.pdf(),

        'PDF'

      );

    };


    /* PNG download */

    $('dlPng').onclick = () => {

      this.run(

        () => Download.png(),

        'PNG'

      );

    };


    /* Microsoft Word download */

    $('dlDocx').onclick = () => {

      this.run(

        () => Download.docx(),

        'Word'

      );

    };


    /* Sample data */

    $('sampleBtn').onclick = () => {

      this.sample();

    };


    /* Website language switcher */

    document.querySelectorAll('#langSw button')
      .forEach(b => {

        b.onclick = () => {

          this.setLang(b.dataset.l);

        };

      });


    /* Reset form */

    $('resetBtn').onclick = () => {

      this.reset();

    };


    /* Help dialog */

    const dlg = $('helpDlg');

    const cfg = window.SITE || {};


    document.querySelectorAll('[data-help]')
      .forEach(b => {

        b.onclick = () => {

          if (dlg && !dlg.open) {

            dlg.showModal();

          }

        };

      });


    $('helpClose').onclick = () => {

      if (dlg && dlg.open) {

        dlg.close();

      }

    };


    /* Developer credits */

    $('credits').innerHTML =

      (cfg.credits || [])

        .map(c => `

          <li>

            <b>${esc(c.name)}</b> —

            <a href="mailto:${esc(c.email)}">

              ${esc(c.email)}

            </a>

          </li>

        `)

        .join('');


    /* Current year */

    $('year').textContent =
      new Date().getFullYear();


    /* Department social link */

    const soc = $('social');


    if (cfg.deptPageUrl) {

      soc.href = cfg.deptPageUrl;

    } else {

      soc.onclick = e => {

        e.preventDefault();

        this.toast(

          T(
            'Department page link is not added yet.'
          )

        );

      };

    }


    /* Update preview after page loading */

    window.addEventListener('load', () => {

      Preview.fit();

    });


    /* Restore saved application step */

    this.show(

      Math.min(

        state.step,

        state.maxStep

      )

    );


    this._ready = true;


    /* Initialize visitor counter */

    Counter.init();

  }

};


/* =========================================
   START APPLICATION
========================================= */

document.addEventListener(
  'DOMContentLoaded',
  () => {

    App.init();

  }
);
