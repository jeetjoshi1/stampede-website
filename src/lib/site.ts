// SITE SETTINGS. The editable values (tagline, mission, email, socials, form endpoint)
// live in src/content/settings.json, which /admin edits. Anything left empty is hidden on the site.
import data from "../content/settings.json";

// /admin omits empty fields, so any key may be missing.
const settings: Record<string, any> = data;

// Contact form: messages are emailed to the team address by FormSubmit (no account; a new address
// has to be confirmed once, from the email FormSubmit sends after its first message).
// A form endpoint set in /admin is used instead.
const formEndpoint: string | null =
  settings.formEndpoint || (settings.teamEmail ? `https://formsubmit.co/ajax/${settings.teamEmail}` : null);

type Social = { label: string; href: string };

export const SITE = {
  name: "STAMPEDE",
  fullName: "Spacecraft Tensor And Mass Property Estimation During Excitation",
  institution: "University of Calgary · Schulich School of Engineering",
  description: settings.description as string,
  mission: settings.mission as string,
  tagline: (settings.tagline || null) as string | null,
  teamEmail: (settings.teamEmail || null) as string | null,
  socials: (settings.socials ?? []) as Social[],
  formEndpoint,
};

export const NAV = [
  { href: "/experiment", label: "Experiment" },
  { href: "/team", label: "Team" },
  { href: "/progress", label: "Progress" },
  { href: "/outreach", label: "Outreach" },
];
