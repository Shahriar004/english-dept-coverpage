const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer'
];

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
    fields: [
      ['name', 'Student name'],
      ['id', 'Student ID'],
      ['level', 'Level'],
      ['term', 'Term'],
      ['batch', 'Batch']
    ],
    blank: () => ({
      name: '',
      id: '',
      level: '',
      term: '',
      batch: ''
    })
  }
};

const Form = {

  init() {

    document.querySelectorAll('[data-k]').forEach(el => {

      el.addEventListener('input', () => {

        state.doc[el.dataset.k] = el.value;

        if (el.dataset.k === 'type') {
          this.toggleOther();
        }

        App.save();

      });

    });

    document.getElementById('addTeacher').onclick =
      () => this.add('teachers');

    document.getElementById('addStudent').onclick =
      () => this.add('students');

    this.fill();

  },

  fill() {

    document.querySelectorAll('[data-k]').forEach(el => {

      el.value = state.doc[el.dataset.k] || '';

    });

    this.toggleOther();

    Object.keys(LISTS).forEach(k => {

      this.renderList(k);

    });

  },

  toggleOther() {

    document.getElementById('otherWrap').hidden =
      state.doc.type !== 'Other';

  },

  add(k) {

    state[k].push(LISTS[k].blank());

    App.save();

    this.renderList(k);

  },

  remove(k, i) {

    if (state[k].length <= 1) return;

    state[k].splice(i, 1);

    App.save();

    this.renderList(k);

  },

  renderList(k) {

    const L = LISTS[k];

    const box = document.getElementById(L.box);

    box.innerHTML = '';

    state[k].forEach((item, i) => {

      const d = document.createElement('div');

      d.className = 'entry';

      // Entry number according to website language
      const entryNumber = state.lang === 'bn'
        ? String(i + 1).replace(
            /[0-9]/g,
            n => '০১২৩৪৫৬৭৮৯'[Number(n)]
          )
        : String(i + 1);

      d.innerHTML = `
        <div class="entry-head">

          <span>
            ${T(L.title)} ${entryNumber}
          </span>

          ${state[k].length > 1
            ? `<button type="button">${T('Remove')}</button>`
            : ''
          }

        </div>

        <div class="grid"></div>
      `;

      const g = d.querySelector('.grid');

      L.fields.forEach(([f, label]) => {

        const lb = document.createElement('label');

        if (f === 'extra') {
          lb.className = 'full';
        }

        lb.append(T(label));

        let inp;

        // Teacher designation dropdown
        if (f === 'desig') {

          inp = document.createElement('select');

          const defaultOption =
            document.createElement('option');

          defaultOption.value = '';

          defaultOption.textContent =
            T('Select designation');

          inp.append(defaultOption);

          DESIGNATIONS.forEach(x => {

            const option =
              document.createElement('option');

            // Keep original English value
            option.value = x;

            // Display according to website language
            option.textContent = state.lang === 'bn'
              ? (COVER_BN[x] || x)
              : x;

            inp.append(option);

          });

          inp.value = item[f] || '';

        } else {

          // Supports both Bengali and English Unicode text
          inp = document.createElement('input');

          inp.type = 'text';

          inp.value = item[f] || '';

        }

        Object.assign(inp.dataset, {
          list: k,
          idx: i,
          f: f
        });

        inp.addEventListener('input', () => {

          item[f] = inp.value;

          App.save();

        });

        lb.append(inp);

        g.append(lb);

      });

      const rm = d.querySelector('button');

      if (rm) {

        rm.onclick = () => this.remove(k, i);

      }

      box.append(d);

    });

  }

};