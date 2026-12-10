/**
 * Builds the 14 "Leads series" emails as ready-to-paste HTML for Brevo.
 *
 *   npm run emails
 *
 * Reads the copy from docs/email-pipeline.md (the "Leads series" section),
 * so edit the words there and re-run. Writes:
 *   docs/emails/leads-series/day-01.html … day-14.html   paste into Brevo
 *   docs/emails/leads-series/preview.html                all 14, to read
 *
 * In Brevo: open the email step in the automation → Design → "Paste your
 * code" (HTML editor), paste the file's contents, and use the Subject and
 * Preview text printed at the top of each file.
 *
 * Writing conventions the builder picks up from the doc:
 *   "Do this today: …"          green task box
 *   "Before: …" / "After: …"    side-by-side example boxes (text on the same
 *                                line, a "quoted" block, or a "- " list)
 *   "1. Title. Rest …"          numbered step with a bold title
 *   "Tomorrow: …" and the last  teaser line, set apart at the bottom
 *   "- item"                    bullet list
 *   a workwithbalzee.com/book link becomes a button
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "docs/emails/leads-series");

const SITE = "https://workwithbalzee.com";
const LOGO = `${SITE}/branding/png/balzee-logo-horizontal-compact-dark.png`;
const NAME_TAG = '{{ contact.FIRSTNAME | default : "there" }}';
const UNSUB_TAG = "{{ unsubscribe }}";

const C = {
  ink: "#0f0f0f",
  page: "#f3f3f1",
  text: "#1a1a1a",
  muted: "#5f5f5f",
  subtle: "#8a8a8a",
  line: "#e6e6e3",
  accent: "#22c55e",
  accentDeep: "#15803d",
  accentTint: "#ecfdf3",
  accentLine: "#bbf7d0",
  grey: "#f5f5f4",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Escape, then restore the name tag and turn URLs into links. */
function inline(s) {
  let out = esc(s).replace(/\{\{name\}\}/g, NAME_TAG);
  out = out.replace(/(https?:\/\/[^\s<]+)/g, `<a href="$1" style="color:${C.accentDeep};text-decoration:underline">$1</a>`);
  return out;
}

// ---------------------------------------------------------------- parsing

