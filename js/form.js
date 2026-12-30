/* ==========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   FORM MANAGEMENT SYSTEM
   Version: 14
========================================== */


/* ==========================================
   TEACHER DESIGNATIONS
========================================== */

const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer'
];


/* ==========================================
   FORM FIELD CONFIGURATION
========================================== */

const LISTS = {

  teachers: {

    box: 'teacherList',

    title: 'Teacher',

    fields: [
      ['name', 'Teacher name'],
      ['desig', 'Designation']
    ],

    blank: () => ({
      name: '',
      desig: ''
    })

  },


  students: {

    box: 'studentList',

    title: 'Student',

    // Standard academic document fields
    fields: [
      ['name', 'Student name'],
      ['id', 'Student ID'],
      ['level', 'Level'],
      ['term', 'Term'],
      ['batch', 'Batch']
    ],

    // Presentation-specific fields
    presentationFields: [
      ['name', 'Student name'],
      ['id', 'Student ID']
    ],

    // Preserve all information when switching
    // between different document types
    blank: () => ({
      name: '',
      id: '',
      level: '',
      term: '',
      batch: ''
    })

  }

};


/* ==========================================
   FORM MANAGEMENT
========================================== */

const Form = {


  /* ========================================
     01. INITIALIZE FORM
  ======================================== */

  init() {

    document.querySelectorAll('[data-k]').forEach(el => {

      el.addEventListener('input', () => {

        const key = el.dataset.k;

        state.doc[key] = el.value;


        // Update document-specific fields
        if (key === 'type') {

          this.toggleOther();

          // Automatically update student fields
          this.renderList('students');

        }


        // Save information and update preview
        App.save();

      });

    });


    // Add teacher
    document.getElementById('addTeacher').onclick =
      () => this.add('teachers');


    // Add student
    document.getElementById('addStudent').onclick =
      () => this.add('students');


    // Load existing information
    this.fill();

  },


  /* ========================================
     02. PRESENTATION TYPE DETECTION
  ======================================== */

  isPresentation() {

    return String(state.doc.type || '')
      .trim()
      .toLowerCase() === 'presentation report';

  },


  /* ========================================
     03. GET ACTIVE FORM FIELDS
  ======================================== */

  getFields(k) {

    const L = LISTS[k];

    if (!L) return [];


    // Only Name and ID for Presentation Report
    if (
      k === 'students' &&
      this.isPresentation()
    ) {

      return L.presentationFields;

    }


    // Standard fields for all other documents
    return L.fields;

  },


  /* ========================================
     04. FILL EXISTING FORM DATA
  ======================================== */

  fill() {

    document.querySelectorAll('[data-k]').forEach(el => {

      el.value = state.doc[el.dataset.k] || '';

    });


    this.toggleOther();


    Object.keys(LISTS).forEach(k => {

      this.renderList(k);

    });

  },


  /* ========================================
     05. CUSTOM DOCUMENT TYPE
  ======================================== */

  toggleOther() {

    const otherWrap =
      document.getElementById('otherWrap');

    if (!otherWrap) return;

    otherWrap.hidden =
      state.doc.type !== 'Other';

  },


  /* ========================================
     06. ADD TEACHER OR STUDENT
  ======================================== */

  add(k) {

    if (!LISTS[k]) return;

    if (!Array.isArray(state[k])) {

      state[k] = [];

    }


    state[k].push(LISTS[k].blank());


    // Render updated form
    this.renderList(k);


    // Save and refresh preview
    App.save();

  },


  /* ========================================
     07. REMOVE TEACHER OR STUDENT
  ======================================== */

  remove(k, i) {

    if (!LISTS[k]) return;

    if (!Array.isArray(state[k])) return;


    // Always keep at least one entry
    if (state[k].length <= 1) return;


    // Validate entry index
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i >= state[k].length
    ) return;


    state[k].splice(i, 1);


    // Render updated form
    this.renderList(k);


    // Save and refresh preview
    App.save();

  },


  /* ========================================
     08. LOCALIZED ENTRY NUMBER
  ======================================== */

  entryNumber(i) {

    const number = String(i + 1);


    if (state.lang === 'bn') {

      return number.replace(
        /[0-9]/g,
        n => '০১২৩৪৫৬৭৮৯'[Number(n)]
      );

    }


    return number;

  },


  /* ========================================
     09. CREATE DESIGNATION DROPDOWN
  ======================================== */

  createDesignation(value) {

    const select =
      document.createElement('select');


    // Default option
    const defaultOption =
      document.createElement('option');

    defaultOption.value = '';

    defaultOption.textContent =
      T('Select designation');

    select.append(defaultOption);


    // Available designations
    DESIGNATIONS.forEach(x => {

      const option =
        document.createElement('option');


      // Preserve original English value
      option.value = x;


      // Display according to website language
      option.textContent = state.lang === 'bn'

        ? (
            typeof COVER_BN !== 'undefined'
              ? (COVER_BN[x] || x)
              : x
          )

        : x;


      select.append(option);

    });


    select.value = value || '';


    return select;

  },


  /* ========================================
     10. CREATE TEXT INPUT
  ======================================== */

  createInput(value) {

    const input =
      document.createElement('input');


    input.type = 'text';


    // Supports Bengali and English Unicode
    input.dir = 'auto';


    input.value = value || '';


    return input;

  },


  /* ========================================
     11. RENDER TEACHER AND STUDENT LIST
  ======================================== */

  renderList(k) {

    const L = LISTS[k];

    if (!L) return;


    const box =
      document.getElementById(L.box);

    if (!box) return;


    // Ensure valid entry data
    if (
      !Array.isArray(state[k]) ||
      state[k].length === 0
    ) {

      state[k] = [L.blank()];

    }


    // Clear previous form
    box.innerHTML = '';


    // Select fields based on document type
    const fields = this.getFields(k);


    state[k].forEach((item, i) => {


      /* ====================================
         CREATE ENTRY CONTAINER
      ==================================== */

      const d =
        document.createElement('div');

      d.className = 'entry';


      // Presentation-specific class
      if (
        k === 'students' &&
        this.isPresentation()
      ) {

        d.classList.add('presentation-entry');

      }


      /* ====================================
         ENTRY HEADER
      ==================================== */

      const header =
        document.createElement('div');

      header.className = 'entry-head';


      const heading =
        document.createElement('span');

      heading.textContent =
        `${T(L.title)} ${this.entryNumber(i)}`;


      header.append(heading);


      // Remove button
      if (state[k].length > 1) {

        const removeButton =
          document.createElement('button');

        removeButton.type = 'button';

        removeButton.textContent = T('Remove');

        removeButton.onclick =
          () => this.remove(k, i);


        header.append(removeButton);

      }


      d.append(header);


      /* ====================================
         FORM FIELD GRID
      ==================================== */

      const g =
        document.createElement('div');

      g.className = 'grid';


      /* ====================================
         GENERATE ACTIVE FIELDS
      ==================================== */

      fields.forEach(([f, label]) => {

        const lb =
          document.createElement('label');


        if (f === 'extra') {

          lb.className = 'full';

        }


        // Localized field label
        const labelText =
          document.createElement('span');

        labelText.textContent = T(label);

        lb.append(labelText);


        let inp;


        // Teacher designation
        if (f === 'desig') {

          inp = this.createDesignation(item[f]);

        } else {

          inp = this.createInput(item[f]);

        }


        // Field identification
        Object.assign(inp.dataset, {

          list: k,

          idx: i,

          f: f

        });


        // Save user input
        inp.addEventListener('input', () => {

          item[f] = inp.value;

          App.save();

        });


        lb.append(inp);

        g.append(lb);

      });


      d.append(g);


      // Add entry to form
      box.append(d);

    });

  }

};


/* ==========================================
   END OF FORM MANAGEMENT SYSTEM
========================================== */
