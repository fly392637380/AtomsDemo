import { useEffect } from "react";

const useLocalStorageChange = (callback: () => void) => {
    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (event.storageArea === localStorage) {
                callback();
            }
        };
        window.addEventListener("storage", handleStorageChange);
        callback(); // 初始会调用一次
        return () => {
            window.removeEventListener("storage", handleStorageChange);
        };
    }, []);
};

export default useLocalStorageChange;
