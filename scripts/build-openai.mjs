#!/usr/bin/env node

// Builds the skills-only OpenAI plugin (ChatGPT and Codex directory) from the
// root skill folders into dist/openai/slashskills/, validates it against the
// submission rules, and zips it to dist/slashskills-openai.zip.
//
// Root skills stay the source of truth. Renames and text edits apply to the
// copies only. Every edit must match exactly once, so a changed source skill
// fails the build instead of shipping a stale or partial edit.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { extractMarkdownLinks } from "./markdown-links.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distRoot = path.join(repoRoot, "dist");
const pluginRoot = path.join(distRoot, "openai", "slashskills");
const zipPath = path.join(distRoot, "slashskills-openai.zip");
const iconSource = path.join(repoRoot, "plugin", ".claude-plugin", "icon.png");

// Root folder name -> package skill name.
const RENAMES = {
  supabase: "backend-with-supabase",
};

// Provider-neutral wording for Claude-specific text. Keyed by root path.
const EDITS = {
  "who-to-sell-to/SKILL.md": [
    [
      "chat-only runs publish the report as a doc or page.",
      "chat-only runs return the report in the reply.",
    ],
    [
      "- **Filesystem available** (Claude Code, Codex, Cursor): copy",
      "- **Filesystem available** (an agent working in a local folder): copy",
    ],
    [
      "- **Chat only** (Claude app, no files): create a doc or publish a page with the same sections.",
      "- **Chat only** (no file access): write the report in the reply with the same sections.",
    ],
  ],
  "ai-product-development/references/streaming.md": [
    ["import { anthropic } from '@ai-sdk/anthropic';\n", ""],
    [
      "model: anthropic(process.env.AI_MODEL!),",
      "model: getModel(), // the project's installed AI SDK provider and model ID",
    ],
  ],
};

