// 封装请求
import { message } from "antd";
import axios, { AxiosRequestConfig, AxiosResponse } from "axios";

const requestIns = axios.create({
    timeout: 5 * 60 * 1000, // 请求超时时间（毫秒）
    headers: {
        "Content-Type": "application/json",
    },
});

// 请求拦截器
requestIns.interceptors.request.use(
    (config) => {
        // 在发送请求之前做些什么，比如添加 token 等
        return config;
    },
    (error) => {
        message.error("请求错误：" + error.message);
        return error;
    },
);

// 响应拦截器
requestIns.interceptors.response.use(
    (res: AxiosResponse<any, any>) => {
        return res;
    },
    (error) => {
        message.error("响应错误：" + error.message);
        return error.response;
    },
);

export interface ReqInsRes<T> {
    data: T;
    flag: boolean;
}

// 请求业务本身只关心成功与否（flag），其他错误逻辑在这处理
export const requestFn = async <T>(config: AxiosRequestConfig): Promise<ReqInsRes<T>> => {
    const res = await requestIns(config);
    if (res.status >= 200 && res.status <= 299) {
        return {
            data: res.data,
            flag: true,
        };
    } else {
        console.log(res);
        const msg = res.data.msg || res.data.message || "";
        msg && message.error(msg);
        return {
            data: res.data,
            flag: false,
        };
    }
};
