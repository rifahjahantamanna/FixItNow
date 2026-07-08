import SSLCommerzPayment from "sslcommerz-lts";

const store_id = process.env.SSLCZ_STORE_ID as string;
const store_passwd = process.env.SSLCZ_STORE_PASSWORD as string;
const is_live = process.env.SSLCZ_IS_LIVE === "true";

export const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);