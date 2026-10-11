import axiosInstance from "axios";

const axios = axiosInstance.create({
    // Use the same-origin /api path; Next.js rewrites it to LARAVEL_API_URL.
    baseURL: "",
});

export default axios;
