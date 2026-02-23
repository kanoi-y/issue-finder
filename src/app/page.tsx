"use client";
import { useReload } from "@/app/_contexts/ReloadContext";
import {
  fetchIssues,
  IssueStatus,
  updateIssueStatus,
  type Issue,
} from "@/server/issue";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const { reloadCounter } = useReload();
  const [issues, setIssues] = useState<Issue[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<IssueStatus | "all">("all");
  const [sort, setSort] = useState<
    "updated-desc" | "updated-asc" | "title-asc"
  >("updated-desc");

  const filteringIssues = useMemo(() => {
    return issues
      .filter(
        (issue) =>
          issue.title.toLowerCase().includes(search.toLowerCase()) &&
          (status === "all" ? true : issue.status === status),
      )
      .sort((a, b) => {
        if (sort === "updated-desc") {
          return (
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
        } else if (sort === "updated-asc") {
          return (
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
          );
        } else if (sort === "title-asc") {
          return a.title.localeCompare(b.title, undefined, {
            numeric: true,
            sensitivity: "base",
          });
        }
        return 0;
      });
  }, [issues, search, status, sort]);

  const selectedIssue = useMemo(() => {
    return selectedIssueId
      ? issues.find((issue) => issue.id === selectedIssueId)
      : null;
  }, [issues, selectedIssueId]);

  useEffect(() => {
    const fn = async () => {
      try {
        setIsLoading(true);
        const issues = await fetchIssues();
        setIssues(issues);
      } catch (error) {
        console.error("Failed to fetch issues:", error);
        setErrorMessage(
          "イシューの取得に失敗しました。時間をおいて再度お試しください。",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fn();
  }, [reloadCounter]);

  const handleUpdateIssueStatus = async (id: number, status: IssueStatus) => {
    setIssues((prev) =>
      prev.map((issue) => (issue.id === id ? { ...issue, status } : issue)),
    );
    try {
      setIsLoading(true);
      const updatedIssue = await updateIssueStatus(id, status);
      setIssues((prev) =>
        prev.map((issue) => (issue.id === id ? updatedIssue : issue)),
      );
    } catch (error) {
      console.error("Failed to update issue status:", error);
      setIssues((prev) =>
        prev.map((issue) =>
          issue.id === id
            ? { ...issue, status: status === "open" ? "closed" : "open" }
            : issue,
        ),
      );
      setErrorMessage("ステータスの更新に失敗しました。時間をおいて再度お試しください。");
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="max-w-[960px] mx-auto py-4">
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-6">
          {errorMessage}
        </div>
      )}
      {/* 検索エリア */}
      <div className="flex gap-3 mb-6">
        <div className="flex items-center gap-1">
          <label htmlFor="search">Search: </label>
          <input
            type="text"
            id="search"
            className="w-full p-2 border border-gray-200 rounded-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-1">
          <label htmlFor="status">Status: </label>
          <select
            id="status"
            className="w-full p-2 border border-gray-200 rounded-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value as IssueStatus | "all")}
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div className="flex items-center gap-1">
          <label htmlFor="sort">Sort: </label>
          <select
            id="sort"
            className="w-full p-2 border border-gray-200 rounded-sm"
            value={sort}
            onChange={(e) =>
              setSort(
                e.target.value as "updated-desc" | "updated-asc" | "title-asc",
              )
            }
          >
            <option value="updated-desc">Updated desc</option>
            <option value="updated-asc">Updated asc</option>
            <option value="title-asc">Title asc</option>
          </select>
        </div>
      </div>
      {/* イシュー一覧 */}
      <div className="border border-gray-200 flex">
        <div className="border-r border-gray-200 flex-1">
          <div className="bg-gray-100 p-2 border-b border-gray-200">
            <p>Showing: {filteringIssues.length} items</p>
          </div>
          <ul className="min-h-[400px]">
            {isLoading ? (
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900"></div>
              </div>
            ) : (
              filteringIssues.map((issue) => (
                <li key={issue.id}>
                  <button
                    type="button"
                    className={`cursor-pointer hover:bg-gray-100 w-full p-2 border-b border-gray-200 ${selectedIssueId === issue.id ? "bg-gray-100" : ""}`}
                    onClick={() => setSelectedIssueId(issue.id)}
                  >
                    <div className="flex items-center gap-1 mb-1">
                      <span>[#{issue.id}]</span>
                      <span>{issue.title}</span>
                      <span
                        className={`text-white text-sm px-2 rounded-sm ${issue.status === "open" ? "bg-green-600" : "bg-red-600"}`}
                      >
                        {issue.status === "open" ? "Open" : "Closed"}
                      </span>
                    </div>
                    <span className="block mr-auto text-left">
                      Updated: {format(new Date(issue.updatedAt), "yyyy-MM-dd")}
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="w-[430px]">
          <div className="bg-gray-100 h-10 box-content border-b border-gray-200 shrink-0"></div>
          {selectedIssue ? (
            <div className="py-6 px-4">
              <h2 className="text-2xl font-bold mb-4">
                {" "}
                <span className="mr-1">#{selectedIssue.id}</span>
                {selectedIssue.title}
              </h2>
              <p className="mb-3">
                Status:{" "}
                <span
                  className={`text-white text-sm px-2 rounded-sm ${selectedIssue.status === "open" ? "bg-green-600" : "bg-red-600"}`}
                >
                  {selectedIssue.status === "open" ? "Open" : "Closed"}
                </span>
              </p>
              <p className="pb-3 border-b border-gray-200 mb-3">
                Updated:{" "}
                {format(new Date(selectedIssue.updatedAt), "yyyy-MM-dd")}
              </p>
              <p className="mb-3">Description:</p>
              <p className="mb-3">{selectedIssue.description}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  className="border border-gray-200 rounded-sm flex-1 py-1 cursor-pointer hover:bg-gray-100"
                  disabled={isLoading}
                  onClick={() =>
                    handleUpdateIssueStatus(
                      selectedIssue.id,
                      selectedIssue.status === "open" ? "closed" : "open",
                    )
                  }
                >
                  Toggle Status
                </button>
                <button
                  type="button"
                  className="border border-gray-200 rounded-sm flex-1 py-1 cursor-pointer hover:bg-gray-100"
                  onClick={() => setSelectedIssueId(null)}
                >
                  Close detail
                </button>
              </div>
            </div>
          ) : (
            <div className="min-h-[400px] flex items-center justify-center">
              <p className="text-center text-gray-500">
                Select an issue from the list
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
