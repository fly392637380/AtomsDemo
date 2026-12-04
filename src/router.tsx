// 配置路由
import React, { lazy } from "react";

export type MyRoute = {
    path: string;
    title: string;
    element?: React.LazyExoticComponent<() => JSX.Element | undefined>;
    item?: MyRoute[];
};

const router = () => {
    // 懒加载页面组件
    const Login = lazy(() => import("./pages/Login"));
    const Main = lazy(() => import("./pages/Main"));
    const NotFound = lazy(() => import("./pages/NotFound"));

    const allRoutes: MyRoute[] = [
        {
            path: "/",
            title: "主页",
            element: Main,
        },
        {
            path: "/Login",
            title: "登录",
            element: Login,
        },
        {
            path: "/Main",
            title: "主页",
            element: Main,
        },
        {
            path: "*",
            title: "404",
            element: NotFound,
        },
    ];

    return { routes: allRoutes };
};

export default router;
