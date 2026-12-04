export interface EnvConfigType {
    env: string;
    mainUrl: string;
}

export const configs: { [env: string]: EnvConfigType } = {
    test: {
        env: "test",
        mainUrl: "",
    },
    production: {
        env: "production",
        mainUrl: "",
    },
};

export const getEnvConfig = (env = "production"): EnvConfigType => {
    if (location.href.includes("localhost")) {
        return configs.test;
    }
    return configs[env];
};
