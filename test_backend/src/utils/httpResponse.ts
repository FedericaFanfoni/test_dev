export interface HttpResponse<T = any> {
    status: number;
    message: string;
    data?: T;
    errors?: any;
};

export class ResponseBuilder {
    static success<T>(status: number, message: string, data?: T): HttpResponse<T> {
        return { status, message, data };
    }

    static error(status: number, message: string, errors?: any): HttpResponse {
        return { status, message, errors };
    }
};