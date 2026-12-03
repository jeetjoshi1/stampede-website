// SITE SETTINGS. The editable values (tagline, mission, email, socials, form endpoint)
// live in src/content/settings.json, which /admin edits. Anything left empty is hidden on the site.
import data from "../content/settings.json";

// /admin omits empty fields, so any key may be missing.
const settings: Record<string, any> = data;

// Contact form: posts to the endpoint in settings (Web3Forms, tied to the team inbox by its access key).
// With no endpoint set it falls back to FormSubmit, which emails teamEmail once that address is confirmed.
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
  // GoatCounter site code (the part before .goatcounter.com). Empty = no visitor stats.
  goatcounter: (String(settings.goatcounter ?? "").trim().toLowerCase() || null) as string | null,
};

export const NAV = [
  { href: "/experiment", label: "Experiment" },
  { href: "/team", label: "Team" },
  { href: "/progress", label: "Progress" },
  { href: "/outreach", label: "Outreach" },
];
