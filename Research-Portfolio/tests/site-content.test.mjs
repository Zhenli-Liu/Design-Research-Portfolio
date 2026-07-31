import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const sharedPasswordPattern = new RegExp(["research", "20", "26"].join(""), "i");

async function source(path) {
  return readFile(new URL(path, root), "utf8");
}

test("首页包含指定品牌、导航、团队文案、成员顺序与页脚", async () => {
  const home = await source("app/page.tsx");
  const header = await source("app/components/SiteHeader.tsx");
  assert.match(header, /前瞻 Design Research/);
  assert.ok(
    header.indexOf("About us") <
      header.indexOf("成果展示") &&
      header.indexOf("成果展示") < header.indexOf("共享技能"),
  );
  assert.match(home, /八爪鱼-🐙/);
  assert.ok(home.indexOf("刘臻莉") < home.indexOf("卢俊彦"));
  assert.doesNotMatch(home, /高级用户研究（UX）专员|用户研究（UX）专员/);
  assert.match(home, /成果节选 \/ Outcomes/);
  assert.match(home, /前瞻设计部·研究/);
});

test("四个案例由共享种子记录驱动", async () => {
  const seed = await source("lib/seed.ts");
  const slugs = [
    "aesthetic-audience",
    "mix-concept-validation",
    "ai-platform-research",
    "segway-ninebot-user-matrix",
  ];
  for (const slug of slugs) assert.match(seed, new RegExp(`slug: "${slug}"`));
  assert.match(seed, /设计中心超级型谱－网页化架构搭建/);
});

test("写接口验证成员会话与细分权限，技能 ZIP 验证 SKILL.md", async () => {
  const caseRoute = await source("app/api/cases/[slug]/route.ts");
  const imageRoute = await source("app/api/cases/[slug]/image/route.ts");
  const skillRoute = await source("app/api/skills/route.ts");
  assert.match(caseRoute, /requireEditor\(request, "caseEdit"\)/);
  assert.match(imageRoute, /requireEditor\(request, "imageReplace"\)/);
  assert.match(skillRoute, /requireEditor\(request, "skillUpload"\)/);
  assert.match(skillRoute, /skill\.md/);
  assert.match(skillRoute, /unzipSync/);
});

test("自有登录不依赖 ChatGPT，使用哈希、限流和安全 Cookie", async () => {
  const auth = await source("lib/auth.ts");
  const header = await source("app/components/SiteHeader.tsx");
  const login = await source("app/api/auth/login/route.ts");
  assert.doesNotMatch(auth, /getChatGPTUser|oai-authenticated-user/);
  assert.doesNotMatch(header, /signin-with-chatgpt|signout-with-chatgpt/);
  assert.match(auth, /PBKDF2/);
  assert.match(auth, /APP_PASSWORD_HASH/);
  assert.match(auth, /HttpOnly/);
  assert.match(auth, /SameSite=Lax/);
  assert.match(auth, /MAX_LOGIN_ATTEMPTS = 5/);
  assert.match(login, /sessionCookie/);
  assert.doesNotMatch(`${auth}\n${header}\n${login}`, sharedPasswordPattern);
});

test("成员角色与权限符合确认名单", async () => {
  const whitelist = await source("config/member-whitelist.ts");
  assert.match(whitelist, /zhenli\.liu@ninebot\.com/);
  assert.match(whitelist, /junyan\.lu@ninebot\.com/);
  assert.match(whitelist, /liuzl0921@gmail\.com/);
  assert.match(whitelist, /role: "owner"/);
  assert.match(whitelist, /role: "editor"/);
  assert.match(whitelist, /role: "viewer"/);
});

test("源码包使用 Vercel 可部署的 Postgres 与 Blob", async () => {
  const pkg = JSON.parse(await source("package.json"));
  const data = await source("lib/data.ts");
  const database = await source("lib/db.ts");
  const imageRoute = await source("app/api/cases/[slug]/image/route.ts");
  const skillRoute = await source("app/api/skills/route.ts");
  const visual = await source("app/components/CaseVisual.tsx");
  assert.equal(pkg.scripts.build, "next build");
  assert.ok(pkg.dependencies.postgres);
  assert.ok(pkg.dependencies["@vercel/blob"]);
  assert.match(database, /DATABASE_URL/);
  assert.match(data, /CREATE TABLE IF NOT EXISTS cases/);
  assert.match(imageRoute, /put\(pathname, image/);
  assert.match(skillRoute, /put\(pathname, file/);
  assert.match(visual, /src=\{researchCase\.coverKey\}/);
  assert.doesNotMatch(
    `${JSON.stringify(pkg)}\n${data}\n${database}`,
    /cloudflare:workers|vinext|wrangler|D1Database|R2Bucket/,
  );
});

test("仓库不包含统一密码明文，只提供哈希生成入口", async () => {
  const auth = await source("lib/auth.ts");
  const script = await source("scripts/hash-password.mjs");
  const env = await source(".env.example");
  const readme = await source("README.md");
  assert.match(auth, /APP_PASSWORD_HASH/);
  assert.match(script, /pbkdf2Sync/);
  assert.match(env, /APP_PASSWORD_HASH=/);
  assert.doesNotMatch(
    `${auth}\n${script}\n${env}\n${readme}`,
    sharedPasswordPattern,
  );
});
