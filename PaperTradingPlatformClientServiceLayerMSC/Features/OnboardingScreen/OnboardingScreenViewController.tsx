import React from "react";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import {View} from "react-native";
import OnboardingScreenHelper from "./OnboardingScreenHelper";


export default function OnboardingScreenViewController(): React.JSX.Element {

    const [currentScreenState, setCurrentScreenState] = React.useState<OnboardingScreenOptions>(OnboardingScreenOptions.WELCOME);
    const currentScreen = OnboardingScreenHelper.Current.GetScreenForValue(currentScreenState);

    return (
        <React.Fragment>
            <View className={"flex-1 bg-red-300"}>
                {currentScreen}
            </View>
        </React.Fragment>
    )
}