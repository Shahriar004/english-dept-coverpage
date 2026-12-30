/* ==========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   BILINGUAL FORM VALIDATION SYSTEM
   Version: 14
========================================== */


const Validation = {


  /* ========================================
     01. CLEAR PREVIOUS VALIDATION ERRORS
  ======================================== */

  clear(root) {

    if (!root) return;


    root.querySelectorAll('.invalid').forEach(el => {

      el.classList.remove('invalid');

      el.removeAttribute('aria-invalid');

    });


    root.querySelectorAll('.msg').forEach(el => {

      el.remove();

    });

  },


  /* ========================================
     02. DISPLAY VALIDATION ERROR
  ======================================== */

  mark(el, text) {

    if (!el) return;


    el.classList.add('invalid');

    el.setAttribute('aria-invalid', 'true');


    const msg =
      document.createElement('span');


    msg.className = 'msg';

    msg.textContent = T(text);

    msg.setAttribute('role', 'alert');


    el.insertAdjacentElement(
      'afterend',
      msg
    );

  },


  /* ========================================
     03. CHECK EMPTY VALUES
  ======================================== */

  isEmpty(value) {

    return String(value ?? '').trim() === '';

  },


  /* ========================================
     04. VALIDATE CALENDAR DATE
  ======================================== */

  isValidDate(value) {

    if (this.isEmpty(value)) return false;


    const match = String(value).match(

      /^(\d{4})-(\d{2})-(\d{2})$/

    );


    if (!match) return false;


    const year = Number(match[1]);

    const month = Number(match[2]);

    const day = Number(match[3]);


    const date =
      new Date(year, month - 1, day);


    return (

      date.getFullYear() === year &&

      date.getMonth() === month - 1 &&

      date.getDate() === day

    );

  },


  /* ========================================
     05. PRESENTATION TYPE DETECTION
  ======================================== */

  isPresentation(state) {

    return String(state?.doc?.type || '')

      .trim()

      .toLowerCase() === 'presentation report';

  },


  /* ========================================
     06. REQUIRED STUDENT FIELDS
  ======================================== */

  getStudentFields(state) {


    // Presentation Report:
    // Only Student Name and Student ID

    if (this.isPresentation(state)) {

      return [

        'name',

        'id'

      ];

    }


    // Other academic documents:
    // Preserve all existing required fields

    return [

      'name',

      'id',

      'level',

      'term',

      'batch'

    ];

  },


  /* ========================================
     07. MAIN VALIDATION SYSTEM
  ======================================== */

  check(step, state, root) {

    if (!root || !state) return false;


    this.clear(root);


    const bad = [];


    const $ = id =>
      document.getElementById(id);


    /* ======================================
       REQUIRED FIELD VALIDATION
    ====================================== */

    const need = (

      el,

      value,

      text = 'This field is required.'

    ) => {


      if (this.isEmpty(value)) {

        this.mark(

          el,

          text || 'This field is required.'

        );


        bad.push(el);

      }

    };


    /* ======================================
       DATE VALIDATION
    ====================================== */

    const needDate = (el, value) => {


      if (!this.isValidDate(value)) {

        this.mark(

          el,

          'This field is required.'

        );


        bad.push(el);

      }

    };


    /* ======================================
       STEP 01: DOCUMENT INFORMATION
    ====================================== */

    if (step === 1) {


      const d = state.doc || {};


      // Document Type

      need(

        $('f_type'),

        d.type,

        'Choose a document type.'

      );


      // Custom Document Type

      if (d.type === 'Other') {

        need(

          $('f_otherType'),

          d.otherType

        );

      }


      // Experiment / Assignment Number

      need(

        $('f_expNo'),

        d.expNo

      );


      // Course Code

      need(

        $('f_code'),

        d.code,

        'Enter the course code.'

      );


      // Course Title

      need(

        $('f_courseTitle'),

        d.courseTitle,

        'Enter the course title.'

      );


      // Document Title

      need(

        $('f_title'),

        d.title,

        'Enter the title.'

      );


      // Experiment Date

      needDate(

        $('f_expDate'),

        d.expDate

      );


      // Submission Date

      needDate(

        $('f_subDate'),

        d.subDate

      );

    }


    /* ======================================
       STEP 02: TEACHER INFORMATION
    ====================================== */

    if (step === 2) {


      const teachers = Array.isArray(
        state.teachers
      )

        ? state.teachers

        : [];


      // At least one teacher is required

      if (!teachers.length) {

        return false;

      }


      // Validate every teacher

      teachers.forEach((teacher, index) => {


        const requiredFields = [

          'name',

          'desig'

        ];


        requiredFields.forEach(field => {


          const el = root.querySelector(

            `[data-list="teachers"][data-idx="${index}"][data-f="${field}"]`

          );


          need(

            el,

            teacher[field]

          );

        });

      });

    }


    /* ======================================
       STEP 03: STUDENT INFORMATION
    ====================================== */

    if (step === 3) {


      const students = Array.isArray(
        state.students
      )

        ? state.students

        : [];


      // At least one student is required

      if (!students.length) {

        return false;

      }


      /* ====================================
         DYNAMIC REQUIRED FIELDS

         Presentation:
         Name and ID only

         Other documents:
         Name, ID, Level, Term and Batch
      ==================================== */

      const requiredFields =
        this.getStudentFields(state);


      // Validate every student

      students.forEach((student, index) => {


        requiredFields.forEach(field => {


          const el = root.querySelector(

            `[data-list="students"][data-idx="${index}"][data-f="${field}"]`

          );


          need(

            el,

            student[field],

            field === 'id'

              ? 'Student ID is required.'

              : 'This field is required.'

          );

        });

      });

    }


    /* ======================================
       08. DISPLAY FIRST VALIDATION ERROR
    ====================================== */

    if (bad.length > 0) {


      const first = bad.find(el => el);


      if (first) {


        requestAnimationFrame(() => {


          first.focus({

            preventScroll: true

          });


          first.scrollIntoView({

            block: 'center',

            behavior: window.matchMedia(

              '(prefers-reduced-motion: reduce)'

            ).matches

              ? 'auto'

              : 'smooth'

          });

        });

      }


      return false;

    }


    /* ======================================
       09. VALIDATION SUCCESSFUL
    ====================================== */

    return true;

  }

};


/* ==========================================
   END OF FORM VALIDATION SYSTEM
========================================== */
