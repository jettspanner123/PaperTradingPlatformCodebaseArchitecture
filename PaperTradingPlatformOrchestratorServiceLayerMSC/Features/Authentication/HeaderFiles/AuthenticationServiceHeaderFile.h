#pragma once

#include<string>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONSERVICEHEADERFILE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONSERVICEHEADERFILE_H
#include "GlobalModals/DataTransferObjects/SafeUserDTO.h"

namespace AuthenticationService {

    class ClassInstance {
    public:
        ClassInstance() = delete;


        static std::tuple<SafeUserEntityDTO, std::string , std::string> Login(std::pair<const std::string&, const std::string&> provided_data);
    };
}
#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONSERVICEHEADERFILE_H
