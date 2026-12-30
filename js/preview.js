/* =========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   LIVE PREVIEW SYSTEM
========================================= */

const Preview = {

  /* =========================================
     COLOR THEME CONFIGURATION
  ========================================= */

  colors: {
    bw: '#000000',
    navy: '#0b2447',
    royal: '#1d4ed8',
    grey: '#555555',
    charcoal: '#333333'
  },


  /* =========================================
     APPLY COLOR THEME
  ========================================= */

  applyTheme(theme) {

    const p = document.getElementById('page');

    if (!p) return;

    const selectedTheme = String(theme || 'bw')
      .trim()
      .toLowerCase();

    const color = this.colors[selectedTheme]
      || this.colors.bw;

    p.style.setProperty('--c', color);

    p.style.setProperty('--theme-color', color);

    p.setAttribute('data-theme', selectedTheme);

  },


  /* =========================================
     RENDER LIVE COVER PAGE
  ========================================= */

  render(s) {

    const p = document.getElementById('page');

    if (!p || !s) return;


    // Select a valid template

    const template = Templates[s.template]
      ? s.template
      : 1;


    // Detect cover page language

    const isBangla = s.coverLang === 'bn';


    // Safely detect student and teacher lists

    const students = Array.isArray(s.students)
      ? s.students
      : [];

    const teachers = Array.isArray(s.teachers)
      ? s.teachers
      : [];


    // Compact layout for multiple entries

    const isDense =
      students.length > 2 ||
      teachers.length > 2;


    // Apply template and language classes

    p.className =
      `page t${template}` +
      (isDense ? ' dense' : '') +
      (isBangla ? ' lang-bn' : '');


    // Set cover page language

    p.setAttribute(
      'lang',
      isBangla ? 'bn' : 'en'
    );

    p.setAttribute('dir', 'ltr');


    // Render selected template

    p.innerHTML = Templates[template](s);


    // Apply selected color theme

    this.applyTheme(s.theme);


    // Update preview dimensions

    this.fit();

  },


  /* =========================================
     RESPONSIVE PREVIEW SCALING
  ========================================= */

  fit() {

    const f = document.getElementById('frame');

    const sc = document.getElementById('scaler');

    if (!f || !sc || !f.offsetWidth) return;


    // Original A4 preview dimensions

    const pageWidth = 794;

    const pageHeight = 1123;


    // Calculate available preview width

    const cs = getComputedStyle(f);

    const paddingLeft =
      parseFloat(cs.paddingLeft) || 0;

    const paddingRight =
      parseFloat(cs.paddingRight) || 0;


    const availableWidth =
      f.clientWidth -
      paddingLeft -
      paddingRight;


    if (availableWidth <= 0) return;


    // Calculate responsive scale

    const k = Math.min(
      1,
      availableWidth / pageWidth
    );


    // Apply preview scaling

    sc.style.transform = `scale(${k})`;

    sc.style.width = pageWidth * k + 'px';

    sc.style.height = pageHeight * k + 'px';

    sc.style.margin = '0 auto';

  }

};


/* =========================================
   INSTANT COLOR THEME UPDATE
========================================= */

document.addEventListener('change', function (e) {

  if (e.target.id !== 'themeSel') return;

  const selectedTheme = e.target.value;

  if (typeof state !== 'undefined' && state) {

    state.theme = selectedTheme;

  }

  Preview.applyTheme(selectedTheme);

});


/* =========================================
   RESPONSIVE WINDOW RESIZE
========================================= */

window.addEventListener('resize', () => {

  Preview.fit();

});


/* =========================================
   UPDATE AFTER FONT LOADING
========================================= */

if (document.fonts && document.fonts.ready) {

  document.fonts.ready.then(() => {

    Preview.fit();

  });

}
