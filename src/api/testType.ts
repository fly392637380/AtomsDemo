export interface TestRespWrapper<T> {
    code: number;
    msg: string;
    data: T;
}

export interface PingResp {
    test: string;
}
