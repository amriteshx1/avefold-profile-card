import { IndiaTime } from './IndiaTime';
import { ShareProfileButton } from './ShareProfileButton';
import activity from '../data/github-activity.json';

interface Experience {
  role: string;
  organization: string;
  detail: string;
}

interface ProfileCardProps {
  name: string;
  role: string;
  skills: readonly string[];
  portrait: string;
  portfolioUrl: string;
  experience: readonly Experience[];
}

const snapshotDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })
  .format(new Date(activity.through));

export function ProfileCard({ name, role, skills, portrait, portfolioUrl, experience }: ProfileCardProps) {
  return (
    <article className="profile-card" aria-labelledby="profile-name">
      <div className="profile-surface">
        <div className="profile-meta flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
          <span className="availability">Open to opportunities</span>
          <IndiaTime />
        </div>

        <header className="profile-intro text-center">
          <img className="profile-portrait" src={portrait} alt={`Portrait of ${name}`} width="824" height="1069" fetchPriority="high" />
          <h1 className="profile-name" id="profile-name">{name}</h1>
          <p className="profile-role">{role}</p>
          <ul className="profile-skills flex flex-wrap justify-center" role="list" aria-label="Technical skills">
            {skills.map((skill) => (
              <li className="skill-label" key={skill}>{skill}</li>
            ))}
          </ul>
        </header>

        <section className="profile-experience" aria-labelledby="experience-heading">
          <h2 id="experience-heading">Experience</h2>
          <ul className="experience-list grid" role="list">
            {experience.map(({ role, organization, detail }) => (
              <li key={organization}>
                <p className="experience-role">{role}</p>
                <p className="experience-detail">
                  {organization} <span className="detail-separator">·</span> {detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <div className="profile-actions grid grid-cols-2 gap-2.5">
          <a
            className="profile-action"
            href={portfolioUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={0}
          >
            Portfolio <span className="outbound-icon" aria-hidden="true" />
          </a>
          <ShareProfileButton name={name} role={role} />
        </div>
      </div>

      <a
        className="contribution-strip"
        href={`https://github.com/${activity.username}`}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={0}
        aria-describedby="contribution-date"
      >
        <span><strong>{activity.contributions.toLocaleString('en-US')}</strong> GitHub contributions in {activity.through.slice(0, 4)}</span>
        <span className="outbound-icon" aria-hidden="true" />
      </a>
      <p className="sr-only" id="contribution-date">
        From January 1 through <time dateTime={activity.through}>{snapshotDate}</time> UTC.
      </p>
    </article>
  );
}
