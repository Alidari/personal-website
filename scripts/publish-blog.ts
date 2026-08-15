import * as fs from "fs";
import * as path from "path";

interface ParsedPost {
  title: string;
  slug: string;
  publishedAt: string;
  summary: string;
  coverImage?: string;
  tags: string[];
  status: "Draft" | "Published";
  content: string;
}

function parseMDX(filePath: string): ParsedPost {
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const frontmatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = fileContent.match(frontmatterRegex);

  const fallbackSlug = path.basename(filePath, path.extname(filePath));

  if (!match) {
    return {
      title: fallbackSlug,
      slug: fallbackSlug,
      publishedAt: new Date().toISOString().split("T")[0],
      summary: "",
      tags: ["Engineering"],
      status: "Published",
      content: fileContent.trim(),
    };
  }

  const yamlBlock = match[1];
  const content = match[2];

  const metadata: Record<string, string> = {};
  yamlBlock.split("\n").forEach((line) => {
    const colonIndex = line.indexOf(":");
    if (colonIndex > -1) {
      const key = line.substring(0, colonIndex).trim().replace(/^['"]|['"]$/g, "");
      const value = line.substring(colonIndex + 1).trim().replace(/^['"]|['"]$/g, "");
      metadata[key] = value;
    }
  });

  return {
    title: metadata.title || fallbackSlug,
    slug: metadata.slug || fallbackSlug,
    publishedAt: metadata.publishedAt || new Date().toISOString().split("T")[0],
    summary: metadata.summary || "",
    coverImage: metadata.image || metadata.coverImage || undefined,
    tags: metadata.tags
      ? metadata.tags.split(",").map((t) => t.trim())
      : ["Engineering", "Performance"],
    status: (metadata.status as any) || "Published",
    content: content.trim(),
  };
}

async function main() {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error("❌ Usage: npx tsx scripts/publish-blog.ts <file.mdx> [apiUrl] [apiKey]");
    process.exit(1);
  }

  const resolvedPath = path.resolve(process.cwd(), filePath);
  if (!fs.existsSync(resolvedPath)) {
    console.error(`❌ File not found: ${resolvedPath}`);
    process.exit(1);
  }

  const apiUrl = process.argv[3] || process.env.BLOG_API_URL || "http://localhost:3000/api/blogs";
  const apiKey = process.argv[4] || process.env.BLOG_API_SECRET || process.env.API_SECRET_KEY || "";

  console.log(`📖 Parsing: ${path.basename(resolvedPath)}`);
  const post = parseMDX(resolvedPath);

  console.log(`🚀 Publishing "${post.title}" (${post.slug}) to ${apiUrl}...`);

  try {
    const res = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify(post),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      console.error("❌ Publish failed:", data);
      process.exit(1);
    }

    console.log("✅ Success!", data);
  } catch (err: any) {
    console.error("❌ Request error:", err.message);
    process.exit(1);
  }
}

main();