// Package skill name -> [lead, detail]. Codex shortens descriptions to about
// 120 characters when listing skills, so the lead must say what the skill does
// and when to use it within that budget. The detail follows the lead.
const DESCRIPTIONS = {
  "agent-instructions": [
    "Write or fix AGENTS.md, CLAUDE.md or Cursor rules for a repo. Use when setting up or updating coding agent instructions.",
    "Builds them from repository evidence and reconciles stale, duplicated or conflicting guidance.",
  ],
  "ai-cost-audit": [
    "Audit AI spend and unit economics. Use when the AI bill is too high, picking a cheaper model, or cutting LLM costs.",
    "Covers usage, billing, margin, pricing, routing, caching and batching, with savings measured or verified.",
  ],
  "ai-product-development": [
    "Build AI features into an app. Use when adding LLM chat, streaming responses, tool calling or AI generation.",
    "Covers model selection, streaming UX, safety, evaluation, observability and cost controls.",
  ],
  analytics: [
    "Set up analytics and error monitoring. Use when adding PostHog, Sentry, event tracking, dashboards or health checks.",
    "Covers event design, consent-aware tracking, incident visibility and observability.",
  ],
  "auth-implementation": [
    "Add sign-in and access control. Use when implementing auth, login, sessions, roles or protected routes in an app.",
    "Covers Clerk, NextAuth and Supabase Auth, authorization, tenant isolation, identity sync and account linking.",
  ],
  "backend-with-supabase": [
    "Set up or audit a Supabase backend. Use when adding Supabase tables, RLS policies, migrations, storage or typed clients.",
    "Covers grants, external auth, data access repairs and tenant isolation.",
  ],
  changelog: [
    "Write a changelog from git history. Use when asked for release notes, a weekly update or a changelog card from commits.",
    "Works from a verified git range, fits the copy to the audience and can produce visual assets.",
  ],
  "cold-outreach": [
    "Write cold emails and outreach sequences. Use when contacting prospects, investors or partners, or fixing a draft.",
    "Also covers candidates and other professional contacts, research, introductions, replies, follow-ups and audits of existing messages.",
  ],
  "credit-metering": [
    "Add usage credits to an app. Use when building credit balances, pay-per-use billing, credit packs or usage limits.",
    "Covers atomic reservations, spending, grants, purchases, expiration, refunds, UI state and an immutable ledger.",
  ],
  "decision-doc": [
    "Write a decision doc. Use when choosing between options, comparing approaches, or recording why a call was made.",
    "Covers options, evidence, tradeoffs, ownership and review triggers.",
  ],
  "demo-video": [
    "Make a product demo video with Remotion. Use when asked for a demo, walkthrough, launch clip or explainer video.",
    "Covers treatment, script, storyboard, build and render checks, with each claim shown on screen.",
  ],
  "deploy-check": [
    "Run a pre-deploy check. Use before deploying, pushing to production or approving a release, to catch what would break.",
    "Checks release scope, tests, builds, secrets, migrations, dependencies, configuration, observability and rollback.",
  ],
  "email-with-resend": [
    "Send app email with Resend. Use when adding transactional email, email templates, campaigns or fixing Resend delivery.",
    "Covers queues, preferences, audiences, webhooks, consent and delivery safety.",
  ],
  fundraising: [
    "Prepare a startup fundraise. Use when deciding whether to raise, fixing a pitch deck, or preparing for diligence.",
    "Also covers finding investors, venture fit, round plans, investor meetings and running an active process.",
  ],
  humanize: [
    "Make AI-sounding writing sound human. Use when text feels robotic, generic, over-polished or unlike its author.",
    "Edits or audits prose for AI patterns while keeping voice, meaning, uncertainty and format.",
  ],
  "image-editing": [
    "Edit a supplied image without breaking it. Use when changing a photo, mockup or product shot over several revisions.",
    "Preserves product identity, exact copy, composition and previously approved changes.",
  ],
  "interface-design": [
    "Design and build web UI. Use when creating or redesigning a page, dashboard, app screen, workflow or component.",
    "Grounds decisions in product, content, brand and interaction evidence and ships production code.",
  ],
  "landing-copy": [
    "Write landing page copy. Use when a homepage, pricing or waitlist page needs a clearer headline, positioning or CTA.",
    "Covers research, proof, objections and audits of existing messaging.",
  ],
  "landing-page": [
    "Build or fix a landing page. Use when creating a marketing, home or launch page, or when a page isn't converting.",
    "Coordinates message, proof, structure, interface and verification around one clear job.",
  ],
  "mobile-first": [
    "Fix mobile and responsive layout bugs. Use when a page breaks on phones, overflows, clips, stacks badly or fails touch.",
    "Works from measured narrow-screen evidence without changing product intent.",
  ],
  "payments-with-dodo": [
    "Add payments with Dodo Payments. Use when setting up checkout, subscriptions, billing webhooks or fixing Dodo billing.",
    "Covers entitlements, billing UI, refunds and full-lifecycle verification.",
  ],
  "performance-diagnosis": [
    "Find why a web app is slow. Use when pages load slowly, builds drag, CPU or memory spikes, or Core Web Vitals are poor.",
    "Diagnoses build, server, browser, database and network paths, including regressions, bloat and reload loops.",
  ],
  "product-experiments": [
    "Run A/B tests and feature flag rollouts. Use when testing a product change, setting up an experiment or reading results.",
    "Covers exposure tracking, metrics, staged releases, validation, analysis and concluding the test.",
  ],
  "product-launch": [
    "Plan a product launch. Use when preparing a launch, launch post, waitlist or announcement, or reviewing how one went.",
    "Covers positioning, assets, distribution, conversion, measurement and follow-up.",
  ],
  "product-spec": [
    "Write a product spec or PRD. Use when planning a feature or product before building it, or reviewing an existing spec.",
    "Covers scope, user flows, data, permissions, rollout and acceptance criteria.",
  ],
  "product-teardown": [
    "Tear down a product or competitor. Use when studying how another product handles positioning, onboarding, pricing or UX.",
    "Produces evidence-backed findings on copy, trust, design and retention loops, plus principles you can reuse.",
  ],
  "rate-limit": [
    "Add rate limiting to Next.js API routes with Upstash Redis. Use when protecting an API from abuse, bots or runaway cost.",
    "Uses trusted user, tenant, API-key or IP identifiers, 429 headers and defined outage behavior.",
  ],
  readme: [
    "Write or fix a README. Use when a repo has no README, the docs are out of date, or the setup steps don't work.",
    "Covers adoption, operation, contribution and internal orientation, checked against the repo.",
  ],
  "remove-ai-slop": [
    "Remove generic AI-looking design and copy from a site. Use when a UI looks AI-generated, templated or full of defaults.",
    "Audits the rendered interface with evidence and confidence scores before fixing.",
  ],
  "search-ready": [
    "Audit and fix SEO for a live site. Use when pages aren't indexed, rankings drop, or the site should appear in AI search.",
    "Covers technical SEO, indexation, content, schema, social previews and AI discovery.",
  ],
  "skill-creator": [
    "Write or improve an agent skill. Use when creating a SKILL.md, turning a workflow into a skill, or fixing a weak skill.",
    "Covers merging, validating and behavioral evals for portable Agent Skill packages.",
  ],
  "social-sharing": [
    "Fix how links look when shared. Use when Open Graph tags, Twitter cards or link previews are missing, wrong or generic.",
    "Covers canonical URLs, social metadata, preview images and share links, including private routes.",
  ],
  "ui-copy": [
    "Write interface copy. Use when fixing button labels, error messages, empty states, form text or notifications in an app.",
    "Keeps product copy consistent with system behavior and voice across actions, states and progress.",
  ],
  "user-insights": [
    "Analyze user data to guide product decisions. Use when asking about retention, churn, activation, funnels or who pays.",
    "Works across product, event, billing and qualitative data, covering segments, adoption and monetization.",
  ],
  "who-to-sell-to": [
    "Find your ideal customer profile (ICP) from won and lost deals. Use when deciding who to sell to or why deals stall.",
    "Produces a report of triggers, disqualifiers and a 90-day plan, and covers deals that don't renew.",
  ],
};

