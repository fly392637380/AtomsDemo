import { Suspense, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryParamProvider } from "use-query-params";
import { ReactRouter6Adapter } from "use-query-params/adapters/react-router-6";
import { MyRoute } from "@/router";
import { useLocation } from "react-router-dom";
import router from "@/router";
import TopBar from "./components/TopBar";

const App = () => {
    // 在这里处理全局路由变化逻辑
    const [curPathName, setCurPathName] = useState<string>("");

    const RouteChangeListener: React.FC = () => {
        const location = useLocation();

        useEffect(() => {
            locationChange(location.pathname);
        }, [location]);

        const locationChange = (pathname: string) => {
            if (pathname == curPathName) {
                return;
            }
            console.log("路由发生了变化", pathname);
            setCurPathName(pathname);
        };

        return null;
    };

    // 渲染路由
    const renderRouteItem = (item: MyRoute) => {
        if (!item.element) {
            return null;
        }
        return (
            <Suspense fallback={<div className="p-20 text-[11px] text-muted">Loading...</div>}>
                <item.element />
            </Suspense>
        );
    };

    // 总体布局
    return (
        <div className="w-full h-full">
            <BrowserRouter>
                <RouteChangeListener></RouteChangeListener>
                <QueryParamProvider adapter={ReactRouter6Adapter}>
                    <div className="h-full flex flex-col justify-between">
                        <TopBar />
                        <Routes>
                            {router().routes.map((item) => (
                                <Route key={item.path} path={item.path} element={renderRouteItem(item)}></Route>
                            ))}
                        </Routes>
                    </div>
                </QueryParamProvider>
            </BrowserRouter>
        </div>
    );
};

export default App;
