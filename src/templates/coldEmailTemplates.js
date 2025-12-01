export const DEFAULT_SUBJECT_TEMPLATES = [
  {
    id: 'subject-strong-intro',
    name: 'Subject: Strong Intro',
    content: 'Experienced SDE exploring opportunities at {{company}}'
  },
  {
    id: 'subject-project-impact',
    name: 'Subject: Project Impact',
    content: 'Built {{projectImpact}} — interested in contributing at {{company}}'
  },
  {
    id: 'subject-referral-seeking',
    name: 'Subject: Referral Ask',
    content: 'Quick question about SDE roles at {{company}}'
  },
  {
    id: 'subject-short-hook',
    name: 'Subject: Short Hook',
    content: 'Interested in joining the engineering team at {{company}}'
  },
  {
    id: 'subject-curiosity',
    name: 'Subject: Curious About Roles',
    content: 'Curious — is {{company}} hiring SDEs for {{teamOrRole}}?'
  }
];

export const DEFAULT_EMAIL_TEMPLATES = [
 
  {
    id: 'sde-job-intro',
    name: 'SDE Job Inquiry – Intro + Value',
    content:
      "Hi {{name}},\n\nI'm {{fullName}}, a Software Development Engineer skilled in {{skills}}. Recently, I built {{achievementOrProject}}, improving {{metricOrOutcome}}.\n\nI'm currently exploring SDE opportunities and have a strong interest in what {{company}} is building — particularly around {{relevantDomain}}.\n\nIf possible, could you point me to the right hiring manager/team, or spare a quick 10 minutes for a chat? Happy to share my resume and project links.\n\nThanks,\n{{fullName}}"
  },
  {
    id: 'sde-experience-showcase',
    name: 'SDE Experience + Ask',
    content:
      "Hello {{name}},\n\nI'm {{fullName}}, a software engineer focused on {{techStack}} with hands-on experience delivering {{impactOrExample}} at {{previousCompany}}.\n\nI've been following {{company}}'s work in {{domain}} and would love to explore whether there's an SDE role that aligns with my background.\n\nWould you be open to a short call, or guiding me to someone from the engineering team? I can share my CV and GitHub upon request.\n\nBest regards,\n{{fullName}}"
  },
  {
    id: 'sde-direct-ask',
    name: 'SDE Short & Direct (Job Opportunity)',
    content:
      "Hi {{name}},\n\nI'm {{fullName}}, an SDE skilled in {{skills}}. I'm currently exploring new software engineering roles and am particularly interested in {{company}}.\n\nAre there any open or upcoming positions that you think might be a fit? I'd appreciate any direction or a quick chat.\n\nThanks,\n{{fullName}}"
  },
  {
    id: 'sde-curiosity-opener',
    name: 'SDE Curiosity + Soft Ask',
    content:
      "Hi {{name}},\n\nQuick question — is {{company}} hiring SDEs for {{specificRoleOrTeam}}? I’m {{fullName}}, a developer experienced in {{techStack}} and have built {{notableProject}}.\n\nIf there’s someone better to reach out to, I’d appreciate the referral. Can also share resume, portfolio, and GitHub.\n\nRegards,\n{{fullName}}"
  },
  {
    id: 'sde-value-forward',
    name: 'SDE Value Forward + Job Interest',
    content:
      "Hey {{name}},\n\nI’m {{fullName}}, an SDE with experience in {{skills}}. At {{pastCompany}}, I worked on {{project}}, resulting in {{impact}}.\n\nI admire how {{company}} approaches {{domain}}, and I’d love to explore roles where I could contribute. Could you guide me toward the right recruiter or engineering manager?\n\nThanks a lot,\n{{fullName}}"
  },
  {
    id: 'sde-value-detailed',
    name: 'SDE Deep Value + Job Inquiry',
    content:
      "Hi {{name}},\n\nI'm {{fullName}}, a Software Development Engineer experienced in {{skills}}. Over the past {{yearsExperience}} years, I've built systems such as {{projectOrSystem}}, which resulted in {{impactOrOutcome}}.\n\nI’ve been following {{company}}’s work, especially your progress in {{relevantDomain}}, and I genuinely admire the engineering challenges you’re solving. Your recent work on {{specificProductOrTech}} particularly caught my attention.\n\nI’m currently exploring new SDE opportunities where I can contribute to large-scale, impactful engineering problems. I'd love to understand if there are open roles or upcoming needs within your engineering team that align with my background.\n\nWould you be open to a short conversation, or could you point me toward the right recruiter or hiring manager? I’m happy to share my resume, GitHub, and a brief breakdown of my past projects.\n\nThanks so much for your time,\n{{fullName}}"
  },
  {
    id: 'sde-project-forward',
    name: 'SDE Project-Forward + Elegant Ask',
    content:
      "Hello {{name}},\n\nI’m {{fullName}}, and I specialize in {{primaryTechStack}}. Recently, I engineered {{project}}, which {{resultOrImpact}}. I enjoy building scalable, resilient systems and working on challenges around {{technicalInterest}}.\n\nI've been following the engineering blog and product updates at {{company}}, and I’m impressed by your approach to solving {{specificChallengeCompanyFaces}}. It aligns closely with the type of engineering work I’m passionate about.\n\nI wanted to ask whether the team is currently hiring SDEs or if there’s someone you’d recommend I speak with regarding potential roles. I’d be glad to send a resume or share a demo of my recent work.\n\nWarm regards,\n{{fullName}}"
  },
  {
    id: 'sde-curiosity-detailed',
    name: 'SDE Curiosity + High Interest + Soft Ask',
    content:
      "Hi {{name}},\n\nI hope you're doing well. I’m {{fullName}}, a developer focused on {{skills}}. I've built solutions like {{project}}, achieving {{impact}}.\n\nI’m reaching out because I'm genuinely curious about {{company}}’s engineering culture and potential opportunities. I’ve always admired how your team approaches {{domainOrTech}}, and I’d love to understand how SDEs contribute to building {{specificProductOrFeature}}.\n\nIf you're open to it, could we connect for a short chat? Even 10–12 minutes would be incredibly valuable. Alternatively, I’d appreciate being pointed to the right recruiter or hiring manager.\n\nThanks for considering my note,\n{{fullName}}"
  },
  {
    id: 'sde-direct-impact',
    name: 'SDE Direct Value + Impact Statement + Ask',
    content:
      "Hey {{name}},\n\nI'm {{fullName}}, an SDE with hands-on experience in {{skills}}. At {{previousCompany}}, I led the development of {{majorProject}}, which delivered {{strongMetric}}.\n\nSeeing how {{company}} is innovating in {{domain}}, I feel my background in {{relatedSkill}} could be a strong match for your engineering challenges.\n\nAre there any SDE openings or upcoming hiring plans? I’d appreciate any guidance—or even a quick chat. Happy to send code samples or project links.\n\nThanks,\n{{fullName}}"
  },
  {
    id: 'sde-polished-professional',
    name: 'SDE Polished & Professional Job Inquiry',
    content:
      "Dear {{name}},\n\nI’m {{fullName}}, a software developer with expertise in {{skills}}. My recent work includes {{notableAchievement}}, which helped improve {{teamOrSystem}} by {{metric}}.\n\nI’m exploring opportunities at companies building meaningful, large-scale technology, and {{company}} stands out because of your work in {{relevantDomain}}.\n\nIf there are open SDE roles or relevant teams hiring, I would be grateful if you could direct me to them. I'd also be glad to share my resume and project portfolio for consideration.\n\nThank you for your time,\n{{fullName}}"
  }
];

const DEFAULT_COLD_EMAIL_TEMPLATES = DEFAULT_EMAIL_TEMPLATES;

export default DEFAULT_COLD_EMAIL_TEMPLATES;
