const fetchCsrfToken = async (): Promise<string> => {
    const response = await fetch(
        `/api/csrf-token`,
        {
            method: "GET",
            credentials: "include",
            cache: "no-store",
        }
    );

    if (!response.ok) {
        throw new Error("CSRFトークンの取得に失敗しました");
    }

    const data = await response.json();

    if (
        typeof data.csrfToken !== "string" ||
        !/^[0-9a-f]{64}$/.test(data.csrfToken)
    ) {
        throw new Error("CSRFトークンの形式が不正です");
    }

    return data.csrfToken;
};

const requiresCsrfToken = (method: string): boolean => {
    const safeMethods = ["GET", "HEAD", "OPTIONS"];

    return !safeMethods.includes(method.toUpperCase());
};

export const apiRequest = async (
    path: string,
    options: RequestInit = {}
) => {
    const method = (options.method ?? "GET").toUpperCase();

    const headers = new Headers(options.headers);

    if (
        typeof options.body === "string" &&
        !headers.has("Content-Type")
    ) {
        headers.set("Content-Type", "application/json");
    }


    if (requiresCsrfToken(method)) {
        const csrfToken = await fetchCsrfToken();

        headers.set("X-CSRF-Token", csrfToken);
    }

    const response = await fetch(`/api${path}`, {
        ...options,
        headers,
        method,
        credentials: "include",
    });

    // responseが200番台以外の場合走る処理
    if(!response.ok) {
        throw new Error(`APIエラー：${response.status}`);
    }

    // logoutとかで204はHTTP通信は成功するがresponse.bodyを返さないからエラーになる。そのための処理。
    if(response.status === 204) {
        return null;
    }

    return await response.json();
};