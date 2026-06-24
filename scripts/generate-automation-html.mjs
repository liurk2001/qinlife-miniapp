import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const automationRoot =
  process.env.AUTOMATION_OUTPUT_DIR || "/Users/lengyue/Desktop/自动化";
const archiveRoot = path.join(automationRoot, "归档");
const desktopShortcutPath = path.join(path.dirname(automationRoot), "自动化项目总览.webloc");
const desktopLauncherPath = path.join(path.dirname(automationRoot), "自动化项目总览.html");

const ownerEmails = {
  netease: "liurk2001@163.com",
  qq: "liurk2001@qq.com",
};

const projects = [
  {
    slug: "email-reading-digest",
    title: "邮箱自动化阅读日报",
    archiveCategory: "邮箱自动化",
    eyebrow: "Email Automation",
    summary:
      "自动汇总 163 邮箱与 QQ 邮箱中的重要邮件，按待回复、预约咨询、订单线索、资料归档生成一份可阅读 HTML 日报。",
    owner: "大理和合琴馆",
    cadence: "每日 08:30 生成；可追加 18:30 晚间补充版",
    dataSources: [
      `网易邮箱：${ownerEmails.netease}`,
      `QQ 邮箱：${ownerEmails.qq}`,
      "后续可接入 Gmail、企业微信邮箱或后台咨询表单",
    ],
    outputs: [
      "今日需要回复的邮件清单",
      "课程、民宿、游学相关线索摘要",
      "附件与发票类邮件归档索引",
      "可直接打开阅读的 HTML 文件",
    ],
    workflow: [
      "通过 IMAP 或邮箱服务 API 拉取新邮件元数据。",
      "按发件人、主题、关键词、是否含附件进行分类。",
      "只提取必要摘要，不在报告里暴露授权码、密码或完整敏感内容。",
      "生成 HTML 阅读页，并保留原邮件跳转线索。",
    ],
    rules: [
      "邮箱密码、授权码只放在本机环境变量或系统钥匙串中。",
      "客户手机号、身份证、付款凭证默认脱敏显示。",
      "需要人工回复的内容放在最上方。",
      "营销、验证码、系统通知默认折叠到低优先级区域。",
    ],
    sampleSections: [
      {
        heading: "待回复",
        items: ["课程咨询邮件", "民宿档期确认", "游学定制需求"],
      },
      {
        heading: "需归档",
        items: ["合同附件", "支付凭证", "发票与收据"],
      },
    ],
  },
  {
    slug: "news-reading-brief",
    title: "新闻自动化阅读简报",
    archiveCategory: "新闻自动化",
    eyebrow: "News Automation",
    summary:
      "自动抓取适合日常阅读的文化、旅行、古琴、民宿与地方生活资讯，过滤不相关内容后生成简洁 HTML 简报。",
    owner: "大理和合琴馆",
    cadence: "每日 07:30 生成；重大资讯可手动刷新",
    dataSources: [
      "文化艺术资讯源",
      "大理本地生活与文旅资讯",
      "古琴、传统音乐、民宿运营相关公开信息",
      "手工维护的白名单 RSS 或网页来源",
    ],
    outputs: [
      "5-12 条适合阅读的精选新闻",
      "每条新闻的标题、摘要、来源、发布日期与原文链接",
      "按文化、旅行、经营参考分组",
      "可直接打开阅读的 HTML 文件",
    ],
    workflow: [
      "按白名单来源采集标题、摘要与链接。",
      "先做来源过滤，再做关键词过滤，最后做人工可读摘要。",
      "剔除不适合琴馆阅读场景的资讯。",
      "生成当天新闻阅读 HTML，并保留原文链接。",
    ],
    rules: [
      "新闻自动化不得收录党建、党务、党课、支部、主题教育、红色阵地等相关项目或活动。",
      "不收录明显广告软文、博彩、医疗夸大宣传和低质转载。",
      "优先选择文化、音乐、山水旅行、民宿服务和地方生活方式内容。",
      "外部文章只做导读和原文链接，不复制受版权保护的全文。",
    ],
    sampleSections: [
      {
        heading: "文化与古琴",
        items: ["古琴演出与讲座", "传统音乐研究", "非遗与生活美学"],
      },
      {
        heading: "大理与旅行",
        items: ["本地展览", "民宿体验", "山水路线参考"],
      },
    ],
  },
  {
    slug: "miniapp-ops-report",
    title: "小程序运营自动化周报",
    archiveCategory: "运营自动化",
    eyebrow: "Operations Automation",
    summary:
      "自动汇总小程序、后台和数据库中的运营数据，生成课程、民宿、游学、内容阅读与咨询订单的 HTML 周报。",
    owner: "大理和合琴馆",
    cadence: "每周一 09:00 生成；上线期可每日生成",
    dataSources: [
      "小程序后端 API",
      "管理后台资源与订单数据",
      "数据库订单、咨询、文章、课程、房间与游学路线表",
      "本地 smoke test 或部署健康检查结果",
    ],
    outputs: [
      "新增咨询、订单、支付状态与跟进状态",
      "课程、民宿、游学内容更新提醒",
      "最值得优化的页面和流程",
      "可直接打开阅读的 HTML 文件",
    ],
    workflow: [
      "从后台 API 或数据库读取本周关键数据。",
      "按业务模块聚合：课程、住宿、游学、内容、订单。",
      "给出异常提醒：未跟进咨询、未支付订单、库存或资料缺口。",
      "生成一份适合负责人快速阅读的 HTML 周报。",
    ],
    rules: [
      "报告面向经营决策，不展示不必要的用户隐私。",
      "金额、订单状态和待办事项必须比页面访问量更靠前。",
      "异常项需要给出下一步动作。",
      "保留本地 HTML 归档，方便月末复盘。",
    ],
    sampleSections: [
      {
        heading: "本周经营",
        items: ["新增咨询", "新增订单", "待确认民宿档期"],
      },
      {
        heading: "内容维护",
        items: ["待发布文章", "外部文章导读链接检查", "课程资料补齐"],
      },
    ],
  },
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeJson(value) {
  return JSON.stringify(value).replaceAll("</", "<\\/");
}

function renderList(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function getChinaDateKey(date) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${byType.year}-${byType.month}-${byType.day}`;
}

function getGeneratedAt(date) {
  return new Intl.DateTimeFormat("zh-CN", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Shanghai",
  }).format(date);
}

function projectHref(project, archiveDate, archivePrefix = "./归档") {
  if (archiveDate) return `${archivePrefix}/${archiveDate}/${project.slug}/index.html`;
  return `./${project.slug}/index.html`;
}

function renderProject(project, generatedAt, backHref) {
  const sampleSections = project.sampleSections
    .map(
      (section) => `
        <section class="note-block">
          <h3>${escapeHtml(section.heading)}</h3>
          ${renderList(section.items)}
        </section>`,
    )
    .join("");

  return renderPage({
    title: project.title,
    generatedAt,
    body: `
      <article class="hero">
        <p class="eyebrow">${escapeHtml(project.eyebrow)}</p>
        <h1>${escapeHtml(project.title)}</h1>
        <p class="lead">${escapeHtml(project.summary)}</p>
        <div class="meta-grid">
          <div><span>负责人</span><strong>${escapeHtml(project.owner)}</strong></div>
          <div><span>生成频率</span><strong>${escapeHtml(project.cadence)}</strong></div>
        </div>
      </article>

      <main class="content-grid">
        <section class="panel">
          <h2>数据来源</h2>
          ${renderList(project.dataSources)}
        </section>

        <section class="panel">
          <h2>HTML 输出内容</h2>
          ${renderList(project.outputs)}
        </section>

        <section class="panel wide">
          <h2>自动化流程</h2>
          <ol>${project.workflow.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>
        </section>

        <section class="panel wide">
          <h2>执行规则</h2>
          ${renderList(project.rules)}
        </section>

        <section class="panel wide">
          <h2>阅读页栏目示例</h2>
          <div class="note-grid">${sampleSections}</div>
        </section>
      </main>

      <nav class="footer-nav">
        <a href="${escapeHtml(backHref)}">返回自动化项目总览</a>
      </nav>
    `,
  });
}

function renderArchiveSection(entries) {
  const grouped = new Map();
  for (const entry of entries) {
    if (!grouped.has(entry.category)) grouped.set(entry.category, []);
    grouped.get(entry.category).push(entry);
  }

  const groupsHtml = Array.from(grouped.entries())
    .map(([category, groupEntries]) => {
      const links = groupEntries
        .map(
          (entry) => `
            <li data-archive-item data-search="${escapeHtml(
              `${entry.date} ${entry.title} ${entry.category}`,
            )}">
              <a href="${escapeHtml(entry.href)}">${escapeHtml(entry.title)}</a>
              <span>${escapeHtml(entry.date)}</span>
            </li>`,
        )
        .join("");

      return `
        <section class="archive-group">
          <h3>${escapeHtml(category)}</h3>
          <ul>${links}</ul>
        </section>`;
    })
    .join("");

  return `
    <section class="panel wide archive-panel">
      <h2>分类归档与查询</h2>
      <p>这里会保留每天生成的总览和项目阅读页。可以输入日期、项目名称或分类名称查询。</p>
      <label class="search-label" for="archive-search">按日期或名称查询</label>
      <input id="archive-search" class="archive-search" type="search" placeholder="例如：2026-06-17、新闻、邮箱、运营" />
      <div class="archive-grid" id="archive-list">${groupsHtml}</div>
    </section>
    <script>
      const archiveEntries = ${safeJson(entries)};
      const searchInput = document.getElementById("archive-search");
      const archiveItems = Array.from(document.querySelectorAll("[data-archive-item]"));
      searchInput?.addEventListener("input", () => {
        const keyword = searchInput.value.trim().toLowerCase();
        for (const item of archiveItems) {
          const haystack = item.dataset.search.toLowerCase();
          item.hidden = keyword.length > 0 && !haystack.includes(keyword);
        }
      });
      window.automationArchiveEntries = archiveEntries;
    </script>`;
}

function renderIndex(generatedAt, archiveEntries, archiveDate = "") {
  const cards = projects
    .map(
      (project) => `
        <a class="project-card" href="${escapeHtml(
          archiveDate ? `./${project.slug}/index.html` : projectHref(project),
        )}">
          <span>${escapeHtml(project.eyebrow)}</span>
          <h2>${escapeHtml(project.title)}</h2>
          <p>${escapeHtml(project.summary)}</p>
          <strong>打开阅读页</strong>
        </a>`,
    )
    .join("");

  const archiveTitle = archiveDate ? `${archiveDate} 自动化项目阅读总览` : "三个自动化项目阅读总览";
  const archiveLead = archiveDate
    ? "这是当天生成的自动化阅读快照，保留当日总览和三个项目阅读页，方便之后按日期复盘。"
    : "这里统一生成三份适合打开阅读的 HTML：邮箱日报、新闻简报、小程序运营周报。每次生成都会在归档中保留当天快照。";
  const currentLink = archiveDate
    ? `<nav class="footer-nav"><a href="../../index.html">返回当前总览</a></nav>`
    : "";

  return renderPage({
    title: archiveDate ? `${archiveDate} 自动化项目阅读总览` : "自动化项目阅读总览",
    generatedAt,
    body: `
      <article class="hero">
        <p class="eyebrow">Automation Reading Hub</p>
        <h1>${escapeHtml(archiveTitle)}</h1>
        <p class="lead">${escapeHtml(archiveLead)}</p>
      </article>

      <main class="project-grid">
        ${cards}
      </main>

      <section class="panel wide">
        <h2>已记录的邮箱</h2>
        <ul>
          <li>网易邮箱：${escapeHtml(ownerEmails.netease)}</li>
          <li>QQ 邮箱：${escapeHtml(ownerEmails.qq)}</li>
        </ul>
      </section>

      <section class="panel wide">
        <h2>统一生成方式</h2>
        <p>在小程序项目目录运行 <code>node scripts/generate-automation-html.mjs</code>，会重新生成当前总览、三个项目目录和当天归档。</p>
      </section>

      ${renderArchiveSection(archiveEntries)}
      ${currentLink}
    `,
  });
}

function renderPage({ title, generatedAt, body }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    :root {
      color-scheme: light;
      --ink: #221f1a;
      --muted: #6f675d;
      --line: #ded7cc;
      --paper: #fbfaf6;
      --panel: #ffffff;
      --accent: #7c4f2b;
      --accent-soft: #efe2d3;
      --green: #486a55;
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      background: var(--paper);
      color: var(--ink);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
      font-size: 17px;
      line-height: 1.75;
    }

    .page {
      width: min(1080px, calc(100% - 40px));
      margin: 0 auto;
      padding: 48px 0 56px;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      gap: 24px;
      align-items: center;
      padding-bottom: 24px;
      color: var(--muted);
      font-size: 14px;
      border-bottom: 1px solid var(--line);
    }

    .brand {
      color: var(--ink);
      font-weight: 700;
      letter-spacing: 0;
    }

    .hero {
      padding: 40px 0 28px;
      max-width: 880px;
    }

    .eyebrow {
      margin: 0 0 8px;
      color: var(--green);
      font-size: 14px;
      font-weight: 700;
      text-transform: uppercase;
    }

    h1 {
      margin: 0;
      font-size: clamp(34px, 5vw, 58px);
      line-height: 1.12;
      letter-spacing: 0;
    }

    .lead {
      margin: 18px 0 0;
      color: var(--muted);
      font-size: 20px;
      line-height: 1.7;
    }

    .meta-grid,
    .content-grid,
    .project-grid,
    .note-grid,
    .archive-grid {
      display: grid;
      gap: 16px;
    }

    .meta-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      margin-top: 28px;
    }

    .meta-grid div,
    .panel,
    .project-card,
    .note-block,
    .archive-group {
      background: var(--panel);
      border: 1px solid var(--line);
      border-radius: 8px;
      box-shadow: 0 10px 30px rgba(43, 35, 25, 0.05);
    }

    .meta-grid div {
      padding: 18px 20px;
    }

    .meta-grid span,
    .project-card span,
    .archive-group span {
      display: block;
      color: var(--muted);
      font-size: 13px;
      font-weight: 700;
    }

    .meta-grid strong {
      display: block;
      margin-top: 4px;
      font-size: 17px;
    }

    .content-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }

    .project-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      margin-bottom: 18px;
    }

    .panel,
    .project-card {
      padding: 24px;
    }

    .wide {
      grid-column: 1 / -1;
    }

    h2 {
      margin: 0 0 14px;
      font-size: 22px;
      line-height: 1.3;
    }

    h3 {
      margin: 0 0 8px;
      font-size: 18px;
    }

    p {
      margin: 0 0 14px;
    }

    ul,
    ol {
      margin: 0;
      padding-left: 1.25em;
    }

    li + li {
      margin-top: 8px;
    }

    a {
      color: var(--accent);
      text-decoration-thickness: 1px;
      text-underline-offset: 4px;
    }

    .project-card {
      display: block;
      min-height: 250px;
      color: inherit;
      text-decoration: none;
      transition: transform 160ms ease, border-color 160ms ease;
    }

    .project-card:hover {
      transform: translateY(-3px);
      border-color: var(--accent);
    }

    .project-card h2 {
      margin-top: 10px;
    }

    .project-card p {
      color: var(--muted);
    }

    .project-card strong {
      color: var(--accent);
    }

    .note-grid,
    .archive-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .note-block {
      padding: 18px;
      background: linear-gradient(180deg, #ffffff 0%, var(--accent-soft) 100%);
    }

    .archive-panel {
      margin-top: 18px;
    }

    .search-label {
      display: block;
      margin: 18px 0 8px;
      color: var(--muted);
      font-size: 14px;
      font-weight: 700;
    }

    .archive-search {
      width: 100%;
      min-height: 46px;
      margin-bottom: 16px;
      padding: 10px 14px;
      border: 1px solid var(--line);
      border-radius: 8px;
      color: var(--ink);
      background: #fff;
      font: inherit;
    }

    .archive-group {
      padding: 18px;
    }

    .archive-group li[hidden] {
      display: none;
    }

    code {
      padding: 2px 6px;
      border-radius: 6px;
      background: #f1ece4;
      font-size: 0.92em;
    }

    .footer-nav {
      margin-top: 28px;
    }

    @media (max-width: 780px) {
      .page {
        width: min(100% - 28px, 1080px);
        padding-top: 28px;
      }

      .topbar,
      .meta-grid,
      .content-grid,
      .project-grid,
      .note-grid,
      .archive-grid {
        grid-template-columns: 1fr;
      }

      .topbar {
        display: grid;
        gap: 4px;
      }

      .lead {
        font-size: 18px;
      }
    }
  </style>
</head>
<body>
  <div class="page">
    <header class="topbar">
      <div class="brand">大理和合琴馆自动化</div>
      <div>生成时间：${escapeHtml(generatedAt)}</div>
    </header>
    ${body}
  </div>
</body>
</html>
`;
}

