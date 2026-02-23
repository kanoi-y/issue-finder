export type IssueStatus = "open" | "closed";

export type Issue = {
  id: number;
  title: string;
  status: IssueStatus;
  updatedAt: string; // ISO
  description: string;
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const DB: Issue[] = [
  {
    id: 123,
    title: "Fix login redirect",
    status: "open",
    updatedAt: "2026-02-20T10:30:00Z",
    description:
      "Users are redirected to / after login even when coming from a deep link.",
  },
  {
    id: 88,
    title: "Add caching headers",
    status: "closed",
    updatedAt: "2026-02-18T09:12:00Z",
    description: "Set Cache-Control properly for static assets and HTML.",
  },
  {
    id: 201,
    title: "Improve a11y for dialog",
    status: "open",
    updatedAt: "2026-02-21T02:00:00Z",
    description: "Focus trap and aria attributes need improvement.",
  },
  {
    id: 77,
    title: "Refactor API client",
    status: "closed",
    updatedAt: "2026-02-10T12:00:00Z",
    description: "Introduce typed fetch wrapper and consistent error handling.",
  },
  // 必要なら自分で追加してOK（10〜20件くらいあると実装しやすい）
];

export async function fetchIssues(): Promise<Issue[]> {
  await sleep(400);
  // 10%で失敗
  if (Math.random() < 0.1) throw new Error("Network error");
  // 返すときはコピー
  return DB.map((x) => ({ ...x }));
}

export async function updateIssueStatus(
  id: number,
  status: IssueStatus,
): Promise<Issue> {
  await sleep(350);
  // 20%で失敗
  if (Math.random() < 0.2) throw new Error("Update failed");
  const idx = DB.findIndex((x) => x.id === id);
  if (idx === -1) throw new Error("Not found");
  DB[idx] = { ...DB[idx], status, updatedAt: new Date().toISOString() };
  return { ...DB[idx] };
}
