//
// Created by Uddeshya Singh on 14/12/26.
//

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_GLOBALSTATESTORE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_GLOBALSTATESTORE_H
#include "GlobalModals/Enumumarators/GlobalOperationStatusEnum.h"

namespace GlobalStateStore {
    class ApplicationStartupRepository {

        inline static auto ApplicationConfigurationLoadedResult = GlobalOperationStatusENUM::NONE;
        inline static auto LoadApplicationConfigurationFile = false;
    public:
        ApplicationStartupRepository() = delete;

        static auto GetApplicationConfigurationLoadedResult() {
            return ApplicationConfigurationLoadedResult;
        }

        static void SetApplicationConfigurationLoadedResult(const GlobalOperationStatusENUM result) {
            if (ApplicationConfigurationLoadedResult == result) return;
            ApplicationConfigurationLoadedResult = result;
        }


        // Getters And Setters For Loading app config file
        static auto GetLoadApplicationConfigurationFile() {
            return LoadApplicationConfigurationFile;
        }

        static void SetLoadApplicationConfigurationFile(const bool value) {
            if (value == LoadApplicationConfigurationFile) return;
            LoadApplicationConfigurationFile = value;
        }
    };


}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_GLOBALSTATESTORE_H
