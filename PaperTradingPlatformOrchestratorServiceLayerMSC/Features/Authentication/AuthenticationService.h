//
// Created by Uddeshya Singh on 16/12/26.
//

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONSERVICE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONSERVICE_H
#include "GlobalConstants/JsonWebTokenConstants.h"
#include "GlobalServices/ApplicationDatabaseClientService.h"
#include "GlobalServices/JsonWebTokenService.h"
#include "HeaderFiles/AuthenticationServiceHeaderFile.h"

namespace AuthenticationService {
    inline std::tuple<SafeUserEntityDTO, std::string, std::string> ClassInstance::Login(std::pair<const std::string &, const std::string &> provided_data) {
        const auto database = ApplicationDatabaseClientService::ClassInstance::GetUserEntryRepository();
    }
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONSERVICE_H
