import path from "path";

export const DATA_DIR = path.join(process.cwd(), "data");

export const REVALIDATE_SECONDS = 3600;

export const GITHUB_PR_PAGE_SIZE = 25;
export const GITHUB_MAX_ATTEMPTS = 3;
export const GITHUB_RETRY_DELAY_MS = 500;
export const MIN_REPO_STARS = 25;
export const DOC_FILE_EXTENSIONS = [".md", ".mdx", ".markdown", ".txt", ".rst"];