const MANIFEST = {
  name: "slashskills",
  version: "1.0.0",
  description:
    "35 agent skills for building, shipping and selling software: auth, payments, rate limits, analytics, SEO, release checks, landing pages, interface copy, outreach, customer research and fundraising.",
  author: {
    name: "Tushar Mehta",
    url: "https://github.com/tushaarmehtaa",
  },
  homepage: "https://www.slashskills.xyz",
  repository: "https://github.com/tushaarmehtaa/tushar-skills",
  license: "MIT",
  keywords: ["agent-skills", "release", "changelog", "rate-limiting", "payments", "seo", "landing-page", "icp", "fundraising"],
  skills: "./skills/",
  interface: {
    displayName: "Slashskills",
    shortDescription: "Skills to build, ship and sell",
    longDescription: [
      "35 skills for people building and selling software products. The agent loads a skill when your request matches it.",
      "Build: authentication, Supabase, Dodo Payments billing, usage credits, Upstash rate limits, Resend email, analytics, product experiments, AI features and AI cost audits.",
      "Ship: release preflight, changelogs from a git range, performance diagnosis, technical SEO, social previews, mobile layouts, READMEs, agent instruction files and new skills.",
      "Design and copy: interface design, landing pages and their copy, interface copy, AI-slop audits, prose editing, image edits and Remotion demo videos.",
      "Sell: ideal customer profiles from real won and lost deals, cold outreach, launches, product teardowns, user insights, product specs, decision docs and fundraising prep.",
      "Limits: the skills are instructions and reference notes. They include no scripts, servers or accounts. Skills that change code need a project folder the agent can read and edit, so they work best in Codex. They add no API access: payments, email, analytics and image editing use services and keys you already have. Skills that name a vendor (Supabase, Dodo Payments, Resend, Upstash, Remotion) are independent and not affiliated with that vendor.",
    ].join("\n\n"),
    developerName: "Tushar Mehta",
    category: "Developer Tools",
    capabilities: ["Interactive", "Read", "Write"],
    websiteURL: "https://www.slashskills.xyz",
    supportURL: "https://github.com/tushaarmehtaa/tushar-skills/issues",
    defaultPrompt: [
      "Audit this site for generic AI-looking design and copy, then fix it.",
      "Run a release preflight on this repo before I deploy.",
      "Help me find my ideal customer from the deals I've won and lost.",
    ],
    composerIcon: "./assets/icon.png",
    logo: "./assets/icon.png",
  },
};

// Relative paths of every regular file under dir, skipping dotfiles.
function listFiles(dir, prefix = "") {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(path.join(dir, entry.name), relative));
    else if (entry.isFile()) files.push(relative);
    else throw new Error(`${path.join(dir, entry.name)}: only regular files and folders can be copied`);
  }
  return files;
}

function rootSkills() {
  return fs
    .readdirSync(repoRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(repoRoot, entry.name, "SKILL.md")))
    .map((entry) => entry.name)
    .sort();
}

