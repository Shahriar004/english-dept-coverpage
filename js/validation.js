/* ==========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   Bengali & English Form Validation
========================================== */

const Validation = {

  /* Clear previous validation errors */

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


  /* Display validation error */

  mark(el, text) {

    if (!el) return;

    el.classList.add('invalid');
    el.setAttribute('aria-invalid', 'true');

    const msg = document.createElement('span');

    msg.className = 'msg';
    msg.textContent = T(text);
    msg.setAttribute('role', 'alert');

    el.insertAdjacentElement('afterend', msg);

  },


  /* Check empty values */

  isEmpty(value) {

    return String(value ?? '').trim() === '';

  },


  /* Validate calendar date */

  isValidDate(value) {

    if (this.isEmpty(value)) return false;

    const match = String(value).match(
      /^(\d{4})-(\d{2})-(\d{2})$/
    );

    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(year, month - 1, day);

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    );

  },


  /* ==========================================
     MAIN VALIDATION
  ========================================== */

  check(step, state, root) {

    if (!root || !state) return false;

    this.clear(root);

    const bad = [];

    const $ = id => document.getElementById(id);


    /* Required field validation */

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


    /* Date validation */

    const needDate = (el, value) => {

      if (!this.isValidDate(value)) {

        this.mark(el, 'This field is required.');

        bad.push(el);

      }

    };


    /* ==========================================
       STEP 01: DOCUMENT INFORMATION
    ========================================== */

    if (step === 1) {

      const d = state.doc || {};

      need(
        $('f_type'),
        d.type,
        'Choose a document type.'
      );


      /* Custom document type */

      if (d.type === 'Other') {

        need(
          $('f_otherType'),
          d.otherType
        );

      }


      /* Experiment or Assignment Number */

      need(
        $('f_expNo'),
        d.expNo
      );


      /* Course Code */

      need(
        $('f_code'),
        d.code,
        'Enter the course code.'
      );


      /* Course Title */

      need(
        $('f_courseTitle'),
        d.courseTitle,
        'Enter the course title.'
      );


      /* Document Title */

      need(
        $('f_title'),
        d.title,
        'Enter the title.'
      );


      /* Experiment Date */

      needDate(
        $('f_expDate'),
        d.expDate
      );


      /* Submission Date */

      needDate(
        $('f_subDate'),
        d.subDate
      );

    }


    /* ==========================================
       STEP 02: TEACHER INFORMATION
    ========================================== */

    if (step === 2) {

      const teachers = state.teachers || [];

      if (!teachers.length) {
        return false;
      }

      teachers.forEach((teacher, index) => {

        ['name', 'desig'].forEach(field => {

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


    /* ==========================================
       STEP 03: STUDENT INFORMATION
    ========================================== */

    if (step === 3) {

      const students = state.students || [];

      if (!students.length) {
        return false;
      }

      students.forEach((student, index) => {

        [
          'name',
          'id',
          'level',
          'term',
          'batch'
        ].forEach(field => {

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


    /* ==========================================
       DISPLAY FIRST VALIDATION ERROR
    ========================================== */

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
            ).matches ? 'auto' : 'smooth'
          });

        });

      }

      return false;

    }

    return true;

  }

};