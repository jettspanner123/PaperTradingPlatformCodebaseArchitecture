import ApplicationRootScreenOptions from "../../GlobalConstants/ApplicationRootScreenOptions";

export default interface ApplicationRootStateStoreInterface {
  CurrentRootScreen: ApplicationRootScreenOptions;
  SetCurrentRootScreen: (screen: ApplicationRootScreenOptions) => void;
}
