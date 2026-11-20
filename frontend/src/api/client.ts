export const apiRequest = async (
    path: string,
    options: RequestInit = {}
) => {
    const response = await fetch(`/api${path}`, {
        ...options,
        headers: { 
            "Content-Type": "application/json",
            ...options.headers,
        },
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