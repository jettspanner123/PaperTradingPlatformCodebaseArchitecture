import HomeScreenNavigationBarOptions
    from "../../Features/HomeScreen/Components/NavigationBarComponent/HomeScreenNavigationBarOptions";
import homeScreenNavigationBarOptions
    from "../../Features/HomeScreen/Components/NavigationBarComponent/HomeScreenNavigationBarOptions";

export default interface HomeScreenNavigationBarStateStoreInterface {
    CurrentSelectedScreen: HomeScreenNavigationBarOptions;
    SetCurrentSelectedScreen: (selectedScreen: homeScreenNavigationBarOptions) => void;
};