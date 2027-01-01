import React from 'react';
import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import {
  CertificateItem,
  ContactSettings,
  EducationItem,
  ExperienceItem,
  PersonalDetailItem,
  ProjectItem,
  ResumeDesignTemplate,
  ResumePageMode,
  ResumeProjectsLayout,
  SkillCategory,
} from '../../types';
import { resolvePersonalContact } from '../../lib/contactSettings';

const styles = StyleSheet.create({
  page: {
    paddingTop: 26,
    paddingBottom: 26,
    paddingHorizontal: 32,
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111827',
    lineHeight: 1.28,
  },
  navyPage: {
    padding: 0,
    fontFamily: 'Helvetica',
    fontSize: 8.5,
    color: '#111827',
    lineHeight: 1.25,
  },
  navyBanner: {
    backgroundColor: '#0F1E36',
    paddingVertical: 18,
    paddingHorizontal: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  navyBody: {
    flexDirection: 'row',
    flex: 1,
  },
  navySidebar: {
    width: '31%',
    backgroundColor: '#F1F5F9',
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRightWidth: 0.75,
    borderRightColor: '#CBD5E1',
  },
  navyMain: {
    width: '69%',
    paddingVertical: 16,
    paddingHorizontal: 18,
  },
  header: {
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#111827',
    borderBottomStyle: 'solid',
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  slateHeader: {
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#1E293B',
    paddingLeft: 10,
    borderBottomWidth: 0.75,
    borderBottomColor: '#CBD5E1',
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  tealTopRule: {
    height: 4,
    backgroundColor: '#115E59',
    marginBottom: 10,
  },
  tealHeader: {
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 4,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    objectFit: 'cover',
  },
  name: {
    fontSize: 17,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  title: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    color: '#374151',
    marginBottom: 4,
  },
  contactBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    fontSize: 7.8,
    color: '#4B5563',
  },
  contactItem: {
    color: '#111827',
    textDecoration: 'none',
  },
  section: {
    marginTop: 7,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 9.5,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    borderBottomWidth: 0.75,
    borderBottomColor: '#9CA3AF',
    borderBottomStyle: 'solid',
    paddingBottom: 2,
    marginBottom: 5,
    color: '#111827',
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 1,
  },
  entryTitle: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 9,
    color: '#111827',
  },
  entryCompany: {
    fontFamily: 'Helvetica-Oblique',
    fontSize: 8.5,
    color: '#374151',
  },
  entryDate: {
    fontSize: 8,
    color: '#4B5563',
  },
  bulletList: {
    marginTop: 2,
    marginBottom: 4,
    paddingLeft: 8,
  },
  bulletItem: {
    flexDirection: 'row',
    marginBottom: 1.5,
  },
  bulletDot: {
    width: 3,
    fontSize: 8,
    marginRight: 4,
  },
  bulletText: {
    flex: 1,
    fontSize: 8.4,
    color: '#374151',
    lineHeight: 1.24,
  },
  skillRow: {
    flexDirection: 'row',
    marginBottom: 2.5,
  },
  skillCategory: {
    width: 100,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.4,
    color: '#111827',
  },
  skillList: {
    flex: 1,
    fontSize: 8.4,
    color: '#374151',
  },
  certRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
    fontSize: 8.4,
  },
  certTitle: {
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
  },
  certMeta: {
    color: '#4B5563',
    fontSize: 8,
  },
  pageNumber: {
    position: 'absolute',
    fontSize: 7.5,
    bottom: 12,
    right: 28,
    color: '#6B7280',
  },
  twoColRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 4,
  },
  twoColCell: {
    width: '48.5%',
  },
  projectSummary: {
    fontSize: 8.1,
    color: '#4B5563',
    lineHeight: 1.24,
    marginTop: 1.5,
  },
  projectMetaInline: {
    fontSize: 7.6,
    color: '#6B7280',
    marginTop: 1,
  },
  pairedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    marginBottom: 8,
  },
  pairedSkillsCol: {
    width: '46%',
  },
  pairedEduCol: {
    width: '54%',
  },
});

