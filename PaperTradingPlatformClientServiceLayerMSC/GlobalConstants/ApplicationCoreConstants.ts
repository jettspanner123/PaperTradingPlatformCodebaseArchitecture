


import { DarkTheme, Theme } from "@react-navigation/native";

export default class ApplicationCoreConstants {

    public static APP_NAME: string = "PaperTradingPlatformClientServiceLayerMSC";

    public static readonly APP_NAVIGATION_THEME: Theme = {
        ...DarkTheme,
        colors: {
            ...DarkTheme.colors,
            background: "#000000",
            card: "#000000",
        },
    };

}