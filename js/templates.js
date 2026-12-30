/* ==========================================
   BAUST ENGLISH COVER PAGE GENERATOR
   COVER PAGE TEMPLATE ENGINE
   Version: 14
========================================== */


/* ==========================================
   01. UNIVERSITY INFORMATION
========================================== */

const FIXED = {

  uni: 'Bangladesh Army University of Science and Technology (BAUST), Saidpur',

  dept: 'Department of English',

  uniBn: 'বাংলাদেশ আর্মি ইউনিভার্সিটি অব সায়েন্স অ্যান্ড টেকনোলজি (বিএইউএসটি), সৈয়দপুর',

  deptBn: 'ইংরেজি বিভাগ'

};


/* ==========================================
   02. COLOR THEMES
========================================== */

const THEMES = {

  bw: '#000000',

  navy: '#0b2447',

  royal: '#1d4ed8',

  grey: '#555555',

  charcoal: '#333333'

};


/* ==========================================
   03. HTML ESCAPING
========================================== */

const esc = s => String(s == null ? '' : s)

  .replace(/[&<>"']/g, c => ({

    '&': '&amp;',

    '<': '&lt;',

    '>': '&gt;',

    '"': '&quot;',

    "'": '&#39;'

  }[c]));


/* ==========================================
   04. CURRENT DATE
========================================== */

const today = () => new Date().toLocaleDateString(

  'en-GB',

  {

    day: '2-digit',

    month: '2-digit',

    year: 'numeric'

  }

);


/* ==========================================
   05. DOCUMENT TITLE
========================================== */

const docLabel = d =>

  (d.type === 'Other' ? d.otherType : d.type)

  || 'Document';


/* ==========================================
   06. DOCUMENT CATEGORY
========================================== */

const docKind = d => ({

  'Assignment': 'Assignment',

  'Lab Report': 'Experiment',

  'Project Report': 'Project',

  'Presentation Report': 'Presentation'

}[d.type] || d.otherType || 'Document');


/* ==========================================
   07. PRESENTATION TYPE DETECTION
========================================== */

const isPresentationCover = s => {

  return String(s.doc.type || '')

    .trim()

    .toLowerCase() === 'presentation report';

};


/* ==========================================
   08. DATE FORMATTING
========================================== */

const fmtDate = v => {

  if (!v) return '';


  const date = new Date(v + 'T00:00:00');


  if (Number.isNaN(date.getTime())) {

    return String(v);

  }


  return date.toLocaleDateString('en-GB', {

    day: '2-digit',

    month: '2-digit',

    year: 'numeric'

  });

};


/* ==========================================
   09. AUTOMATIC CURRENT DATE
========================================== */

const isoToday = () => {

  const d = new Date();


  return `${d.getFullYear()}-${String(

    d.getMonth() + 1

  ).padStart(2, '0')}-${String(

    d.getDate()

  ).padStart(2, '0')}`;

};


/* ==========================================
   10. UNIVERSITY LOGO
========================================== */

const logoImg = (src, alt) =>

  `<img

    src="${esc(src)}"

    alt="${esc(alt)}"

    onerror="this.onerror=null;this.style.visibility='hidden'"

  >`;


/* ==========================================
   11. COVER PAGE LANGUAGE DETECTION
========================================== */

const isBanglaCover = s =>

  s.coverLang === 'bn';


/* ==========================================
   12. BENGALI AND ENGLISH TEXT
========================================== */

const coverText = (s, en, bn) =>

  esc(isBanglaCover(s) ? bn : en);


/* ==========================================
   13. COVER PAGE NUMBER FORMATTING
========================================== */

const coverDigits = (s, value) => {

  const text = String(value ?? '');


  if (!isBanglaCover(s)) {

    return esc(text);

  }


  return esc(

    text.replace(

      /[0-9]/g,

      n => '০১২৩৪৫৬৭৮৯'[Number(n)]

    )

  );

};


/* ==========================================
   14. COVER PAGE DATE FORMATTING
========================================== */

const coverFmtDate = (s, value) => {

  if (!value) return '';


  return coverDigits(s, fmtDate(value));

};


/* ==========================================
   15. DOCUMENT TYPE TRANSLATION
========================================== */

