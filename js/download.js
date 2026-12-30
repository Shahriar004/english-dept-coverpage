const Download = {

  // ==========================================
  // FILE NAME
  // ==========================================

  fname(ext) {

    const studentId =
      state.students[0]?.id || 'cover';

    const courseCode =
      state.doc.code || 'cover';

    const clean = value =>
      String(value)
        .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();

    return `BAUST-ENG-${clean(courseCode)}-${clean(studentId)}.${ext}`;

  },


  // ==========================================
  // WAIT FOR FONTS
  // ==========================================

  async waitFonts() {

    if (!document.fonts) return;

    try {

      await Promise.all([
        document.fonts.load(
          '400 20px "Noto Serif Bengali"'
        ),

        document.fonts.load(
          '700 20px "Noto Serif Bengali"'
        )
      ]);

      await document.fonts.ready;

    } catch (e) {

      console.warn('Font loading warning:', e);

    }

  },


  // ==========================================
  // CAPTURE COVER PAGE
  // ==========================================

  async capture() {

    if (!window.html2canvas) {

      throw new Error(
        'html2canvas failed to load. Check your internet connection.'
      );

    }

    const page = document.getElementById('page');

    if (!page) {

      throw new Error('Cover page was not found.');

    }

    await this.waitFonts();

    const host = document.createElement('div');

    host.style.cssText = `
      position: fixed;
      left: -10000px;
      top: 0;
      width: 794px;
      height: 1123px;
      background: #ffffff;
      pointer-events: none;
    `;

    const clone = page.cloneNode(true);

    clone.style.transform = 'none';
    clone.style.margin = '0';
    clone.style.width = '794px';
    clone.style.height = '1123px';

    clone.setAttribute(
      'lang',
      state.coverLang === 'bn' ? 'bn' : 'en'
    );

    host.append(clone);

    document.body.append(host);

    try {

      await Promise.all(
        Array.from(clone.querySelectorAll('img'))
          .map(img => {

            if (typeof img.decode === 'function') {
              return img.decode().catch(() => {});
            }

            return Promise.resolve();

          })
      );

      await this.waitFonts();

      return await window.html2canvas(clone, {

        scale: 3.125,

        backgroundColor: '#ffffff',

        useCORS: true,

        allowTaint: false,

        logging: false,

        width: 794,

        height: 1123

      });

    } finally {

      host.remove();

    }

  },


  // ==========================================
  // SAVE FILE
  // ==========================================

  save(blob, name) {

    if (!blob) {

      throw new Error('Unable to generate file.');

    }

    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');

    a.href = url;

    a.download = name;

    document.body.append(a);

    a.click();

    a.remove();

    setTimeout(() => {

      URL.revokeObjectURL(url);

    }, 2000);

  },


  // ==========================================
  // PNG DOWNLOAD
  // ==========================================

  async png() {

    const canvas = await this.capture();

    const blob = await new Promise((resolve, reject) => {

      canvas.toBlob(b => {

        if (b) {

          resolve(b);

        } else {

          reject(
            new Error('PNG generation failed.')
          );

        }

      }, 'image/png');

    });

    this.save(blob, this.fname('png'));

  },


  // ==========================================
  // PDF DOWNLOAD
  // ==========================================

  async pdf() {

    if (!window.jspdf?.jsPDF) {

      throw new Error(
        'PDF library failed to load.'
      );

    }

    const canvas = await this.capture();

    const { jsPDF } = window.jspdf;

    const pdf = new jsPDF({

      unit: 'mm',

      format: 'a4',

      orientation: 'portrait',

      compress: true

    });

    pdf.addImage(

      canvas.toDataURL('image/png'),

      'PNG',

      0,

      0,

      210,

      297,

      undefined,

      'FAST'

    );

    pdf.save(this.fname('pdf'));

  },


  // ==========================================
  // LOAD IMAGE FOR WORD
  // ==========================================

  async img(src, h) {

    let url;

    try {

      const response = await fetch(src);

      if (!response.ok) return null;

      const buf = await response.arrayBuffer();

      url = URL.createObjectURL(

        new Blob([buf], {
          type: 'image/png'
        })

      );

      const dim = await new Promise(resolve => {

        const image = new Image();

        image.onload = () => resolve(image);

        image.onerror = () => resolve(null);

        image.src = url;

      });

      if (!dim || !dim.height) return null;

      return {

        buf,

        w: Math.round(
          h * dim.width / dim.height
        ),

        h

      };

    } catch (e) {

      return null;

    } finally {

      if (url) URL.revokeObjectURL(url);

    }

  },


  // ==========================================
  // WORD DOWNLOAD
  // ==========================================

  async docx() {

    if (!window.docx) {

      throw new Error(
        'docx library failed to load. Check your internet connection.'
      );

    }

    const D = window.docx;

    const A = D.AlignmentType;

    const s = state;

    const d = s.doc;

    const bn = s.coverLang === 'bn';

    const col = (
      THEMES[s.theme] || '#000000'
    ).slice(1);


    // Language selector

    const tr = (en, bangla) =>
      bn ? bangla : en;


    // Bengali numbers

    const num = value => {

      const text = String(value ?? '');

      if (!bn) return text;

      return text.replace(

        /[0-9]/g,

        n => '০১২৩৪৫৬৭৮৯'[Number(n)]

      );

    };


    // Date formatting

    const date = value =>
      num(fmtDate(value));


    // University information

    const university = bn
      ? FIXED.uniBn
      : FIXED.uni;

    const department = bn
      ? FIXED.deptBn
      : FIXED.dept;


    // Document type

    const docType =

      d.type === 'Other' && d.otherType

        ? d.otherType

        : bn

          ? (COVER_BN[docLabel(d)] || docLabel(d))

          : docLabel(d);


    // Document field labels

    const kinds = {

      Assignment: [
        'অ্যাসাইনমেন্ট নম্বর',
        'অ্যাসাইনমেন্টের নাম'
      ],

      Experiment: [
        'পরীক্ষণ নম্বর',
        'পরীক্ষণের নাম'
      ],

      Project: [
        'প্রজেক্ট নম্বর',
        'প্রজেক্টের নাম'
      ],

      Presentation: [
        'প্রেজেন্টেশন নম্বর',
        'প্রেজেন্টেশনের নাম'
      ]

    };

    const kind = docKind(d);

    const kindLabels = kinds[kind] || [
      'নম্বর',
      'শিরোনাম'
    ];

    const numberLabel = bn
      ? kindLabels[0]
      : `${kind} No`;

    const nameLabel = bn
      ? kindLabels[1]
      : `${kind} Name`;


    // Teacher designation

    const designation = value =>

      bn

        ? (COVER_BN[value] || value || '')

        : (value || '');


    // Borders

    const none = {

      style: D.BorderStyle.NONE,

      size: 0,

      color: 'FFFFFF'

    };

    const line = {

      style: D.BorderStyle.SINGLE,

      size: 6,

      color: col

    };

    const noB = {

      top: none,

      bottom: none,

      left: none,

      right: none

    };


    // Bengali and English fonts

    const FNT = {

      ascii: 'Times New Roman',

      hAnsi: 'Times New Roman',

      eastAsia: 'Times New Roman',

      cs: 'Nirmala UI'

    };


    // Text run

    const R = (text, o = {}) =>

      new D.TextRun({

        text: String(text ?? ''),

        bold: o.bold || false,

        boldComplexScript: o.bold || false,

        size: (o.size || 12) * 2,

        sizeComplexScript: (o.size || 12) * 2,

        color: o.color || '000000',

        font: FNT

      });


    // Paragraph

    const P = (runs, o = {}) =>

      new D.Paragraph({

        alignment: o.align,

        spacing: {

          before: o.before || 0,

          after: o.after ?? 100

        },

        children: Array.isArray(runs)
          ? runs
          : [runs]

      });


    // Table cell

    const cell = (children, box = false) =>

      new D.TableCell({

        children,

        width: {

          size: 50,

          type: D.WidthType.PERCENTAGE

        },

        borders: box

          ? {

              top: line,

              bottom: line,

              left: line,

              right: line

            }

          : noB,

        margins: {

          top: 120,

          bottom: 120,

          left: 160,

          right: 160

        }

      });


    // Table

    const tbl = rows =>

      new D.Table({

        width: {

          size: 100,

          type: D.WidthType.PERCENTAGE

        },

        borders: {

          ...noB,

          insideHorizontal: none,

          insideVertical: none

        },

        rows

      });


    // Document content

    const kids = [];


    // ========================================
    // UNIVERSITY LOGO
    // ========================================

    const baust = await this.img(

      'assets/baust-logo.png',

      90

    );

    if (baust) {

      kids.push(

        P(

          new D.ImageRun({

            type: 'png',

            data: baust.buf,

            transformation: {

              width: baust.w,

              height: baust.h

            }

          }),

          {

            align: A.CENTER,

            after: 150

          }

        )

      );

    }


    // ========================================
    // UNIVERSITY HEADER
    // ========================================

    kids.push(

      P(

        R(department, {

          bold: true,

          size: 15,

          color: col

        }),

        {

          align: A.CENTER,

          after: 60

        }

      ),

      P(

        R(university, {

          bold: true,

          size: 13,

          color: col

        }),

        {

          align: A.CENTER,

          after: 500

        }

      )

    );


    // ========================================
    // DOCUMENT TITLE
    // ========================================

    kids.push(

      P(

        R(docType, {

          bold: true,

          size: 30,

          color: col

        }),

        {

          align: A.CENTER,

          after: 500

        }

      )

    );


    // ========================================
    // COURSE DETAILS
    // ========================================

    const fld = (label, value) =>

      P([

        R(label + ': ', {

          bold: true,

          size: 14

        }),

        R(value || '', {

          size: 14

        })

      ], {

        after: 200

      });


    kids.push(

      fld(

        tr('Course Title', 'কোর্সের নাম'),

        d.courseTitle

      ),

      fld(

        tr('Course Code', 'কোর্স কোড'),

        d.code

      )

    );


    if (d.expNo) {

      kids.push(

        fld(

          numberLabel,

          num(d.expNo)

        )

      );

    }


    kids.push(

      P([

        R(nameLabel + ': ', {

          bold: true,

          size: 14

        }),

        R(d.title || '', {

          size: 14

        })

      ], {

        after: d.desc ? 100 : 800

      })

    );


    if (d.desc) {

      kids.push(

        P(

          R(d.desc, {

            size: 13

          }),

          {

            after: 800

          }

        )

      );

    }


    // ========================================
    // STUDENT INFORMATION
    // ========================================

    const by = [];

    const to = [];

    const T12 = text =>

      P(R(text, { size: 12 }));


    s.students.forEach(student => {

      by.push(

        T12(

          `${tr('Name', 'নাম')}: ${student.name || ''}`

        ),

        T12(

          `${tr('ID', 'আইডি')}: ${student.id || ''}`

        ),

        T12(

          `${tr('Level', 'লেভেল')}: ${num(student.level)}     ${tr('Term', 'টার্ম')}: ${num(student.term)}`

        ),

        T12(

          `${tr('Batch', 'ব্যাচ')}: ${num(student.batch)}`

        )

      );

    });


    by.push(

      P(

        R(

          `${tr('Date of Experiment', 'পরীক্ষণের তারিখ')}: ${date(d.expDate)}`,

          { size: 12 }

        ),

        {

          before: 200

        }

      ),

      T12(

        `${tr('Date of Submission', 'জমাদানের তারিখ')}: ${date(d.subDate)}`

      )

    );


    // ========================================
    // TEACHER INFORMATION
    // ========================================

    s.teachers.forEach(teacher => {

      to.push(

        T12(

          `${tr('Name of Teacher', 'শিক্ষকের নাম')}: ${teacher.name || ''}`

        ),

        T12(

          `${tr('Designation', 'পদবি')}: ${designation(teacher.desig)}`

        )

      );

    });


    to.push(

      P(

        R(

          `${tr('Signature', 'স্বাক্ষর')}:`,

          { size: 12 }

        ),

        {

          before: 500

        }

      )

    );


    // ========================================
    // SUBMISSION TABLE
    // ========================================

    kids.push(

      tbl([

        new D.TableRow({

          children: [

            cell([

              P(

                R(

                  tr(

                    'Submitted By:',

                    'জমাদানকারী:'

                  ),

                  {

                    bold: true,

                    size: 14,

                    color: col

                  }

                )

              )

            ]),

            cell([

              P(

                R(

                  tr(

                    'Submitted To:',

                    'যাঁর নিকট জমা দেওয়া হচ্ছে:'

                  ),

                  {

                    bold: true,

                    size: 14,

                    color: col

                  }

                )

              )

            ])

          ]

        }),

        new D.TableRow({

          height: {

            value: 4200,

            rule: D.HeightRule.ATLEAST

          },

          children: [

            cell(by, true),

            cell(to, true)

          ]

        })

      ])

    );


    // ========================================
    // A4 PAGE BORDER
    // ========================================

    const b = {

      style: D.BorderStyle.SINGLE,

      size: 6,

      color: col,

      space: 24

    };


    // ========================================
    // GENERATE WORD DOCUMENT
    // ========================================

    const doc = new D.Document({

      sections: [{

        properties: {

          page: {

            size: {

              width: 11906,

              height: 16838

            },

            margin: {

              top: 1134,

              bottom: 1134,

              left: 1134,

              right: 1134

            },

            borders: {

              pageBorders: {

                display: D.PageBorderDisplay

                  ? D.PageBorderDisplay.ALL_PAGES

                  : 'allPages',

                offsetFrom: D.PageBorderOffsetFrom

                  ? D.PageBorderOffsetFrom.PAGE

                  : 'page'

              },

              pageBorderTop: b,

              pageBorderBottom: b,

              pageBorderLeft: b,

              pageBorderRight: b

            }

          }

        },

        children: kids

      }]

    });


    const blob = await D.Packer.toBlob(doc);

    this.save(blob, this.fname('docx'));

  }

};