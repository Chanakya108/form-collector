// Small fetch helpers. All API calls go to the same site under /api.

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function call<T>(method: string, url: string, body?: FormData | object): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      credentials: "same-origin",
      headers: body && !(body instanceof FormData) ? { "content-type": "application/json" } : undefined,
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("No internet connection. Please try again.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // Logged out (or session expired) while on an admin page → back to the login screen.
    if (res.status === 401 && location.pathname.startsWith("/admin") && location.pathname !== "/admin/login") {
      location.assign("/admin/login");
    }
    throw new ApiError((data as { error?: string }).error || "Something went wrong. Please try again.", res.status);
  }
  return data as T;
}

export const api = {
  get: <T,>(url: string) => call<T>("GET", url),
  post: <T,>(url: string, body?: FormData | object) => call<T>("POST", url, body),
  put: <T,>(url: string, body: FormData | object) => call<T>("PUT", url, body),
  del: <T,>(url: string) => call<T>("DELETE", url),
};
