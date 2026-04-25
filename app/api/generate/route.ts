import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface GenerateRequestBody {
  repo_url: string;
  github_token: string;
  date?: string;
}

interface GithubCommit {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      email: string;
      date: string;
    };
  };
  author: { login: string } | null;
}

interface GithubUser {
  login: string;
}

function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "github.com") return null;
    const parts = parsed.pathname.replace(/^\//, "").replace(/\/$/, "").split("/");
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1] };
  } catch {
    return null;
  }
}

function getDateRange(targetDate: string): { since: string; until: string } {
  const date = new Date(targetDate + "T00:00:00Z");
  const nextDay = new Date(date);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  return {
    since: date.toISOString(),
    until: nextDay.toISOString(),
  };
}

function getYesterday(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export async function POST(req: NextRequest) {
  let body: GenerateRequestBody;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { repo_url, github_token, date } = body;

  if (!repo_url || !github_token) {
    return NextResponse.json(
      { error: "repo_url and github_token are required." },
      { status: 400 }
    );
  }

  const parsed = parseRepoUrl(repo_url);
  if (!parsed) {
    return NextResponse.json(
      { error: "Invalid GitHub repo URL. Expected https://github.com/owner/repo" },
      { status: 400 }
    );
  }

  const { owner, repo } = parsed;
  const targetDate = date ?? getYesterday();
  const { since, until } = getDateRange(targetDate);

  const githubHeaders = {
    Authorization: `token ${github_token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  // Fetch authenticated user login
  let userLogin: string;
  try {
    const userRes = await fetch("https://api.github.com/user", {
      headers: githubHeaders,
    });
    if (userRes.status === 401) {
      return NextResponse.json(
        { error: "Invalid GitHub token. Please check your Personal Access Token." },
        { status: 401 }
      );
    }
    if (!userRes.ok) {
      return NextResponse.json(
        { error: "Failed to authenticate with GitHub." },
        { status: 502 }
      );
    }
    const userData: GithubUser = await userRes.json();
    userLogin = userData.login;
  } catch {
    return NextResponse.json(
      { error: "Could not reach GitHub API." },
      { status: 502 }
    );
  }

  // Fetch commits
  let commits: GithubCommit[];
  try {
    const commitsUrl = new URL(
      `https://api.github.com/repos/${owner}/${repo}/commits`
    );
    commitsUrl.searchParams.set("since", since);
    commitsUrl.searchParams.set("until", until);
    commitsUrl.searchParams.set("per_page", "50");
    commitsUrl.searchParams.set("author", userLogin);

    const commitsRes = await fetch(commitsUrl.toString(), {
      headers: githubHeaders,
    });

    if (commitsRes.status === 401) {
      return NextResponse.json(
        { error: "Invalid GitHub token." },
        { status: 401 }
      );
    }
    if (commitsRes.status === 404) {
      return NextResponse.json(
        { error: `Repository ${owner}/${repo} not found or not accessible.` },
        { status: 404 }
      );
    }
    if (!commitsRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch commits from GitHub." },
        { status: 502 }
      );
    }

    commits = await commitsRes.json();
  } catch {
    return NextResponse.json(
      { error: "Could not reach GitHub API." },
      { status: 502 }
    );
  }

  if (!Array.isArray(commits) || commits.length === 0) {
    return NextResponse.json({
      standup: `📊 Daily Standup — ${targetDate}\n\n✅ Yesterday: No commits found in ${owner}/${repo} for this date.\n\n🔨 Today: —\n\n🚧 Blockers: None`,
      commit_count: 0,
      repo: `${owner}/${repo}`,
      date: targetDate,
    });
  }

  // Deduplicate and clean commit messages
  const seen = new Set<string>();
  const messages: string[] = [];
  for (const c of commits) {
    const firstLine = c.commit.message.split("\n")[0].trim();
    if (firstLine && !seen.has(firstLine)) {
      seen.add(firstLine);
      messages.push(firstLine);
    }
  }

  // Call Claude
  let standup: string;
  try {
    const response = await anthropic.messages.create({
      model: "claude-3-5-haiku-20241022",
      max_tokens: 512,
      system:
        "You are a professional standup assistant. Generate a concise daily standup from the list of git commits. Format:\n📊 Daily Standup — {date}\n\n✅ Yesterday:\n• bullet points of work done (based on commits)\n\n🔨 Today:\n• infer logical next steps from the work\n\n🚧 Blockers: None (unless commit messages mention being stuck)\n\nKeep it brief and professional.",
      messages: [
        {
          role: "user",
          content: `Date: ${targetDate}\nCommits:\n${messages.map((m, i) => `${i + 1}. ${m}`).join("\n")}`,
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }
    standup = content.text;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to generate standup with AI: ${message}` },
      { status: 500 }
    );
  }

  return NextResponse.json({
    standup,
    commit_count: commits.length,
    repo: `${owner}/${repo}`,
    date: targetDate,
  });
}