function applyEdits(relative, text) {
  for (const [from, to] of EDITS[relative] ?? []) {
    const count = text.split(from).length - 1;
    if (count !== 1) throw new Error(`${relative}: expected 1 match for ${JSON.stringify(from)}, found ${count}`);
    text = text.replace(from, () => to);
  }
  return text;
}

function build() {
  fs.rmSync(path.join(distRoot, "openai"), { recursive: true, force: true });
  fs.mkdirSync(path.join(pluginRoot, ".codex-plugin"), { recursive: true });
  fs.mkdirSync(path.join(pluginRoot, "assets"), { recursive: true });

  const skills = rootSkills();
  const unusedEdits = new Set(Object.keys(EDITS));
  for (const skill of skills) {
    const target = RENAMES[skill] ?? skill;
    for (const file of listFiles(path.join(repoRoot, skill))) {
      const relative = path.join(skill, file);
      const destination = path.join(pluginRoot, "skills", target, file);
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      if (!EDITS[relative] && file !== "SKILL.md") {
        fs.copyFileSync(path.join(repoRoot, relative), destination);
        continue;
      }
      let text = applyEdits(relative, fs.readFileSync(path.join(repoRoot, relative), "utf8"));
      unusedEdits.delete(relative);
      if (file === "SKILL.md" && RENAMES[skill]) {
        const from = `\nname: ${skill}\n`;
        if (!text.includes(from)) throw new Error(`${relative}: frontmatter name is not ${skill}`);
        text = text.replace(from, `\nname: ${target}\n`);
      }
      if (file === "SKILL.md") {
        if (!DESCRIPTIONS[target]) throw new Error(`${target}: no package description`);
        const lines = text.match(/^description: .*$/gm) ?? [];
        if (lines.length !== 1) throw new Error(`${relative}: expected 1 description line, found ${lines.length}`);
        text = text.replace(lines[0], () => `description: ${DESCRIPTIONS[target].join(" ")}`);
      }
      fs.writeFileSync(destination, text);
    }
  }
  const unusedDescriptions = Object.keys(DESCRIPTIONS).filter((name) => !skills.some((skill) => (RENAMES[skill] ?? skill) === name));
  if (unusedDescriptions.length) throw new Error(`Descriptions for missing skills: ${unusedDescriptions.join(", ")}`);
  if (unusedEdits.size) throw new Error(`Edits target missing files: ${[...unusedEdits].join(", ")}`);

  fs.copyFileSync(iconSource, path.join(pluginRoot, "assets", "icon.png"));
  fs.copyFileSync(path.join(repoRoot, "LICENSE"), path.join(pluginRoot, "LICENSE"));
  fs.writeFileSync(path.join(pluginRoot, ".codex-plugin", "plugin.json"), `${JSON.stringify(MANIFEST, null, 2)}\n`);
  return skills.length;
}

// Width and height of a PNG from its IHDR chunk.
function pngSize(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.toString("ascii", 1, 4) !== "PNG") throw new Error(`${file}: not a PNG`);
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20), bytes: buffer.length };
}