function parseSeries(md) {
  const part = md.split("### Leads series")[1].split("### Monthly")[0];
  const emails = [];
  let section = "";
  for (const raw of part.split(/\n(?=#### |\*\*Day )/)) {
    const block = raw.trim();
    if (block.startsWith("#### ")) {
      section = block.slice(5).split("\n")[0].replace(/\s*\(.*\)\s*$/, "").replace(/^Part (\d+): /, "Part $1 · ");
      continue;
    }
    const m = block.match(/^\*\*Day (\d+)\. Subject: (.+?)\*\*\s*\nPreview: (.+?)\n([\s\S]*)$/);
    if (!m) continue;
    const [, day, subject, preview, body] = m;
    emails.push({ day: Number(day), subject, preview, section, lines: body.split("\n").map((l) => l.trimEnd()).filter(Boolean) });
  }
  return emails;
}

/** Turns body lines into typed blocks. */
function toBlocks(lines) {
  const blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const ex = line.match(/^(Before|After):\s*(.*)$/);
    if (ex) {
      const content = [];
      if (ex[2]) content.push(ex[2]);
      else if (lines[i + 1]?.startsWith('"')) {
        while (++i < lines.length) {
          content.push(lines[i]);
          if (lines[i].endsWith('"')) break;
        }
      } else {
        while (lines[i + 1]?.startsWith("- ")) content.push(lines[++i]);
      }
      blocks.push({ type: ex[1].toLowerCase(), content });
      continue;
    }
    if (line.startsWith("- ")) {
      const items = [line.slice(2)];
      while (lines[i + 1]?.startsWith("- ")) items.push(lines[++i].slice(2));
      blocks.push({ type: "list", items });
      continue;
    }
    if (/^Do this today:/.test(line)) {
      const task = line.replace(/^Do this today:\s*/, "");
      blocks.push({ type: "task", text: task.charAt(0).toUpperCase() + task.slice(1) });
      continue;
    }
    const step = line.match(/^(\d+)\. ([^.]+\.)\s*(.*)$/);
    if (step) {
      blocks.push({ type: "step", n: step[1], title: step[2], text: step[3] });
      continue;
    }
    if (/^https?:\/\/\S+$/.test(line) || /workwithbalzee\.com\/book\s*$/.test(line)) {
      const url = line.match(/(https?:\/\/\S+)/)[1];
      const lead = line.replace(url, "").trim();
      if (lead) blocks.push({ type: "p", text: lead });
      blocks.push({ type: "button", url, label: "Book a free discovery call" });
      continue;
    }
    blocks.push({ type: "p", text: line });
  }
  // The last paragraph that looks ahead ("Tomorrow…", "From here…", "That's…
  // Tomorrow…") becomes the teaser.
  for (let i = blocks.length - 1; i >= 0; i--) {
    const b = blocks[i];
    if (b.type === "p" && /(^Tomorrow|Tomorrow[: ]|^From here)/.test(b.text)) {
      const text = b.text.replace(/^Tomorrow:\s*/, "");
      blocks[i] = { type: "teaser", text: text.charAt(0).toUpperCase() + text.slice(1) };
      break;
    }
  }
  return blocks;
}

// --------------------------------------------------------------- rendering

const P = `margin:0 0 18px;font-family:${FONT};font-size:16px;line-height:1.65;color:${C.text}`;

function renderList(items, color = C.text) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 18px">${items
    .map(
      (it) =>
        `<tr><td valign="top" width="22" style="padding:0 0 8px;font-family:${FONT};font-size:16px;line-height:1.6;color:${C.accent}">&#9679;</td><td style="padding:0 0 8px;font-family:${FONT};font-size:16px;line-height:1.6;color:${color}">${inline(it)}</td></tr>`,
    )
    .join("")}</table>`;
}

function renderExample(kind, content) {
  const after = kind === "after";
  const label = after ? "After" : "Before";
  const body = content[0]?.startsWith("- ")
    ? renderList(content.map((c) => c.slice(2)))
    : content
        .map((c) => `<p style="margin:0 0 8px;font-family:${FONT};font-size:15px;line-height:1.6;color:${after ? C.text : C.muted}">${inline(c)}</p>`)
        .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 14px;border-collapse:separate"><tr><td style="background:${after ? C.accentTint : C.grey};border:1px solid ${after ? C.accentLine : C.line};border-radius:12px;padding:14px 18px 8px">
<p style="margin:0 0 8px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:${after ? C.accentDeep : C.subtle}">${after ? "&#10003; " : "&#10005; "}${label}</p>${body}</td></tr></table>`;
}

function renderBlock(b) {
  switch (b.type) {
    case "p":
      return `<p style="${P}">${inline(b.text)}</p>`;
    case "list":
      return renderList(b.items);
    case "before":
    case "after":
      return renderExample(b.type, b.content);
    case "step":
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:4px 0 14px"><tr>
<td valign="top" width="40"><div style="width:28px;height:28px;line-height:28px;border-radius:14px;background:${C.ink};color:#ffffff;text-align:center;font-family:${FONT};font-size:14px;font-weight:700">${b.n}</div></td>
<td valign="top" style="font-family:${FONT};font-size:16px;line-height:1.65;color:${C.text}"><strong>${inline(b.title)}</strong> ${inline(b.text)}</td></tr></table>`;
    case "task":
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:10px 0 22px;border-collapse:separate"><tr><td style="background:${C.ink};border-radius:14px;padding:18px 22px">
<p style="margin:0 0 6px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:${C.accent}">&#9654; Do this today</p>
<p style="margin:0;font-family:${FONT};font-size:16px;line-height:1.6;color:#ffffff">${inline(b.text)}</p></td></tr></table>`;
    case "button":
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 22px"><tr><td style="background:${C.accent};border-radius:999px"><a href="${esc(b.url)}" style="display:inline-block;padding:14px 26px;font-family:${FONT};font-size:16px;font-weight:700;color:${C.ink};text-decoration:none">${b.label} &rarr;</a></td></tr></table>`;
    case "teaser":
      return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:8px 0 4px"><tr><td style="border-top:1px solid ${C.line};padding-top:18px;font-family:${FONT};font-size:15px;line-height:1.6;color:${C.muted}"><span style="color:${C.accentDeep};font-weight:700">Up next &rarr;</span> ${inline(b.text)}</td></tr></table>`;
  }
  return "";
}

