import axios from 'axios';

const api = axios.create({});

// Add token + vendor ID interceptor with refresh logic
api.interceptors.request.use(
  async config => {
    const token =
      'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiJjb21tZXJjZS1hcGktZG9jcyIsImp0aSI6ImNhOTJhMzhiNTgxZDY2ZDZkZjU2NmM0NjA4ODhhMzE5YzJhZjExOTM4ZWQzMDBiM2IwZDlmMWYyYjgxNjkwOWM2N2M1ZjdkMThhMTU1NzdkIiwiaWF0IjoxNzU5OTIwNjgzLjIxNzY0OSwibmJmIjoxNzU5OTIwNjgzLjIxNzY1MywiZXhwIjoxNzU5OTM1MDgzLjE3OTM1OCwic3ViIjoia2FqYWx3b3JrMjNAZ21haWwuY29tIiwic2NvcGVzIjpbInJlYWQiLCJ3cml0ZSIsIm9mZmxpbmVfYWNjZXNzIl19.bJp8ccy294Et2AI0S3HLyOiH33LnUgU30j84Ma1JP5GlEXomvvbE-RHnfNljAj3xmzb56EBHPDbfmgYjXyTpQOxeOTtPkJyI-UoFqzMw7NWnNPH831oyuGdUFtqie1T0YY3pTncZZ8l546z5aPbwHU15nnxylKdj3K2eCPpnoBE1p-oCdpAelykOiknYWvjeD_LLPM17ptTgnAbyklkYij_uDpKCQAJPq5ZD0lG4IDFwmCj3yosO4_w487o2S4OltslPjovvtxau22zZ85tW3U6dzTlzlTfthwpIPeMpB5RlfO_h6yF95RK5TGMbyGvjHTv0dGNJ8AAoXNh81Qg3Kg';
    const vendorId = 'b5556d05ba13614d36b60721a14b9691';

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
