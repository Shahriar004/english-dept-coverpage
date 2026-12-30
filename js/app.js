/* ==========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   MAIN APPLICATION CONTROLLER
   Version: 14
   Group Presentation Support
========================================== */


/* ==========================================
   01. APPLICATION CONFIGURATION
========================================== */

const KEY = 'baust-english-cover-v4';

const LAST = 4;


const VALID_THEMES = [
  'bw',
  'navy',
  'royal',
  'grey',
  'charcoal'
];


const VALID_LANGUAGES = [
  'en',
  'bn'
];


const VALID_TEMPLATES = [
  1,
  2,
  3,
  4,
  5
];


/* ==========================================
   02. DEFAULT APPLICATION STATE
========================================== */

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

  teachers: [
    LISTS.teachers.blank()
  ],

  students: [
    LISTS.students.blank()
  ]

});


let state = defaults();


/* ==========================================
   03. MAIN APPLICATION CONTROLLER
========================================== */

const App = {


  /* ========================================
     PRESENTATION TYPE DETECTION
  ======================================== */

  isPresentation() {

    return String(state.doc.type || '')

      .trim()

      .toLowerCase() === 'presentation report';

  },


  /* ========================================
     NORMALIZE SAVED LIST INFORMATION
  ======================================== */

  normalizeList(k) {

    const config = LISTS[k];

    if (!config) return;


    if (
      !Array.isArray(state[k]) ||
      !state[k].length
    ) {

      state[k] = [config.blank()];

      return;

    }


    state[k] = state[k].map(item => ({

      ...config.blank(),

      ...(
        item &&
        typeof item === 'object'
          ? item
          : {}
      )

    }));

  },


  /* ========================================
     SAVE APPLICATION STATE
  ======================================== */

  save() {

    try {

      localStorage.setItem(

        KEY,

        JSON.stringify(state)

      );

    } catch (e) {

      console.warn(
        'Unable to save application state.',
        e
      );

    }


    // Update live cover page preview

    if (document.getElementById('page')) {

      Preview.render(state);

    }

  },


  /* ========================================
     LOAD SAVED APPLICATION STATE
  ======================================== */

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

    if (
      !VALID_LANGUAGES.includes(state.coverLang)
    ) {

      state.coverLang = 'en';

    }


    // Validate color theme

    if (!VALID_THEMES.includes(state.theme)) {

      state.theme = 'bw';

    }


    // Validate academic template

    state.template = Number(state.template);


    if (
      !VALID_TEMPLATES.includes(state.template)
    ) {

      state.template = 1;

    }


    // Restore teacher and student information

    this.normalizeList('teachers');

    this.normalizeList('students');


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


  /* ========================================
     TOAST NOTIFICATION
  ======================================== */

  toast(t) {

    const el =
      document.getElementById('toast');


    if (!el) return;


    el.textContent = t;

    el.classList.add('show');


    clearTimeout(this._t);


    this._t = setTimeout(() => {

      el.classList.remove('show');

    }, 3200);

  },


  /* ========================================
     NAVIGATION LABELS
  ======================================== */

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


  /* ========================================
     SYNCHRONIZE DESIGN SELECTORS
  ======================================== */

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


  /* ========================================
     TEMPLATE SELECTION
  ======================================== */

  setTemplate(value) {

    const template = Number(value);


    if (!VALID_TEMPLATES.includes(template)) {

      return;

    }


    state.template = template;


    this.syncDesign();

    this.save();

  },


  /* ========================================
     COLOR THEME SELECTION
  ======================================== */

  setTheme(value) {

    const theme = String(value || 'bw')

      .trim()

      .toLowerCase();


    if (!VALID_THEMES.includes(theme)) {

      return;

    }


    state.theme = theme;


    this.syncDesign();

    this.save();

  },


  /* ========================================
     SHOW SELECTED FORM STEP
  ======================================== */

  show(n) {

    n = Math.max(

      1,

      Math.min(

        LAST,

        Math.trunc(Number(n)) || 1

      )

    );


    state.step = n;


    state.maxStep = Math.max(

      state.maxStep,

      n

    );


    // Display selected form section

    document.querySelectorAll('.step')

      .forEach(s => {

        s.hidden = +s.dataset.step !== n;

      });


    // Update navigation indicators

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


    // Calculate progress percentage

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


    // Update navigation and design

    this.labels();

    this.syncDesign();

    this.save();


    // Scroll to form section

    if (this._ready) {

      document.getElementById('create')

        .scrollIntoView({

          behavior: window.matchMedia(
            '(prefers-reduced-motion: reduce)'
          ).matches
            ? 'auto'
            : 'smooth',

          block: 'start'

        });

    }

  },


  /* ========================================
     STEP NAVIGATION VALIDATION
  ======================================== */

  go(n) {

    n = Math.max(

      1,

      Math.min(

        LAST,

        Math.trunc(Number(n)) || 1

      )

    );


    const root =
      document.getElementById('stepBox');


    // Validate all preceding steps before
    // moving forward

    if (n > state.step) {

      for (let s = 1; s < n; s++) {


        if (!Validation.check(s, state, root)) {

          this.show(s);


          this.toast(

            T('Please fix the highlighted fields.')

          );


          return;

        }

      }

    }


    this.show(n);

  },


  /* ========================================
     DOWNLOAD VALIDATION
  ======================================== */

  guard() {

    const root =
      document.getElementById('stepBox');


    // Validate all information before download

    for (let s = 1; s < LAST; s++) {


      if (!Validation.check(s, state, root)) {

        this.show(s);


        Validation.check(

          s,

          state,

          root

        );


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


  /* ========================================
     DOWNLOAD CONTROLLER
  ======================================== */

  async run(fn, label) {


    // Prevent duplicate download requests

    if (this._downloading) return;


    // Validate current document

    if (!this.guard()) return;


    this._downloading = true;


    const buttons = [

      document.getElementById('dlPdf'),

      document.getElementById('dlPng'),

      document.getElementById('dlDocx')

    ].filter(Boolean);


    buttons.forEach(button => {

      button.disabled = true;

    });


    try {


      // Ensure latest cover page is rendered

      this.save();


      // Generate selected download

      await fn();


      this.toast(

        label + ' ' + T('ready.')

      );


      // Update download counter separately

      try {

        await Counter.download();

      } catch (counterError) {

        console.warn(

          'Unable to update download counter.',

          counterError

        );

      }


    } catch (e) {


      console.error(e);


      this.toast(

        label + ': ' +

        (e.message || String(e))

      );


    } finally {


      this._downloading = false;


      buttons.forEach(button => {

        button.disabled = false;

      });

    }

  },


  /* ========================================
     WEBSITE INTERFACE LANGUAGE
  ======================================== */

  setLang(l) {

    if (!VALID_LANGUAGES.includes(l)) {

      return;

    }


    state.lang = l;


    applyLang();


    // Restore translated form labels
    // and presentation-specific fields

    Form.fill();


    this.labels();

    this.syncDesign();

    this.save();

  },


  /* ========================================
     INDEPENDENT COVER PAGE LANGUAGE
  ======================================== */

  setCoverLang(l) {

    if (!VALID_LANGUAGES.includes(l)) {

      return;

    }


    state.coverLang = l;


    this.syncDesign();

    this.save();

  },


  /* ========================================
     STANDARD SAMPLE INFORMATION
  ======================================== */

  standardSample() {

    const bn = state.coverLang === 'bn';


    Object.assign(state.doc, {

      type: 'Assignment',

      otherType: '',

      code: 'ENG2202',

      courseTitle: bn

        ? 'ইংরেজি ভাষার পরিচিতি'

        : 'Introduction to English',

      title: bn

        ? 'নমুনা অ্যাসাইনমেন্টের শিরোনাম'

        : 'Sample assignment title',

      expNo: '01',

      expDate: isoToday(),

      subDate: isoToday(),

      desc: ''

    });


    state.teachers = [{

      name: bn

        ? 'মোঃ নমুনা শিক্ষক'

        : 'Md. Sample Teacher',

      desig: 'Assistant Professor'

    }];


    state.students = [{

      name: bn

        ? 'নমুনা শিক্ষার্থীর নাম'

        : 'Sample Student Name',

      id: '0000000000000000',

      level: '2',

      term: 'I',

      batch: '21st'

    }];

  },


  /* ========================================
     GROUP PRESENTATION SAMPLE INFORMATION
  ======================================== */

  presentationSample() {

    const bn = state.coverLang === 'bn';


    Object.assign(state.doc, {

      type: 'Presentation Report',

      otherType: '',

      code: 'ENG2202',

      courseTitle: bn

        ? 'ইংরেজি ভাষা ও সাহিত্য'

        : 'English Language and Literature',

      title: bn

        ? 'ইংরেজি সাহিত্যের পরিচিতি'

        : 'Introduction to English Literature',

      expNo: '01',

      expDate: isoToday(),

      subDate: isoToday(),

      desc: ''

    });


    // Sample teacher

    state.teachers = [{

      name: bn

        ? 'মোঃ নমুনা শিক্ষক'

        : 'Md. Sample Teacher',

      desig: 'Assistant Professor'

    }];


    // Four sample presentation members

    state.students = [

      {

        ...LISTS.students.blank(),

        name: bn

          ? 'নমুনা শিক্ষার্থী ১'

          : 'Sample Student 01',

        id: '2508101'

      },

      {

        ...LISTS.students.blank(),

        name: bn

          ? 'নমুনা শিক্ষার্থী ২'

          : 'Sample Student 02',

        id: '2508102'

      },

      {

        ...LISTS.students.blank(),

        name: bn

          ? 'নমুনা শিক্ষার্থী ৩'

          : 'Sample Student 03',

        id: '2508103'

      },

      {

        ...LISTS.students.blank(),

        name: bn

          ? 'নমুনা শিক্ষার্থী ৪'

          : 'Sample Student 04',

        id: '2508104'

      }

    ];

  },


  /* ========================================
     FILL SAMPLE CONTROLLER
  ======================================== */

  sample() {


    // Automatically select sample type

    if (this.isPresentation()) {

      this.presentationSample();

    } else {

      this.standardSample();

    }


    // Refresh form and preview

    Form.fill();

    this.syncDesign();

    this.save();


    this.toast(

      T('Sample data filled.')

    );

  },


  /* ========================================
     RESET APPLICATION FORM
  ======================================== */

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


    Validation.clear(

      document.getElementById('stepBox')

    );


    this.syncDesign();

    this.show(1);


    this.toast(

      T('Form reset.')

    );

  },


  /* ========================================
     INITIALIZE APPLICATION
  ======================================== */

  init() {


    // Load previously saved information

    this.load();


    // Initialize form management

    Form.init();


    // Apply website language

    applyLang();


    const $ = id =>
      document.getElementById(id);


    /* ======================================
       NAVIGATION BUTTONS
    ====================================== */

    $('nextBtn').onclick = () => {

      this.go(state.step + 1);

    };


    $('backBtn').onclick = () => {

      this.show(state.step - 1);

    };


    /* ======================================
       STEP NAVIGATION
    ====================================== */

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


    /* ======================================
       SYNCHRONIZE DESIGN SETTINGS
    ====================================== */

    this.syncDesign();


    /* ======================================
       TEMPLATE SELECTION
    ====================================== */

    $('tplSel').onchange = e => {

      this.setTemplate(e.target.value);

    };


    /* ======================================
       COLOR THEME SELECTION
    ====================================== */

    $('themeSel').onchange = e => {

      this.setTheme(e.target.value);

    };


    /* ======================================
       COVER PAGE LANGUAGE
    ====================================== */

    $('coverLangSel').onchange = e => {

      this.setCoverLang(e.target.value);

    };


    /* ======================================
       PDF DOWNLOAD
    ====================================== */

    $('dlPdf').onclick = () => {

      this.run(

        () => Download.pdf(),

        'PDF'

      );

    };


    /* ======================================
       PNG DOWNLOAD
    ====================================== */

    $('dlPng').onclick = () => {

      this.run(

        () => Download.png(),

        'PNG'

      );

    };


    /* ======================================
       MICROSOFT WORD DOWNLOAD
    ====================================== */

    $('dlDocx').onclick = () => {

      this.run(

        () => Download.docx(),

        'Word'

      );

    };


    /* ======================================
       SAMPLE INFORMATION
    ====================================== */

    $('sampleBtn').onclick = () => {

      this.sample();

    };


    /* ======================================
       WEBSITE LANGUAGE SWITCHER
    ====================================== */

    document.querySelectorAll('#langSw button')

      .forEach(b => {


        b.onclick = () => {

          this.setLang(b.dataset.l);

        };

      });


    /* ======================================
       RESET FORM
    ====================================== */

    $('resetBtn').onclick = () => {

      this.reset();

    };


    /* ======================================
       HELP DIALOG
    ====================================== */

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


    /* ======================================
       DEVELOPER CREDITS
    ====================================== */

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


    /* ======================================
       CURRENT YEAR
    ====================================== */

    $('year').textContent =

      new Date().getFullYear();


    /* ======================================
       DEPARTMENT SOCIAL LINK
    ====================================== */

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


    /* ======================================
       RESPONSIVE LIVE PREVIEW
    ====================================== */

    window.addEventListener('load', () => {

      Preview.fit();

    });


    /* ======================================
       RESTORE SAVED APPLICATION STEP
    ====================================== */

    this.show(

      Math.min(

        state.step,

        state.maxStep

      )

    );


    this._ready = true;


    /* ======================================
       INITIALIZE VISITOR COUNTER
    ====================================== */

    Counter.init();

  }

};


/* ==========================================
   04. START APPLICATION
========================================== */

document.addEventListener(

  'DOMContentLoaded',

  () => {

    App.init();

  }

);


/* ==========================================
   END OF MAIN APPLICATION CONTROLLER
========================================== */