function progress(day) {
  const cells = Array.from({ length: 14 }, (_, i) =>
    `<td width="7%" style="height:4px;background:${i < day ? C.accent : "#2a2a2a"};border-radius:2px;font-size:0;line-height:0">&nbsp;</td>${i < 13 ? '<td width="0.5%" style="font-size:0">&nbsp;</td>' : ""}`,
  ).join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>${cells}</tr></table>`;
}

/** Bal's signature card, rebuilt from D:\signature.png so the links are live. */
const SIG = {
  name: "Jhen Mer Balderama",
  role: "Marketing &amp; Content Specialist",
  services: "Virtual Assistance &nbsp;&bull;&nbsp; Social Media &nbsp;&bull;&nbsp; Video Editing",
  phone: "+63 991 105 0131",
  phoneHref: "+639911050131",
  email: "jmbalderama019@gmail.com",
  photo: `${SITE}/email/bal-photo.png`,
};

function signature() {
  const row = (icon, html) =>
    `<tr><td width="24" valign="middle" style="padding:3px 0;font-family:${FONT};font-size:13px;color:${C.accent}">${icon}</td><td valign="middle" style="padding:3px 0;font-family:${FONT};font-size:14px;line-height:1.4">${html}</td></tr>`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:separate"><tr><td style="background:#0b0b0b;border-radius:14px;padding:20px 20px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td valign="middle" width="100" style="padding-right:18px;border-right:1px solid #2a2a2a"><img src="${SIG.photo}" width="92" height="92" alt="Bal" style="display:block;border:0;width:92px;height:92px;border-radius:46px"></td>
<td valign="middle" style="padding-left:18px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td style="font-family:${FONT};font-size:19px;line-height:1.2;font-weight:800;color:#ffffff">${SIG.name}</td>
<td align="right" valign="top" width="60"><div style="width:52px;height:6px;border-radius:3px;background:${C.accent};font-size:0;line-height:0">&nbsp;</div></td>
</tr></table>
<p style="margin:4px 0 8px;font-family:${FONT};font-size:14px;color:${C.accent}">${SIG.role}</p>
<p style="margin:0 0 8px;font-family:${FONT};font-size:12px;line-height:1.5;color:#a8a8a8"><span style="color:${C.accent}">&#9656;</span>&nbsp; ${SIG.services}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0">
${row("&#9742;", `<a href="tel:${SIG.phoneHref}" style="color:#ffffff;text-decoration:none">${SIG.phone}</a>`)}
${row("&#9993;", `<a href="mailto:${SIG.email}" style="color:#ffffff;text-decoration:none">${SIG.email}</a>`)}
${row("&#8599;", `<a href="${SITE}" style="color:${C.accent};text-decoration:none">workwithbalzee.com</a>`)}
</table>
</td></tr></table>
</td></tr></table>`;
}

