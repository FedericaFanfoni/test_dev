declare namespace Express {
  export interface Request {
    account?: {
      id: string;
      email: string;
    };
  }
}
