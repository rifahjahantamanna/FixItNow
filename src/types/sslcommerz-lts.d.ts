declare module "sslcommerz-lts" {
  export default class SSLCommerzPayment {
    constructor(store_id: string, store_passwd: string, is_live: boolean);
    init(data: Record<string, any>): Promise<any>;
    validate(data: Record<string, any>): Promise<any>;
  }
}