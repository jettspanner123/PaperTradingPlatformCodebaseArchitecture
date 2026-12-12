#pragma once

#include<string>
#include<drogon/drogon.h>

#include "GlobalValidators/ApplicationHostnameAndPortValidator.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPSERVICE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPSERVICE_H


namespace ApplicationStartupService {

    class ClassInstance {
    public:
        static void Startup(const std::string& hostname, const int port) {

            // Validation
            ApplicationHostnameAndPortValidator::Validate(hostname, port);

            // Creation of server
            drogon::app().addListener(hostname, port);
            drogon::app().run();
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPSERVICE_H