function validate(expectedCount) {
  const errors = [];
  const check = (condition, message) => condition || errors.push(message);
  const manifest = JSON.parse(fs.readFileSync(path.join(pluginRoot, ".codex-plugin", "plugin.json"), "utf8"));
  const ui = manifest.interface ?? {};
  const https = (value) => typeof value === "string" && /^https:\/\/[^\s@]+$/.test(value);

  check(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(manifest.name) && manifest.name.length <= 64, "name: kebab-case, 64 max");
  check(/^\d+\.\d+\.\d+$/.test(manifest.version ?? ""), "version: semantic version required");
  check(manifest.description && manifest.description.length <= 4000, "description: required, 4000 max");
  check(manifest.author?.name && manifest.author.name.length <= 120, "author.name: required, 120 max");
  check(!manifest.author?.url || https(manifest.author.url), "author.url: HTTPS");
  check(https(manifest.homepage), "homepage: HTTPS");
  check(manifest.skills === "./skills/", "skills: ./skills/");
  for (const field of ["mcpServers", "apps", "hooks"]) check(!(field in manifest), `${field}: not allowed in a skills-only plugin`);
  for (const [field, max] of [["displayName", 30], ["shortDescription", 30], ["longDescription", 4000], ["developerName", 80]]) {
    check(typeof ui[field] === "string" && ui[field].trim() && ui[field].length <= max, `interface.${field}: required, ${max} max`);
  }
  check(!/\n/.test(ui.shortDescription), "interface.shortDescription: one line");
  check(ui.category, "interface.category: required");
  check(Array.isArray(ui.capabilities) && ui.capabilities.length <= 20 && ui.capabilities.every((c) => c.length <= 120), "interface.capabilities: 20 max, 120 chars each");
  for (const field of ["websiteURL", "supportURL"]) check(https(ui[field]) && ui[field].length <= 1024, `interface.${field}: HTTPS, 1024 max`);
  const prompts = ui.defaultPrompt ?? [];
  check(prompts.length <= 3 && new Set(prompts).size === prompts.length, "interface.defaultPrompt: 3 max, unique");
  for (const prompt of prompts) check(prompt.length <= 128 && !prompt.includes("@"), `defaultPrompt over 128 or has @mention: ${prompt}`);
  for (const field of ["logo", "composerIcon"]) {
    const value = ui[field];
    if (!value?.startsWith("./")) {
      errors.push(`interface.${field}: required ./ path`);
      continue;
    }
    const file = path.join(pluginRoot, value);
    if (!fs.existsSync(file)) {
      errors.push(`interface.${field}: ${value} missing`);
      continue;
    }
    const { width, height, bytes } = pngSize(file);
    check(width === height && width >= 48 && width <= 4096 && bytes <= 5 * 1024 * 1024, `interface.${field}: square, 48-4096px, 5 MiB max`);
  }

  const skillsDir = path.join(pluginRoot, "skills");
  const names = fs.readdirSync(skillsDir);
  check(names.length === expectedCount, `skills: expected ${expectedCount}, found ${names.length}`);
  for (const name of names) {
    const file = path.join(skillsDir, name, "SKILL.md");
    if (!fs.existsSync(file)) {
      errors.push(`skills/${name}/SKILL.md missing`);
      continue;
    }
    const { data } = matter(fs.readFileSync(file, "utf8"));
    check(data.name === name, `skills/${name}: frontmatter name is ${data.name}`);
    const [lead, detail] = DESCRIPTIONS[name] ?? [];
    check(data.description === `${lead} ${detail}`, `skills/${name}: description does not match DESCRIPTIONS`);
    check(lead?.length <= 120 && /\bUse (when|before)\b/.test(lead ?? ""), `skills/${name}: lead must fit 120 chars and say when to use it`);
    check(data.description?.length <= 1024, `skills/${name}: description over 1024 chars`);
    for (const relative of listFiles(path.join(skillsDir, name)).filter((f) => f.endsWith(".md"))) {
      const source = fs.readFileSync(path.join(skillsDir, name, relative), "utf8");
      for (const { target } of extractMarkdownLinks(source)) {
        if (/^[a-z][a-z0-9+.-]*:|^#/i.test(target)) continue;
        const resolved = path.resolve(path.dirname(path.join(skillsDir, name, relative)), decodeURI(target.split("#")[0]));
        check(resolved.startsWith(path.join(skillsDir, name) + path.sep), `skills/${name}/${relative}: link leaves the skill: ${target}`);
        check(fs.existsSync(resolved), `skills/${name}/${relative}: missing link target ${target}`);
      }
    }
  }

  // agent-instructions writes CLAUDE.md files, so its references stay.
  for (const relative of listFiles(skillsDir)) {
    if (relative.startsWith(`agent-instructions${path.sep}`)) continue;
    check(!/claude|anthropic/i.test(fs.readFileSync(path.join(skillsDir, relative), "utf8")), `skills/${relative}: Claude reference left`);
  }
  return errors;
}

function zip() {
  fs.rmSync(zipPath, { force: true });
  execFileSync("zip", ["-r", "-X", "-q", zipPath, "slashskills", "-x", "*.DS_Store"], { cwd: path.dirname(pluginRoot) });
}

try {
  const count = build();
  const errors = validate(count);
  if (errors.length) {
    for (const error of errors) console.error(`  ${error}`);
    throw new Error(`${errors.length} validation error(s)`);
  }
  zip();
  const kib = (fs.statSync(zipPath).size / 1024).toFixed(1);
  console.log(`Built ${count} skills into ${path.relative(repoRoot, pluginRoot)} and ${path.relative(repoRoot, zipPath)} (${kib} KiB). Validation passed.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
