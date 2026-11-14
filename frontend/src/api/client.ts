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

    return await response.json();
};