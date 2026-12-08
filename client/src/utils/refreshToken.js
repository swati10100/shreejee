// ye file frontend ke refresh endpoint ko request bhejti hai.
import API_BASE_URL from "./api.js";

const refreshAccessToken = async()=>{
    try {
        const response = await fetch(`${API_BASE_URL}/auth/refresh`,{
            method:'POST',
            credentials:'include'
        });
        const data = await response.json();
        if(!response.ok){
            return null;
        }
        localStorage.setItem("token",data.token);
        return data.token;
    } catch (error) {
        console.error("Token refresh failed:",error);
        return null;
    }
};

export default refreshAccessToken;