const coverDocLabel = s => {

  const d = s.doc;


  if (d.type === 'Other' && d.otherType) {

    return esc(d.otherType);

  }


  const label = docLabel(d);


  if (!isBanglaCover(s)) {

    return esc(label);

  }


  const labels = {

    'Assignment': 'অ্যাসাইনমেন্ট',

    'Lab Report': 'ল্যাব রিপোর্ট',

    'Project Report': 'প্রজেক্ট রিপোর্ট',

    'Presentation Report': 'প্রেজেন্টেশন রিপোর্ট',

    'Document': 'ডকুমেন্ট',

    'Other': 'অন্যান্য'

  };


  return esc(labels[label] || label);

};


/* ==========================================
   16. DOCUMENT FIELD LABELS
========================================== */

const coverDocFields = s => {

  const kind = docKind(s.doc);


  if (!isBanglaCover(s)) {

    return {

      number: esc(kind + ' No:'),

      name: esc(kind + ' Name:')

    };

  }


  const labels = {

    'Assignment': {

      number: 'অ্যাসাইনমেন্ট নম্বর:',

      name: 'অ্যাসাইনমেন্টের নাম:'

    },


    'Experiment': {

      number: 'পরীক্ষণ নম্বর:',

      name: 'পরীক্ষণের নাম:'

    },


    'Project': {

      number: 'প্রজেক্ট নম্বর:',

      name: 'প্রজেক্টের নাম:'

    },


    'Presentation': {

      number: 'প্রেজেন্টেশন নম্বর:',

      name: 'প্রেজেন্টেশনের নাম:'

    }

  };


  const selected = labels[kind] || {

    number: 'নম্বর:',

    name: 'শিরোনাম:'

  };


  return {

    number: esc(selected.number),

    name: esc(selected.name)

  };

};


/* ==========================================
   17. TEACHER DESIGNATION TRANSLATION
========================================== */

const coverDesignation = (s, value) => {

  if (!isBanglaCover(s)) {

    return esc(value);

  }


  const designations = {

    'Professor': 'অধ্যাপক',

    'Associate Professor': 'সহযোগী অধ্যাপক',

    'Assistant Professor': 'সহকারী অধ্যাপক',

    'Lecturer': 'প্রভাষক',

    'Senior Lecturer': 'জ্যেষ্ঠ প্রভাষক',

    'Head of Department': 'বিভাগীয় প্রধান'

  };


  return esc(

    Object.prototype.hasOwnProperty.call(

      designations,

      value

    )

      ? designations[value]

      : value

  );

};


/* ==========================================
   18. COVER PAGE BLOCKS
========================================== */