function renderEmail(e) {
  const blocks = toBlocks(e.lines);
  const body = blocks.map(renderBlock).join("\n");
  return `<!doctype html>
<!--
  Subject: ${e.subject}
  Preview text: ${e.preview}
  Generated by scripts/build-lead-emails.mjs from docs/email-pipeline.md. Edit the doc, not this file.
-->
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${esc(e.subject)}</title></head>
<body style="margin:0;padding:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page}">${esc(e.preview)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:${C.page}"><tr><td align="center" style="padding:28px 12px 40px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px">

<tr><td style="background:${C.ink};border-radius:18px 18px 0 0;padding:24px 28px 20px">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr>
<td><a href="${SITE}" style="text-decoration:none"><img src="${LOGO}" width="118" height="34" alt="BALZEE" style="display:block;border:0;color:#ffffff;font-family:${FONT};font-size:18px;font-weight:700;letter-spacing:4px"></a></td>
<td align="right" style="font-family:${FONT};font-size:12px;font-weight:700;letter-spacing:1px;color:${C.accent}">DAY ${e.day} OF 14</td>
</tr></table>
<div style="height:18px;line-height:18px;font-size:0">&nbsp;</div>
${progress(e.day)}
<p style="margin:20px 0 6px;font-family:${FONT};font-size:11px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#a8a8a8">${esc(e.section)}</p>
<h1 style="margin:0;font-family:${FONT};font-size:26px;line-height:1.25;font-weight:800;letter-spacing:-0.4px;color:#ffffff">${esc(e.subject)}</h1>
</td></tr>

<tr><td style="background:#ffffff;padding:30px 28px 10px">
${body}
</td></tr>

<tr><td style="background:#ffffff;border-radius:0 0 18px 18px;padding:12px 20px 20px">
${signature()}
</td></tr>

<tr><td align="center" style="padding:22px 20px 0;font-family:${FONT};font-size:12px;line-height:1.6;color:${C.subtle}">
You're getting this because you signed up for the free 14-day series at workwithbalzee.com.<br>
Just hit reply to talk to me. &middot; <a href="${UNSUB_TAG}" style="color:${C.subtle};text-decoration:underline">Unsubscribe</a>
</td></tr>

</table>
</td></tr></table>
</body></html>
`;
}

// ------------------------------------------------------------------- build

const md = readFileSync(join(root, "docs/email-pipeline.md"), "utf8").replace(/\r\n/g, "\n");
const emails = parseSeries(md);
if (emails.length !== 14) throw new Error(`Expected 14 emails in the Leads series, found ${emails.length}`);

mkdirSync(outDir, { recursive: true });
const previews = [];
for (const e of emails) {
  const html = renderEmail(e);
  writeFileSync(join(outDir, `day-${String(e.day).padStart(2, "0")}.html`), html);
  // The photo only exists on the live site after deploy, so the preview
  // points at the copy in public/.
  const sample = html
    .replaceAll(NAME_TAG, "there")
    .replaceAll(UNSUB_TAG, "#")
    .replaceAll(SIG.photo, "../../../public/email/bal-photo.png");
  previews.push(
    `<section id="d${e.day}"><div class="meta"><b>Day ${e.day}</b> · ${esc(e.subject)}<br><span>Preview text: ${esc(e.preview)}</span></div><iframe loading="lazy" srcdoc="${esc(sample)}"></iframe></section>`,
  );
}

writeFileSync(
  join(outDir, "preview.html"),
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Leads series preview</title><style>
body{margin:0;background:#0f0f0f;color:#fff;font-family:${FONT}}
.wrap{max-width:760px;margin:0 auto;padding:32px 16px 60px}h1{margin:0 0 6px}p.sub{color:#a8a8a8;margin:0 0 20px}
nav{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:28px}nav a{color:#ddd;text-decoration:none;border:1px solid #2a2a2a;border-radius:999px;padding:6px 12px;font-size:13px}nav a:hover{border-color:#22c55e}
section{margin:0 0 36px}.meta{font-size:14px;margin:0 0 8px}.meta span{color:#8a8a8a;font-size:13px}
iframe{width:100%;height:1500px;border:0;border-radius:14px;background:#f3f3f1}
</style></head><body><div class="wrap"><h1>Leads series: 14 emails</h1>
<p class="sub">How each email looks in the inbox. "there" stands in for the subscriber's first name.</p>
<nav>${emails.map((e) => `<a href="#d${e.day}">Day ${e.day}</a>`).join("")}</nav>
${previews.join("\n")}
<script>document.querySelectorAll("iframe").forEach(f=>f.addEventListener("load",()=>{f.style.height=(f.contentDocument.documentElement.scrollHeight+4)+"px"}))</script>
</div></body></html>`,
);

console.log(`Wrote ${emails.length} emails and preview.html to docs/emails/leads-series/`);
