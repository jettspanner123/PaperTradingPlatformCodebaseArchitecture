import { create } from "zustand";
import ApplicationRootStateStoreInterface from "./GSSInterfaces/ApplicationRootStateStoreInterface";
import ApplicationRootScreenOptions from "../GlobalConstants/ApplicationRootScreenOptions";

const ApplicationRootStateStore = create<ApplicationRootStateStoreInterface>(
  (set) => ({
    CurrentRootScreen: ApplicationRootScreenOptions.LANDING,
    SetCurrentRootScreen: (screen) => set({ CurrentRootScreen: screen }),
  })
);

export default ApplicationRootStateStore;
