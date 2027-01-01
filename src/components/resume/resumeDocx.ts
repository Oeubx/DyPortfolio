import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { ContactSettings, ResumeDesignTemplate } from '../../types';
import { resolvePersonalContact } from '../../lib/contactSettings';
import { ResumeDataPayload } from './ResumePDF';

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
  contactSettings?: ContactSettings | null
): Promise<Blob> {
  const personal = resolvePersonalContact(contactSettings);
  const activeTitles = data.selectedTitles !== undefined ? data.selectedTitles : personal.titles;
  const accentHex = TEMPLATE_ACCENT_HEX[designTemplate];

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

  const children: Paragraph[] = [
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

  // Technical Skills
  if (data.skills.length > 0) {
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
    for (const proj of data.projects) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 30 },
          children: [
            new TextRun({
              text: proj.title,
              bold: true,
              size: 20,
              color: '111827',
              font: 'Calibri',
            }),
            new TextRun({
              text: proj.techStack.length > 0 ? `  [${proj.techStack.join(', ')}]` : '',
              size: 17,
              color: '6B7280',
              font: 'Calibri',
            }),
          ],
        })
      );
      for (const bullet of proj.bullets) {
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

  // Education
  const educationItems = data.education ?? [];
  if (educationItems.length > 0) {
    children.push(createSectionHeading('Education', accentHex));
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
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 30 },
          children: headerRuns,
        })
      );
      if (edu.location) {
        children.push(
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
