const Preview = {

  render(s) {

    const p = document.getElementById('page');

    if (!p || !s) return;

    // Select a valid template
    const template = Templates[s.template]
      ? s.template
      : 1;

    // Detect cover page language
    const isBangla = s.coverLang === 'bn';

    // Compact layout for multiple students or teachers
    const isDense =
      s.students.length > 2 ||
      s.teachers.length > 2;

    // Apply template and language classes
    p.className =
      `page t${template}` +
      (isDense ? ' dense' : '') +
      (isBangla ? ' lang-bn' : '');

    // Set cover page language
    p.setAttribute('lang', isBangla ? 'bn' : 'en');

    p.setAttribute('dir', 'ltr');

    // Apply selected color theme
    p.style.setProperty(
      '--c',
      THEMES[s.theme] || THEMES.navy
    );

    // Render selected cover page template
    p.innerHTML = Templates[template](s);

    // Fit preview inside the available space
    this.fit();

  },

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
      f.clientWidth - paddingLeft - paddingRight;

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


// Update preview when browser size changes
window.addEventListener('resize', () => {

  Preview.fit();

});


// Update preview after fonts are loaded
if (document.fonts && document.fonts.ready) {

  document.fonts.ready.then(() => {

    Preview.fit();

  });

}