async function pathExists(filePath) {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
}

async function listArchiveDates(todayKey) {
  await mkdir(archiveRoot, { recursive: true });
  const entries = await readdir(archiveRoot, { withFileTypes: true });
  const dates = entries
    .filter((entry) => entry.isDirectory() && /^\d{4}-\d{2}-\d{2}$/.test(entry.name))
    .map((entry) => entry.name);

  if (!dates.includes(todayKey)) dates.push(todayKey);
  return dates.sort((a, b) => b.localeCompare(a));
}

function buildArchiveEntries(dates, archivePrefix = "./归档") {
  const entries = [];
  for (const date of dates) {
    entries.push({
      date,
      title: `${date} 自动化项目总览`,
      category: "项目总览",
      href: `${archivePrefix}/${date}/index.html`,
    });

    for (const project of projects) {
      entries.push({
        date,
        title: project.title,
        category: project.archiveCategory,
        href: projectHref(project, date, archivePrefix),
      });
    }
  }

  return entries;
}

function getFileUrl(filePath) {
  return `file://${filePath.split(path.sep).map(encodeURIComponent).join("/")}`;
}

function renderWebloc(title, targetPath) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>URL</key>
  <string>${escapeHtml(getFileUrl(targetPath))}</string>
  <key>name</key>
  <string>${escapeHtml(title)}</string>
