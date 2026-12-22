import {create} from "zustand";
import HomeScreenNavigationBarStateStoreInterface from "./GSSInterfaces/HomeScreenNavigationBarStateStoreInterface";
import HomeScreenNavigationBarOptions
    from "../Features/HomeScreen/Components/NavigationBarComponent/HomeScreenNavigationBarOptions";

const HomeScreenNavigationBarStateStore = create<HomeScreenNavigationBarStateStoreInterface>((set) => ({
    CurrentSelectedScreen: HomeScreenNavigationBarOptions.STOCKS,
    SetCurrentSelectedScreen: selectedScreen => set({ CurrentSelectedScreen: selectedScreen })
}));

export default HomeScreenNavigationBarStateStore;