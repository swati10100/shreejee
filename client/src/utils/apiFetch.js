import refreshAccessToken from "./refreshToken.js";

const apiFetch = async (url, options = {}) => {
    const token = localStorage.getItem("token");

    const headers = {
        ...options.headers,
        ...(token && { Authorization: `Bearer ${token}` })
    };

    const response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include'
    })
    if (response.status === 401) {
        const newToken = await refreshAccessToken();

        if (!newToken) {
            return response;
        }
        return fetch(url, {
            ...options,
            headers: {
                ...options.headers,
                Authorization: `Bearer ${newToken}`
            },
            credentials: 'include'
        });
    }
    return response;
}

export default apiFetch;