</dict>
</plist>
`;
}

function renderDesktopLauncher(targetPath) {
  const targetUrl = getFileUrl(targetPath);
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="refresh" content="0; url=${escapeHtml(targetUrl)}" />
  <title>自动化项目总览</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #fbfaf6;
      color: #221f1a;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    }

    main {
      width: min(560px, calc(100% - 40px));
      padding: 32px;
      border: 1px solid #ded7cc;
      border-radius: 8px;
      background: #fff;
      line-height: 1.7;
    }

    a {
      color: #7c4f2b;
      text-underline-offset: 4px;
    }
  </style>
</head>
<body>
  <main>
    <h1>自动化项目总览</h1>
    <p>正在打开总览页。如果没有自动跳转，请点击下面的链接：</p>
    <p><a href="${escapeHtml(targetUrl)}">打开自动化项目总览</a></p>
  </main>
</body>
</html>
`;
}

async function writeProjectSet(baseDir, generatedAt, backHref) {
  for (const project of projects) {
    const projectDir = path.join(baseDir, project.slug);
    await mkdir(projectDir, { recursive: true });
    await writeFile(
      path.join(projectDir, "index.html"),
      renderProject(project, generatedAt, backHref),
      "utf8",
    );
  }
}

async function main() {
  const now = new Date();
  const generatedAt = getGeneratedAt(now);
  const todayKey = getChinaDateKey(now);
  const todayArchiveDir = path.join(archiveRoot, todayKey);

  await mkdir(automationRoot, { recursive: true });
  await mkdir(todayArchiveDir, { recursive: true });
  await writeProjectSet(automationRoot, generatedAt, "../index.html");
  await writeProjectSet(todayArchiveDir, generatedAt, "../index.html");

  const archiveDates = await listArchiveDates(todayKey);
  const archiveEntries = buildArchiveEntries(archiveDates);
  const archivedArchiveEntries = buildArchiveEntries(archiveDates, "../../归档");

  await writeFile(path.join(automationRoot, "index.html"), renderIndex(generatedAt, archiveEntries), "utf8");
  await writeFile(
    path.join(todayArchiveDir, "index.html"),
    renderIndex(generatedAt, archivedArchiveEntries, todayKey),
    "utf8",
  );
  await writeFile(
    desktopShortcutPath,
    renderWebloc("自动化项目总览", path.join(automationRoot, "index.html")),
    "utf8",
  );
  await writeFile(
    desktopLauncherPath,
    renderDesktopLauncher(path.join(automationRoot, "index.html")),
    "utf8",
  );

  const legacyOutput = path.join(rootDir, "automation-projects", "output");
  if (await pathExists(legacyOutput)) {
    await writeFile(
      path.join(legacyOutput, "README.txt"),
      `新的自动化 HTML 已迁移到：${automationRoot}\n请打开：${path.join(automationRoot, "index.html")}\n`,
      "utf8",
    );
  }

  console.log(`Generated automation HTML in ${automationRoot}`);
  console.log(`Archived today's overview in ${todayArchiveDir}`);
  console.log(`Created desktop shortcut at ${desktopShortcutPath}`);
  console.log(`Created desktop launcher at ${desktopLauncherPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
