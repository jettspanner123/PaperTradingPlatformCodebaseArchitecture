import React from "react";
import OnboardingScreenOptions from "./OnboardingScreenOptions";
import OnboardingWelcomeScreenView from "./ScreenComponents/OnboardingWelcomeScreenView";
import { View, Text } from "react-native";

export default class OnboardingScreenHelper {

    public static Current = new OnboardingScreenHelper();

    private constructor() {
    }

    public GetScreenForValue(state: OnboardingScreenOptions): React.JSX.Element {
        switch (state) {
            case OnboardingScreenOptions.WELCOME:
                return <OnboardingWelcomeScreenView />
            default:
                return (
                    <React.Fragment>
                        <View>
                            <Text>
                                How the fuck did you even get here?
                            </Text>
                        </View>
                    </React.Fragment>
                )
        }
    }

}