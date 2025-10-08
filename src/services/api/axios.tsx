import axios from 'axios';
import { storage } from '../../utils/MMKVStorage';

// Get token
const getToken = async (): Promise<string | null> => {
    return storage.getString('accessToken') || '';
};

// Get vendor ID
const getVendorId = async (): Promise<string | null> => {
    console.log('Id ===========================>', storage.getString('vendorId'));
    return storage.getString('vendorId') || '';
};

const api = axios.create({
    // baseURL: BASE_URL,
});

// Add token + vendor ID interceptor with refresh logic
api.interceptors.request.use(
    async config => {
        const token = "eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiJjb21tZXJjZS1hcGktZG9jcyIsImp0aSI6Ijg1YzBjOWM0NDM0ZjQ0MjQ4MzNlYTA0MzkzY2ZhMDYyYmZhYmY0OWY0ODdlNDY3NmFiMTExZTI3OGIyNjg5OWMwMzRiNWVmOWRhNzE2MTJjIiwiaWF0IjoxNzU5OTA0MzY0LjQwNjUxNSwibmJmIjoxNzU5OTA0MzY0LjQwNjUyLCJleHAiOjE3NTk5MTg3NjQuMzUzNzc0LCJzdWIiOiJrYWphbHdvcmsyM0BnbWFpbC5jb20iLCJzY29wZXMiOlsicmVhZCIsIndyaXRlIiwib2ZmbGluZV9hY2Nlc3MiXX0.KfHwUicq4-xJ-bO0FSJQRea4LirOTXRQry-hPW2PHA6RRvHlGstM9r6JBi5g7K06eKuc32CRe9fnMdDdkV0R47ZYpG1B75D7TLvZyXRMHZG94XR_7qdU4VemGbMPUBrcxnNW8CmdHqETx1b5681fyC5MRvPJIB8pjQKFdT6IQ-nbSV9k_UCZzyVXMPiIxzvJSm0Q7Eug02szHYUU_GJRvaJSum1V404WUov_QBPQLFwjUdulhPpStAG_3-vjid6mjxgcWI7Tnh06yXhwXK7bzZ-QYw08R1LypAIz-MtxCf5fiZasCJme_kHK3IGRNqUtZAYJMX9Bi2BKdqmPwMmeng";
        const vendorId = "b5556d05ba13614d36b60721a14b9691";

        console.log('vendor ID', vendorId);

        if (token) {
            config.headers.Authorization = `Bearer ${token.replaceAll('"', '')}`;
        }

        if (vendorId) {
            config.headers['X-Vendor-ID'] = vendorId;
        }

        return config;
    },
    error => Promise.reject(error),
);

export { api };