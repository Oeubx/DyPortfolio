import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import {
  ContactSettings,
  ProjectItem,
  ResumeDesignTemplate,
  ResumeProjectsLayout,
} from '../../types';
import { resolvePersonalContact } from '../../lib/contactSettings';
import { ResumeDataPayload } from './ResumePDF';

const NO_BORDERS = {
  top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
};

function buildProjectParagraphs(proj: ProjectItem): Paragraph[] {
  const summary =
    proj.bullets.length === 0 ? (proj.description || proj.subtitle || '').trim() : '';
  const meta =
    proj.techStack.length > 0
      ? proj.techStack.join(', ')
      : proj.tags.slice(0, 4).join(', ');
  const role = (proj.role || '').trim();

  const headerRuns: TextRun[] = [
    new TextRun({
      text: proj.title,
      bold: true,
      size: 20,
      color: '111827',
      font: 'Calibri',
    }),
  ];

  if (role) {
    headerRuns.push(
      new TextRun({
        text: ` — ${role}`,
        italics: true,
        size: 18,
        color: '4B5563',
        font: 'Calibri',
      })
    );
  }

  if (meta) {
    headerRuns.push(
      new TextRun({
        text: `  [${meta}]`,
        size: 16,
        color: '6B7280',
        font: 'Calibri',
      })
    );
  }

  const out: Paragraph[] = [
    new Paragraph({
      spacing: { before: 70, after: 25 },
      children: headerRuns,
    }),
  ];

  if (proj.bullets.length > 0) {
    for (const bullet of proj.bullets) {
      out.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 25 },
          children: [
            new TextRun({
              text: bullet,
              size: 18,
              color: '374151',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
  } else if (summary) {
    out.push(
      new Paragraph({
        spacing: { after: 35 },
        children: [
          new TextRun({
            text: summary,
            size: 17,
            color: '4B5563',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  return out;
}

function createTwoColumnProjectsTable(projects: ProjectItem[]): Table {
  const rows: TableRow[] = [];
  for (let i = 0; i < projects.length; i += 2) {
    const left = projects[i];
    const right = projects[i + 1];
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            margins: { right: 160, bottom: 60 },
            children: buildProjectParagraphs(left),
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            borders: NO_BORDERS,
            margins: { left: 160, bottom: 60 },
            children: right ? buildProjectParagraphs(right) : [new Paragraph('')],
          }),
        ],
      })
    );
  }
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDERS,
    rows,
  });
}

const TEMPLATE_ACCENT_HEX: Record<ResumeDesignTemplate, string> = {
  'classic-bw': '111827',
  'navy-banner': '0F1E36',
  'slate-editorial': '1E293B',
  'teal-minimal': '115E59',
};

const formatDisplayUrl = (url: string): string =>
  url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

function createSectionHeading(title: string, accentHex: string): Paragraph {
  return new Paragraph({
    spacing: { before: 220, after: 80 },
    border: {
      bottom: {
        color: accentHex,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        size: 20,
        color: accentHex,
        font: 'Calibri',
      }),
    ],
  });
}

export async function generateResumeDocxBlob(
  data: ResumeDataPayload,
  designTemplate: ResumeDesignTemplate = 'classic-bw',
  contactSettings?: ContactSettings | null,
  layout?: {
    projectsLayout?: ResumeProjectsLayout;
    pairSkillsWithEducation?: boolean;
  }
): Promise<Blob> {
  const personal = resolvePersonalContact(contactSettings);
  const activeTitles = data.selectedTitles !== undefined ? data.selectedTitles : personal.titles;
  const accentHex = TEMPLATE_ACCENT_HEX[designTemplate];
  const projectsLayout: ResumeProjectsLayout = layout?.projectsLayout ?? 'two-col';
  const pairSkillsWithEducation = layout?.pairSkillsWithEducation ?? true;

  const contactRuns: Array<TextRun | ExternalHyperlink> = [
    new TextRun({ text: personal.location, size: 18, color: '4B5563', font: 'Calibri' }),
    new TextRun({ text: '  •  ', size: 18, color: '9CA3AF', font: 'Calibri' }),
    new ExternalHyperlink({
      link: `mailto:${personal.emailProfessional}`,
      children: [
        new TextRun({
          text: personal.emailProfessional,
          size: 18,
          color: accentHex,
          font: 'Calibri',
        }),
      ],
    }),
  ];

  if (personal.portfolioUrl) {
    contactRuns.push(
      new TextRun({ text: '  •  ', size: 18, color: '9CA3AF', font: 'Calibri' }),
      new ExternalHyperlink({
        link: personal.portfolioUrl,
        children: [
          new TextRun({
            text: formatDisplayUrl(personal.portfolioUrl),
            size: 18,
            color: accentHex,
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  if (personal.socials.linkedin) {
    contactRuns.push(
      new TextRun({ text: '  •  ', size: 18, color: '9CA3AF', font: 'Calibri' }),
      new ExternalHyperlink({
        link: personal.socials.linkedin,
        children: [
          new TextRun({ text: 'LinkedIn', size: 18, color: accentHex, font: 'Calibri' }),
        ],
      })
    );
  }

  if (personal.socials.github) {
    contactRuns.push(
      new TextRun({ text: '  •  ', size: 18, color: '9CA3AF', font: 'Calibri' }),
      new ExternalHyperlink({
        link: personal.socials.github,
        children: [
          new TextRun({ text: 'GitHub', size: 18, color: accentHex, font: 'Calibri' }),
        ],
      })
    );
  }

  const children: Array<Paragraph | Table> = [
    new Paragraph({
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: personal.name.toUpperCase(),
          bold: true,
          size: 36,
          color: accentHex,
          font: 'Calibri',
        }),
      ],
    }),
    ...(activeTitles.length > 0
      ? [
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: activeTitles.join(' | '),
                bold: true,
                size: 20,
                color: '374151',
                font: 'Calibri',
              }),
            ],
          }),
        ]
      : []),
    new Paragraph({
      spacing: { after: 120 },
      border: {
        bottom: {
          color: accentHex,
          space: 6,
          style: BorderStyle.SINGLE,
          size: 12,
        },
      },
      children: contactRuns,
    }),
  ];

  const educationItems = data.education ?? [];
  const shouldPairSkillsEdu =
    pairSkillsWithEducation &&
    designTemplate !== 'navy-banner' &&
    data.skills.length > 0 &&
    educationItems.length > 0;

  const buildEducationParagraphs = (): Paragraph[] => {
    const eduParagraphs: Paragraph[] = [];
    for (const edu of educationItems) {
      const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
      const headerRuns: TextRun[] = [
        new TextRun({
          text: edu.degree || edu.institution,
          bold: true,
          size: 20,
          color: '111827',
          font: 'Calibri',
        }),
      ];
      if (edu.degree && edu.institution) {
        headerRuns.push(
          new TextRun({
            text: ` — ${edu.institution}`,
            italics: true,
            size: 19,
            color: '374151',
            font: 'Calibri',
          })
        );
      }
      if (dateRange) {
        headerRuns.push(
          new TextRun({
            text: `  (${dateRange})`,
            size: 18,
            color: '6B7280',
            font: 'Calibri',
          })
        );
      }
      eduParagraphs.push(
        new Paragraph({
          spacing: { before: 70, after: 25 },
          children: headerRuns,
        })
      );
      if (edu.location) {
        eduParagraphs.push(
          new Paragraph({
            spacing: { after: 20 },
            children: [
              new TextRun({
                text: edu.location,
                size: 17,
                color: '6B7280',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
      for (const bullet of edu.bullets) {
        eduParagraphs.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 25 },
            children: [
              new TextRun({
                text: bullet,
                size: 18,
                color: '374151',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }
    return eduParagraphs;
  };

  // Technical Skills (+ Education side-by-side when paired)
  if (shouldPairSkillsEdu) {
    const skillCellChildren: Paragraph[] = [createSectionHeading('Technical Skills', accentHex)];
    for (const group of data.skills) {
      skillCellChildren.push(
        new Paragraph({
          spacing: { after: 35 },
          children: [
            new TextRun({
              text: `${group.category}: `,
              bold: true,
              size: 18,
              color: '111827',
              font: 'Calibri',
            }),
            new TextRun({
              text: group.items.join(', '),
              size: 18,
              color: '374151',
              font: 'Calibri',
            }),
          ],
        })
      );
    }

    const eduCellChildren: Paragraph[] = [
      createSectionHeading('Education', accentHex),
      ...buildEducationParagraphs(),
    ];

    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: NO_BORDERS,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                width: { size: 48, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                margins: { right: 180 },
                children: skillCellChildren,
              }),
              new TableCell({
                width: { size: 52, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                margins: { left: 180 },
                children: eduCellChildren,
              }),
            ],
          }),
        ],
      })
    );
  } else if (data.skills.length > 0) {
    children.push(createSectionHeading('Technical Skills', accentHex));
    for (const group of data.skills) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: `${group.category}: `,
              bold: true,
              size: 19,
              color: '111827',
              font: 'Calibri',
            }),
            new TextRun({
              text: group.items.join(', '),
              size: 19,
              color: '374151',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
  }

  // Experience
  if (data.experiences.length > 0) {
    children.push(createSectionHeading('Experience', accentHex));
    for (const exp of data.experiences) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 30 },
          children: [
            new TextRun({
              text: exp.title,
              bold: true,
              size: 20,
              color: '111827',
              font: 'Calibri',
            }),
            new TextRun({
              text: ` — ${exp.company}`,
              italics: true,
              size: 19,
              color: '374151',
              font: 'Calibri',
            }),
            new TextRun({
              text: `  (${exp.startDate} – ${exp.endDate})`,
              size: 18,
              color: '6B7280',
              font: 'Calibri',
            }),
          ],
        })
      );
      for (const bullet of exp.bullets) {
        children.push(
          new Paragraph({
            bullet: { level: 0 },
            spacing: { after: 30 },
            children: [
              new TextRun({
                text: bullet,
                size: 18,
                color: '374151',
                font: 'Calibri',
              }),
            ],
          })
        );
      }
    }
  }

  // Featured Projects
  if (data.projects.length > 0) {
    children.push(createSectionHeading('Featured Projects', accentHex));
    if (projectsLayout === 'one-col') {
      for (const proj of data.projects) {
        children.push(...buildProjectParagraphs(proj));
      }
    } else if (projectsLayout === 'two-col') {
      children.push(createTwoColumnProjectsTable(data.projects));
    } else {
      const detailed = data.projects.filter((p) => p.bullets.length > 0);
      const compact = data.projects.filter((p) => p.bullets.length === 0);
      for (const proj of detailed) {
        children.push(...buildProjectParagraphs(proj));
      }
      if (compact.length > 0) {
        children.push(createTwoColumnProjectsTable(compact));
      }
    }
  }

  // Education (full-width when not paired with Skills)
  if (!shouldPairSkillsEdu && educationItems.length > 0) {
    children.push(createSectionHeading('Education', accentHex));
    children.push(...buildEducationParagraphs());
  }

  // Certifications
  if (data.certificates.length > 0) {
    children.push(createSectionHeading('Certifications & Credentials', accentHex));
    for (const cert of data.certificates) {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: cert.title,
              bold: true,
              size: 19,
              color: '111827',
              font: 'Calibri',
            }),
            new TextRun({
              text: ` (${cert.issuer}) — ${cert.issueDate}`,
              size: 18,
              color: '4B5563',
              font: 'Calibri',
            }),
          ],
        })
      );
    }
  }

  // Additional Details
  if (data.personalDetails.length > 0) {
    children.push(createSectionHeading('Additional Details', accentHex));
    children.push(
      new Paragraph({
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: data.personalDetails
              .map((d) => `${d.label}${d.proficiency ? ` (${d.proficiency})` : ''}`)
              .join('  •  '),
            size: 18,
            color: '374151',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  const doc = new Document({
    title: `${personal.name} - Resume`,
    creator: personal.name,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              right: 720,
              bottom: 720,
              left: 720,
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBlob(doc);
}
