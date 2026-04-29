import fs from "node:fs";
import path from "node:path";

const required = [
  "index.html",
  "solutions/index.html",
  "demo/index.html",
  "contact/index.html",
  "before-after/index.html",
  "privacy/index.html",
  "thank-you/index.html",
  "public/styles.css",
  "public/app.js"
];

for (const file of required) {
  const full = path.join(process.cwd(), file);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing required file: ${file}`);
  }
}

const home = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
if (!home.includes("AI-Groom") || !home.includes("Turn missed demand into")) {
  throw new Error("Home page content check failed.");
}

const demo = fs.readFileSync(path.join(process.cwd(), "demo/index.html"), "utf8");
if (!demo.includes("Reserve your private demo") && !demo.includes("Book Demo")) {
  throw new Error("Demo page marker missing.");
}

console.log("Static checks passed.");
