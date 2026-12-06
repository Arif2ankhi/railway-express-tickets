declare module "sslcommerz-lts" {
  export interface SSLCommerzInitResponse {
    GatewayPageURL?: string;
    [key: string]: unknown;
  }

  export interface SSLCommerzValidateResponse {
    status?: string;
    [key: string]: unknown;
  }

  export default class SSLCommerzPayment {
    constructor(
      storeId: string | undefined,
      storePasswd: string | undefined,
      isLive: boolean,
    );
    init(data: Record<string, unknown>): Promise<SSLCommerzInitResponse>;
    validate(data: { val_id: string }): Promise<SSLCommerzValidateResponse>;
  }
}
