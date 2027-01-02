// Put this file at: netlify/functions/sales.mjs
import { randomBytes, scryptSync } from "node:crypto";

const API = "https://39d483xv.api.sanity.io/v2025-01-01/data";
const hash = (pass, salt) => scryptSync(pass, salt, 32).toString("hex");
const reply = (body, status = 200) => Response.json(body, { status });

async function sanity(path, body) {
  const res = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.SANITY_TOKEN}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Sanity ${res.status}: ${await res.text()}`);
  return res.json();
}

export default async (req) => {
  if (req.method !== "POST") return reply({ error: "Not allowed" }, 405);
  try {
    const { user, pass, pass2, setupCode, sales, requestId } = await req.json();
    const code = String(user || "").trim().toLowerCase();
    const password = String(pass || "");
    if (!/^[a-z0-9_-]{1,40}$/.test(code) || password.length < 8 || password.length > 100)
      return reply({ error: "Enter your username and a password of 8 or more characters." }, 400);

    const query = `*[_type=="distributor" && code==$code && active==true][0]{_id,
      "moves": *[_type=="movement" && distributor._ref==^._id && !(_id in path("drafts.**"))]{_id, type, qty, "item": item._ref, "name": item->name}}`;
    const { result: d } = await sanity(`/query/production?query=${encodeURIComponent(query)}&%24code=${encodeURIComponent(JSON.stringify(code))}`);
    if (!d) return reply({ error: "Wrong username or password." }, 401);

    // IDs with a dot can't be read without the token, so logins stay private
    const getLogin = async () =>
      (await sanity(`/query/production?query=${encodeURIComponent(`*[_id=="login.${code}"][0]`)}`)).result;
    let login = await getLogin();
    if (!login) { // first visit: the distributor chooses a password
      const expectedSetupCode = process.env.SETUP_CODE;
      if (typeof expectedSetupCode !== "string" || expectedSetupCode.length === 0)
        return reply({ error: "First-time setup is unavailable. Contact the site administrator.", firstTime: true }, 503);
      if (setupCode !== expectedSetupCode)
        return reply({ error: "Enter the correct setup code.", firstTime: true }, 401);
      if (pass2 !== password)
        return reply({ error: pass2 ? "The passwords don't match." : "First visit: type the password again.", firstTime: true }, 401);
      const salt = randomBytes(16).toString("hex");
      await sanity("/mutate/production", { mutations: [{ createIfNotExists:
        { _id: `login.${code}`, _type: "salesLogin", salt, hash: hash(password, salt) } }] });
      login = await getLogin();
    }
    if (hash(password, login.salt) !== login.hash) return reply({ error: "Wrong username or password." }, 401);

    const stock = {};
    for (const m of d.moves) {
      if (!m.item) continue;
      stock[m.item] ||= { item: m.item, name: m.name, left: 0 };
      const sign = m.type === "transfer" ? 1 : ["sale", "return", "loss"].includes(m.type) ? -1 : 0;
      stock[m.item].left += sign * (Number(m.qty) || 0);
    }
    const list = () => Object.values(stock).filter((s) => s.left > 0);
    if (!sales) return reply({ items: list() }); // just logging in

    if (!/^[a-z0-9-]{8,40}$/i.test(requestId) || !Array.isArray(sales) || !sales.length)
      return reply({ error: "Nothing to save." }, 400);
    if (d.moves.some((m) => m._id.startsWith(`sale-${requestId}-`))) return reply({ items: list() }); // already saved

    const mutations = [];
    const seen = new Set();
    for (const { item, qty } of sales) {
      if (seen.has(item) || !Number.isInteger(qty) || qty < 1 || !stock[item] || qty > stock[item].left)
        return reply({ error: "Stock has changed. Open the page again." }, 409);
      seen.add(item);
      stock[item].left -= qty;
      mutations.push({ createIfNotExists: {
        _id: `sale-${requestId}-${mutations.length}`, _type: "movement", type: "sale", qty,
        date: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Riyadh" }),
        item: { _type: "reference", _ref: item },
        distributor: { _type: "reference", _ref: d._id },
      } });
    }
    await sanity("/mutate/production", { mutations });
    return reply({ items: list() });
  } catch (e) {
    console.error(e);
    return reply({ error: "Could not save. Press the button again." }, 500);
  }
};

export const config = {
  path: "/api/sales",
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
