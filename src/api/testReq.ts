import { getEnvConfig } from "@/utils/config";
import { AxiosRequestConfig } from "axios";
import { requestFn } from "./requestIns";
import { PingResp, TestRespWrapper } from "./testType";

const setupReqParams = (path: string, params: any, method = "POST"): AxiosRequestConfig<any> => {
    return {
        url: `${getEnvConfig().mainUrl}/${path}`,
        method: method,
        data: params,
        headers: {
            "Content-Type": "application/json",
        },
    };
};

// Ping test
export const pingTest = () => {
    const reqParams = setupReqParams("/ping", {}, "GET");
    return requestFn<TestRespWrapper<PingResp>>(reqParams);
};