function chunkPairs<T>(items: T[]): Array<[T, T | null]> {
  const rows: Array<[T, T | null]> = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push([items[i], items[i + 1] ?? null]);
  }
  return rows;
}

function getProjectResumeMeta(proj: ProjectItem): {
  summary: string;
  meta: string;
  role: string;
} {
  const summary =
    proj.bullets.length === 0 ? (proj.description || proj.subtitle || '').trim() : '';
  const meta =
    proj.techStack.length > 0
      ? proj.techStack.join(', ')
      : proj.tags.slice(0, 4).join(', ');
  const role = (proj.role || '').trim();
  return { summary, meta, role };
}

export interface ResumeDataPayload {
  selectedTitles?: string[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  education?: EducationItem[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
}

const formatDisplayUrl = (url: string): string =>
  url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

export const ResumePDFDocument: React.FC<{
  data: ResumeDataPayload;
  pageMode?: ResumePageMode;
  designTemplate?: ResumeDesignTemplate;
  projectsLayout?: ResumeProjectsLayout;
  pairSkillsWithEducation?: boolean;
  avatarUrl?: string | null;
  contactSettings?: ContactSettings | null;
}> = ({
  data,
  pageMode = 'one-page',
  designTemplate = 'classic-bw',
  projectsLayout = 'two-col',
  pairSkillsWithEducation = true,
  avatarUrl,
  contactSettings,
}) => {
  const personal = resolvePersonalContact(contactSettings);
  const activeTitles = data.selectedTitles !== undefined ? data.selectedTitles : personal.titles;
  const isOnePage = pageMode === 'one-page';
  const isNavyBanner = designTemplate === 'navy-banner';
  const isSlate = designTemplate === 'slate-editorial';
  const isTeal = designTemplate === 'teal-minimal';
  const cleanAvatar = (avatarUrl || '').trim();

  const accentColor = isNavyBanner
    ? '#1E3A5F'
    : isSlate
    ? '#1E293B'
    : isTeal
    ? '#0F766E'
    : '#111827';

  const sectionTitleStyle = {
    ...styles.sectionTitle,
    color: accentColor,
    borderBottomColor: isTeal ? '#99F6E4' : isSlate || isNavyBanner ? '#CBD5E1' : '#9CA3AF',
  };

  const renderContactBar = (onDark = false) => (
    <View style={{ ...styles.contactBar, color: onDark ? '#CBD5E1' : '#4B5563' }}>
      <Text>{personal.location}</Text>
      <Text>•</Text>
      <Link
        src={`mailto:${personal.emailProfessional}`}
        style={{ ...styles.contactItem, color: onDark ? '#FFFFFF' : '#111827' }}
      >
        {personal.emailProfessional}
      </Link>
      {personal.portfolioUrl && (
        <>
          <Text>•</Text>
          <Link
            src={personal.portfolioUrl}
            style={{ ...styles.contactItem, color: onDark ? '#FFFFFF' : '#111827' }}
          >
            {formatDisplayUrl(personal.portfolioUrl)}
          </Link>
        </>
      )}
      {personal.socials.linkedin && (
        <>
          <Text>•</Text>
          <Link
            src={personal.socials.linkedin}
            style={{ ...styles.contactItem, color: onDark ? '#E2E8F0' : '#111827' }}
          >
            LinkedIn
          </Link>
        </>
      )}
      {personal.socials.github && (
        <>
          <Text>•</Text>
          <Link
            src={personal.socials.github}
            style={{ ...styles.contactItem, color: onDark ? '#E2E8F0' : '#111827' }}
          >
            GitHub
          </Link>
        </>
      )}
    </View>
  );

  const renderExperiences = () =>
    data.experiences.length > 0 && (
      <View style={styles.section}>
        <Text style={sectionTitleStyle}>Experience</Text>
        {data.experiences.map((exp) => (
          <View key={exp.id} wrap={false} style={{ marginBottom: 4 }}>
            <View style={styles.entryHeader}>
              <Text>
                <Text style={styles.entryTitle}>{exp.title}</Text>
                <Text style={styles.entryCompany}> — {exp.company}</Text>
              </Text>
              <Text style={styles.entryDate}>
                {exp.startDate} – {exp.endDate}
              </Text>
            </View>
            {exp.bullets.length > 0 && (
              <View style={styles.bulletList}>
                {exp.bullets.map((bullet, idx) => (
                  <View key={idx} style={styles.bulletItem}>
                    <Text style={styles.bulletDot}>•</Text>
                    <Text style={styles.bulletText}>{bullet}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>
    );

  const renderProjectEntry = (proj: ProjectItem, compactCell = false) => {
    const { summary, meta, role } = getProjectResumeMeta(proj);
    return (
      <View
        key={proj.id}
        wrap={false}
        style={compactCell ? styles.twoColCell : { marginBottom: 3.5 }}
      >
        <View style={compactCell ? { marginBottom: 1 } : styles.entryHeader}>
          <Text style={styles.entryTitle}>
            {proj.title}
            {role ? (
              <Text style={{ fontFamily: 'Helvetica-Oblique', color: '#4B5563', fontSize: 8.5 }}>
                {' '}— {role}
              </Text>
            ) : null}
          </Text>
          {!compactCell && meta ? <Text style={styles.entryDate}>{meta}</Text> : null}
        </View>
        {compactCell && meta ? <Text style={styles.projectMetaInline}>{meta}</Text> : null}
        {proj.bullets.length > 0 ? (
          <View style={styles.bulletList}>
            {proj.bullets.map((bullet, idx) => (
              <View key={idx} style={styles.bulletItem}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{bullet}</Text>
              </View>
            ))}
          </View>
        ) : summary ? (
          <Text style={styles.projectSummary}>{summary}</Text>
        ) : null}
      </View>
    );
  };

  const renderProjects = () => {
    if (data.projects.length === 0) return null;

    if (projectsLayout === 'one-col') {
      return (
        <View style={styles.section}>
          <Text style={sectionTitleStyle}>Featured Projects</Text>
          {data.projects.map((proj) => renderProjectEntry(proj, false))}
        </View>
      );
    }

    if (projectsLayout === 'two-col') {
      const pairs = chunkPairs(data.projects);
      return (
        <View style={styles.section}>
          <Text style={sectionTitleStyle}>Featured Projects</Text>
          {pairs.map(([left, right], idx) => (
            <View key={`${left.id}-${idx}`} wrap={false} style={styles.twoColRow}>
              {renderProjectEntry(left, true)}
              {right ? renderProjectEntry(right, true) : <View style={styles.twoColCell} />}
            </View>
          ))}
        </View>
      );
    }

    // Hybrid: full-width bulleted projects first, then 2-column compact grid for non-bulleted projects
    const detailed = data.projects.filter((p) => p.bullets.length > 0);
    const compact = data.projects.filter((p) => p.bullets.length === 0);
    const compactPairs = chunkPairs(compact);

    return (
      <View style={styles.section}>
        <Text style={sectionTitleStyle}>Featured Projects</Text>
        {detailed.map((proj) => renderProjectEntry(proj, false))}
        {compactPairs.map(([left, right], idx) => (
          <View
            key={`${left.id}-${idx}`}
            wrap={false}
            style={{ ...styles.twoColRow, marginTop: idx === 0 && detailed.length > 0 ? 3 : 0 }}
          >
            {renderProjectEntry(left, true)}
            {right ? renderProjectEntry(right, true) : <View style={styles.twoColCell} />}
          </View>
        ))}
      </View>
    );
  };

  const renderEducation = (inPairedCol = false) => {
    const educationItems = data.education ?? [];
    if (educationItems.length === 0) return null;
    return (
      <View style={inPairedCol ? undefined : styles.section}>
        <Text style={sectionTitleStyle}>Education</Text>
        {educationItems.map((edu) => {
          const dateRange = [edu.startDate, edu.endDate].filter(Boolean).join(' – ');
          return (
            <View key={edu.id} wrap={false} style={{ marginBottom: 3.5 }}>
              <View style={styles.entryHeader}>
                <Text>
                  <Text style={styles.entryTitle}>{edu.degree || edu.institution}</Text>
                  {edu.degree && edu.institution ? (
                    <Text style={styles.entryCompany}> — {edu.institution}</Text>
                  ) : null}
                </Text>
                {dateRange ? <Text style={styles.entryDate}>{dateRange}</Text> : null}
              </View>
              {edu.location ? (
                <Text style={{ fontSize: 7.8, color: '#4B5563', marginBottom: 1 }}>
                  {edu.location}
                </Text>
              ) : null}
              {edu.bullets.length > 0 && (
                <View style={styles.bulletList}>
                  {edu.bullets.map((bullet, idx) => (
                    <View key={idx} style={styles.bulletItem}>
                      <Text style={styles.bulletDot}>•</Text>
                      <Text style={styles.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <Document title={`${personal.name} - Resume`} author={personal.name}>
      {isNavyBanner ? (
        <Page size="A4" wrap={!isOnePage} style={styles.navyPage}>
          {/* Deep Muted Navy Banner */}
          <View style={styles.navyBanner}>
            {cleanAvatar ? <Image src={cleanAvatar} style={styles.avatar} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={{ ...styles.name, color: '#FFFFFF' }}>{personal.name}</Text>
              {activeTitles.length > 0 && (
                <Text style={{ ...styles.title, color: '#CBD5E1' }}>
                  {activeTitles.join(' | ')}
                </Text>
              )}
              {renderContactBar(true)}
            </View>
          </View>

          {/* 2-Column Body */}
          <View style={styles.navyBody}>
            <View style={styles.navySidebar}>
              <View style={styles.section}>
                <Text style={sectionTitleStyle}>Profile</Text>
                <Text style={{ fontSize: 8, color: '#334155', lineHeight: 1.3 }}>
                  {personal.bio}
                </Text>
              </View>

              {data.skills.length > 0 && (
                <View style={styles.section}>
                  <Text style={sectionTitleStyle}>Skills</Text>
                  {data.skills.map((group) => (
                    <View key={group.category} style={{ marginBottom: 4 }}>
                      <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 8, color: '#0F172A' }}>
                        {group.category}
                      </Text>
                      <Text style={{ fontSize: 7.8, color: '#334155' }}>
                        {group.items.join(', ')}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {data.certificates.length > 0 && (
                <View style={styles.section}>
                  <Text style={sectionTitleStyle}>Certifications</Text>
                  {data.certificates.map((cert) => (
                    <View key={cert.id} style={{ marginBottom: 3 }}>
                      <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 8, color: '#0F172A' }}>
                        {cert.title}
                      </Text>
                      <Text style={{ fontSize: 7.5, color: '#475569' }}>
                        {cert.issuer} • {cert.issueDate}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {data.personalDetails.length > 0 && (
                <View style={styles.section}>
                  <Text style={sectionTitleStyle}>Details</Text>
                  <Text style={{ fontSize: 7.8, color: '#334155', lineHeight: 1.3 }}>
                    {data.personalDetails
                      .map((d) => `${d.label}${d.proficiency ? ` (${d.proficiency})` : ''}`)
                      .join(' • ')}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.navyMain}>
              {renderExperiences()}
              {renderProjects()}
              {renderEducation()}
            </View>
          </View>

          {!isOnePage && (
            <Text
              style={styles.pageNumber}
              render={({ pageNumber, totalPages }) =>
                totalPages > 1 ? `Page ${pageNumber} / ${totalPages}` : ''
              }
              fixed
            />
          )}
        </Page>
      ) : (
        <Page
          size="A4"
          wrap={!isOnePage}
          style={
            isOnePage
              ? { ...styles.page, paddingTop: 20, paddingBottom: 20, lineHeight: 1.22 }
              : { ...styles.page, paddingBottom: 34 }
          }
        >
          {isTeal && <View style={styles.tealTopRule} />}

          {/* Header */}
          <View style={isSlate ? styles.slateHeader : isTeal ? styles.tealHeader : styles.header}>
            {isTeal && cleanAvatar ? <Image src={cleanAvatar} style={styles.avatar} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={{ ...styles.name, color: accentColor }}>{personal.name}</Text>
              {activeTitles.length > 0 && (
                <Text style={styles.title}>{activeTitles.join(' | ')}</Text>
              )}
              {renderContactBar(false)}
            </View>
            {!isTeal && cleanAvatar ? <Image src={cleanAvatar} style={styles.avatar} /> : null}
          </View>

          {/* Technical Skills & Education (Side-by-Side when paired & both present) */}
          {pairSkillsWithEducation &&
          data.skills.length > 0 &&
          (data.education?.length ?? 0) > 0 ? (
            <View style={styles.pairedRow}>
              <View style={styles.pairedSkillsCol}>
                <Text style={sectionTitleStyle}>Technical Skills</Text>
                {data.skills.map((skillGroup) => (
                  <View key={skillGroup.category} style={{ marginBottom: 3 }}>
                    <Text style={{ fontFamily: 'Helvetica-Bold', fontSize: 8.2, color: '#111827' }}>
                      {skillGroup.category}
                    </Text>
                    <Text style={{ fontSize: 8.1, color: '#374151', lineHeight: 1.24 }}>
                      {skillGroup.items.join(', ')}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={styles.pairedEduCol}>{renderEducation(true)}</View>
            </View>
          ) : (
            data.skills.length > 0 && (
              <View style={styles.section}>
                <Text style={sectionTitleStyle}>Technical Skills</Text>
                {data.skills.map((skillGroup) => (
                  <View key={skillGroup.category} style={styles.skillRow}>
                    <Text style={styles.skillCategory}>{skillGroup.category}:</Text>
                    <Text style={styles.skillList}>{skillGroup.items.join(', ')}</Text>
                  </View>
                ))}
              </View>
            )
          )}

          {renderExperiences()}
          {renderProjects()}
          {!(
            pairSkillsWithEducation &&
            data.skills.length > 0 &&
            (data.education?.length ?? 0) > 0
          ) && renderEducation(false)}

          {/* Certifications */}
          {data.certificates.length > 0 && (
            <View style={styles.section}>
              <Text style={sectionTitleStyle}>Certifications & Credentials</Text>
              {data.certificates.map((cert) => (
                <View key={cert.id} style={styles.certRow}>
                  <Text style={styles.certTitle}>
                    {cert.title}{' '}
                    <Text style={{ fontFamily: 'Helvetica', fontSize: 8 }}>({cert.issuer})</Text>
                  </Text>
                  <Text style={styles.certMeta}>{cert.issueDate}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Additional Details */}
          {data.personalDetails.length > 0 && (
            <View style={styles.section}>
              <Text style={sectionTitleStyle}>Additional Details</Text>
              <View style={styles.skillRow}>
                <Text style={styles.skillCategory}>Languages & Extras:</Text>
                <Text style={styles.skillList}>
                  {data.personalDetails
                    .map((d) => `${d.label}${d.proficiency ? ` (${d.proficiency})` : ''}`)
                    .join(' • ')}
                </Text>
              </View>
            </View>
          )}

          {!isOnePage && (
            <Text
              style={styles.pageNumber}
              render={({ pageNumber, totalPages }) =>
                totalPages > 1 ? `Page ${pageNumber} / ${totalPages}` : ''
              }
              fixed
            />
          )}
        </Page>
      )}
    </Document>
  );
};
