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
  entrySubMeta: {
    fontSize: 7.8,
    color: '#4B5563',
    marginBottom: 2,
  },
  summaryText: {
    fontSize: 8.4,
    color: '#374151',
    lineHeight: 1.3,
  },
  projectDesc: {
    fontSize: 8.2,
    color: '#374151',
    marginTop: 1,
    marginBottom: 2,
    lineHeight: 1.24,
  },
  inlineLink: {
    fontSize: 7.8,
    color: '#111827',
    textDecoration: 'underline',
  },
  pageNumber: {
    position: 'absolute',
    fontSize: 7.5,
    bottom: 12,
    right: 28,
    color: '#6B7280',
  },
});

export interface ResumeDataPayload {
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillCategory[];
  certificates: CertificateItem[];
  personalDetails: PersonalDetailItem[];
  education?: EducationItem[];
}

const formatDisplayUrl = (url: string): string =>
  url.replace(/^https?:\/\//i, '').replace(/\/+$/, '');

export const ResumePDFDocument: React.FC<{
  data: ResumeDataPayload;
  pageMode?: ResumePageMode;
  designTemplate?: ResumeDesignTemplate;
  avatarUrl?: string | null;
  contactSettings?: ContactSettings | null;
}> = ({
  data,
  pageMode = 'one-page',
  designTemplate = 'classic-bw',
  avatarUrl,
  contactSettings,
}) => {
  const personal = resolvePersonalContact(contactSettings);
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

  const hasDistinctPersonalEmail =
    Boolean(personal.emailPersonal) &&
    personal.emailPersonal.toLowerCase() !== personal.emailProfessional.toLowerCase();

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
      {hasDistinctPersonalEmail && (
        <>
          <Text>•</Text>
          <Link
            src={`mailto:${personal.emailPersonal}`}
            style={{ ...styles.contactItem, color: onDark ? '#E2E8F0' : '#111827' }}
          >
            {personal.emailPersonal}
          </Link>
        </>
      )}
      {personal.phonePrimary && (
        <>
          <Text>•</Text>
          <Text style={{ color: onDark ? '#E2E8F0' : '#111827' }}>{personal.phonePrimary}</Text>
        </>
      )}
      {personal.phoneSecondary && (
        <>
          <Text>•</Text>
          <Text style={{ color: onDark ? '#E2E8F0' : '#111827' }}>{personal.phoneSecondary}</Text>
        </>
      )}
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
      {personal.socials.x && (
        <>
          <Text>•</Text>
          <Link
            src={personal.socials.x}
            style={{ ...styles.contactItem, color: onDark ? '#E2E8F0' : '#111827' }}
          >
            X
          </Link>
        </>
      )}
      {personal.socials.facebook && (
        <>
          <Text>•</Text>
          <Link
            src={personal.socials.facebook}
            style={{ ...styles.contactItem, color: onDark ? '#E2E8F0' : '#111827' }}
          >
            Facebook
          </Link>
        </>
      )}
    </View>
  );

  const renderExperiences = () =>
    data.experiences.length > 0 && (
      <View style={styles.section}>
        <Text style={sectionTitleStyle}>Experience</Text>
        {data.experiences.map((exp) => {
          const metaParts = [exp.employmentType, exp.location].filter(Boolean);
          return (
            <View key={exp.id} wrap={false} style={{ marginBottom: 4 }}>
              <View style={styles.entryHeader}>
                <Text>
                  <Text style={styles.entryTitle}>{exp.title}</Text>
                  {exp.company ? <Text style={styles.entryCompany}> — {exp.company}</Text> : null}
                </Text>
                <Text style={styles.entryDate}>
                  {exp.startDate} – {exp.endDate}
                </Text>
              </View>
              {metaParts.length > 0 && (
                <Text style={styles.entrySubMeta}>{metaParts.join(' • ')}</Text>
              )}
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
          );
        })}
      </View>
    );

  const renderProjects = () =>
    data.projects.length > 0 && (
      <View style={styles.section}>
        <Text style={sectionTitleStyle}>Featured Projects</Text>
        {data.projects.map((proj) => {
          const summary = (proj.description || proj.subtitle || '').trim();
          const metaParts = [proj.role, proj.clientOrContext].filter(Boolean);
          const hasLinks = Boolean(proj.liveUrl || proj.githubUrl);
          return (
            <View key={proj.id} wrap={false} style={{ marginBottom: 4 }}>
              <View style={styles.entryHeader}>
                <Text style={styles.entryTitle}>{proj.title}</Text>
                <Text style={styles.entryDate}>{proj.techStack.join(', ')}</Text>
              </View>
              {(metaParts.length > 0 || hasLinks) && (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 1.5 }}>
                  {metaParts.length > 0 && (
                    <Text style={styles.entrySubMeta}>{metaParts.join(' • ')}</Text>
                  )}
                  {proj.liveUrl && (
                    <Link src={proj.liveUrl} style={styles.inlineLink}>
                      Website
                    </Link>
                  )}
                  {proj.githubUrl && (
                    <Link src={proj.githubUrl} style={styles.inlineLink}>
                      GitHub
                    </Link>
                  )}
                </View>
              )}
              {summary ? <Text style={styles.projectDesc}>{summary}</Text> : null}
              {proj.bullets.length > 0 && (
                <View style={styles.bulletList}>
                  {proj.bullets.map((bullet, idx) => (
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

  const renderEducation = () =>
    data.education &&
    data.education.length > 0 && (
      <View style={styles.section}>
        <Text style={sectionTitleStyle}>Education</Text>
        {data.education.map((edu) => (
          <View key={edu.id} wrap={false} style={{ marginBottom: 4 }}>
            <View style={styles.entryHeader}>
              <Text>
                <Text style={styles.entryTitle}>{edu.degree}</Text>
                {edu.institution ? (
                  <Text style={styles.entryCompany}> — {edu.institution}</Text>
                ) : null}
              </Text>
              {(edu.startDate || edu.endDate) && (
                <Text style={styles.entryDate}>
                  {[edu.startDate, edu.endDate].filter(Boolean).join(' – ')}
                </Text>
              )}
            </View>
            {edu.location && <Text style={styles.entrySubMeta}>{edu.location}</Text>}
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
        ))}
      </View>
    );

  return (
    <Document title={`${personal.name} - Resume`} author={personal.name}>
      {isNavyBanner ? (
        <Page size="A4" wrap={!isOnePage} style={styles.navyPage}>
          {/* Deep Muted Navy Banner */}
          <View style={styles.navyBanner}>
            {cleanAvatar ? <Image src={cleanAvatar} style={styles.avatar} /> : null}
            <View style={{ flex: 1 }}>
              <Text style={{ ...styles.name, color: '#FFFFFF' }}>{personal.name}</Text>
              <Text style={{ ...styles.title, color: '#CBD5E1' }}>
                {personal.titles.join(' | ')}
              </Text>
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
              <Text style={styles.title}>{personal.titles.join(' | ')}</Text>
              {renderContactBar(false)}
            </View>
            {!isTeal && cleanAvatar ? <Image src={cleanAvatar} style={styles.avatar} /> : null}
          </View>

          {/* Professional Summary */}
          {personal.bio ? (
            <View style={styles.section}>
              <Text style={sectionTitleStyle}>Professional Summary</Text>
              <Text style={styles.summaryText}>{personal.bio}</Text>
            </View>
          ) : null}

          {/* Technical Skills */}
          {data.skills.length > 0 && (
            <View style={styles.section}>
              <Text style={sectionTitleStyle}>Technical Skills</Text>
              {data.skills.map((skillGroup) => (
                <View key={skillGroup.category} style={styles.skillRow}>
                  <Text style={styles.skillCategory}>{skillGroup.category}:</Text>
                  <Text style={styles.skillList}>{skillGroup.items.join(', ')}</Text>
                </View>
              ))}
            </View>
          )}

          {renderExperiences()}
          {renderProjects()}
          {renderEducation()}

          {/* Certifications */}
          {data.certificates.length > 0 && (
            <View style={styles.section}>
              <Text style={sectionTitleStyle}>Certifications & Credentials</Text>
              {data.certificates.map((cert) => (
                <View key={cert.id} style={styles.certRow}>
                  <Text style={styles.certTitle}>
                    {cert.credentialUrl ? (
                      <Link src={cert.credentialUrl} style={{ color: '#111827', textDecoration: 'none' }}>
                        {cert.title}
                      </Link>
                    ) : (
                      cert.title
                    )}{' '}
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