const Block = {


  /* ========================================
     UNIVERSITY HEADER
  ======================================== */

  head: (s = state) => `

    <div class="hd">

      <div class="logos">

        ${logoImg(

          'assets/baust-logo.png',

          'BAUST'

        )}

      </div>


      <div class="dept">

        ${coverText(

          s,

          FIXED.dept,

          FIXED.deptBn

        )}

      </div>


      <div class="uni">

        ${coverText(

          s,

          FIXED.uni,

          FIXED.uniBn

        )}

      </div>

    </div>

  `,


  /* ========================================
     DOCUMENT TITLE
  ======================================== */

  title: s => `

    <div class="doctype">

      ${coverDocLabel(s)}

    </div>

  `,


  /* ========================================
     COURSE AND DOCUMENT INFORMATION
  ======================================== */

  fields(s) {

    const d = s.doc;

    const labels = coverDocFields(s);


    return `

      <div class="fields">


        <p>

          <b>

            ${coverText(

              s,

              'Course Title:',

              'কোর্সের নাম:'

            )}

          </b>

          ${esc(d.courseTitle)}

        </p>


        <p>

          <b>

            ${coverText(

              s,

              'Course Code:',

              'কোর্স কোড:'

            )}

          </b>

          ${esc(d.code)}

        </p>


        ${d.expNo ? `

          <p>

            <b>${labels.number}</b>

            ${coverDigits(s, d.expNo)}

          </p>

        ` : ''}


        <p class="fv">

          <b>${labels.name}</b>

          ${esc(d.title)}

        </p>


        ${d.desc ? `

          <p class="fv">

            ${esc(d.desc)}

          </p>

        ` : ''}

      </div>

    `;

  },


  /* ========================================
     PRESENTATION STUDENT TABLE

     Only Student Name and Student ID
  ======================================== */

  presentationStudents(s) {

    const students = Array.isArray(s.students)

      ? s.students

      : [];


    return `

      <div class="presentation-students">


        <table class="presentation-table">


          <thead>

            <tr>

              <th scope="col">

                ${coverText(

                  s,

                  'Student Name',

                  'শিক্ষার্থীর নাম'

                )}

              </th>


              <th scope="col">

                ${coverText(

                  s,

                  'Student ID',

                  'শিক্ষার্থী আইডি'

                )}

              </th>

            </tr>

          </thead>


          <tbody>

            ${students.map(p => `

              <tr>

                <td class="student-name">

                  ${esc(p.name)}

                </td>


                <td class="student-id">

                  ${esc(p.id)}

                </td>

              </tr>

            `).join('')}

          </tbody>


        </table>


      </div>

    `;

  },


  /* ========================================
     STANDARD STUDENT INFORMATION

     Assignment, Lab Report, Project Report
     and other academic documents
  ======================================== */

  standardStudents(s) {

    const students = Array.isArray(s.students)

      ? s.students

      : [];


    return `

      ${students.map(p => `

        <div class="ps">


          <p>

            ${coverText(

              s,

              'Name:',

              'নাম:'

            )}

            ${esc(p.name)}

          </p>


          <p>

            ${coverText(

              s,

              'ID:',

              'আইডি:'

            )}

            ${esc(p.id)}

          </p>


          <p>

            ${coverText(

              s,

              'Level:',

              'লেভেল:'

            )}

            ${coverDigits(s, p.level)}


            <span class="sp"></span>


            ${coverText(

              s,

              'Term:',

              'টার্ম:'

            )}

            ${coverDigits(s, p.term)}

          </p>


          <p>

            ${coverText(

              s,

              'Batch:',

              'ব্যাচ:'

            )}

            ${coverDigits(s, p.batch)}

          </p>


        </div>

      `).join('')}


      <p class="dt">

        ${coverText(

          s,

          'Date of Experiment:',

          'পরীক্ষণের তারিখ:'

        )}

        ${coverFmtDate(s, s.doc.expDate)}

      </p>


      <p>

        ${coverText(

          s,

          'Date of Submission:',

          'জমাদানের তারিখ:'

        )}

        ${coverFmtDate(s, s.doc.subDate)}

      </p>

    `;

  },


  /* ========================================
     SUBMITTED BY

     Automatically selects the correct layout
     according to document type
  ======================================== */

  by(s) {

    const presentation = isPresentationCover(s);


    return `

      <div class="${
        presentation
          ? 'submitted-by presentation-submitted-by'
          : 'submitted-by'
      }">


        <h3 class="bh">

          ${coverText(

            s,

            'Submitted By:',

            'জমাদানকারী:'

          )}

        </h3>


        <div class="${
          presentation
            ? 'box presentation-box'
            : 'box'
        }">


          ${presentation

            ? Block.presentationStudents(s)

            : Block.standardStudents(s)

          }


        </div>


      </div>

    `;

  },


  /* ========================================
     SUBMITTED TO - TEACHER INFORMATION
  ======================================== */

  to: s => `

    <div>


      <h3 class="bh">

        ${coverText(

          s,

          'Submitted To:',

          'যাঁর নিকট জমা দেওয়া হচ্ছে:'

        )}

      </h3>


      <div class="box">


        ${s.teachers.map(t => `

          <div class="ps">


            <p>

              ${coverText(

                s,

                'Name of Teacher:',

                'শিক্ষকের নাম:'

              )}

              ${esc(t.name)}

            </p>


            <p>

              ${coverText(

                s,

                'Designation:',

                'পদবি:'

              )}

              ${coverDesignation(s, t.desig)}

            </p>


          </div>

        `).join('')}


        <p class="sig">

          ${coverText(

            s,

            'Signature:',

            'স্বাক্ষর:'

          )}

        </p>


      </div>


    </div>

  `

};


/* ==========================================
   19. MAIN COVER PAGE LAYOUT
========================================== */

const layout = s =>

  Block.head(s) +

  Block.title(s) +

  Block.fields(s) +

  `<div class="${
    isPresentationCover(s)
      ? 'boxes presentation-boxes'
      : 'boxes'
  }">

    ${Block.by(s)}

    ${Block.to(s)}

  </div>`;


/* ==========================================
   20. ALL FIVE ACADEMIC TEMPLATES
========================================== */

const Templates = {

  1: layout,

  2: layout,

  3: layout,

  4: layout,

  5: layout

};


/* ==========================================
   END OF COVER PAGE TEMPLATE ENGINE
========================================== */
