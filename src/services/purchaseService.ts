import { API_END_POINT } from './apiEndPoints';
import { api } from './api/axios';

export const posTransaction = (
    simplifiedCart: any,
    total: number,
): Promise<any> => {
    return api
        .post(`${API_END_POINT.TEST_BASE_URL}${API_END_POINT.POS_TRANSACTION}`, {
            items: simplifiedCart,
            total_amount: total,
        })
        .then(response => response.data)
        .catch(error => {
            console.error('Error fetching InvoiceFiles data:', error);
            throw error;
        });
};
