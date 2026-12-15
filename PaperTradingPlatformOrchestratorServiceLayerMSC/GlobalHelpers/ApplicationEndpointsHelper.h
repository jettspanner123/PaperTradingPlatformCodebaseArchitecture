#pragma once

#include<string>

#include "GlobalConstants/ApplicationEndpointsConstants.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONENDPOINTSHELPER_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONENDPOINTSHELPER_H


namespace ApplicationEndpointsHelper {

    class ClassInstance {
    public:

        static std::string GetEndpoint(const std::string& controller_name, const std::string& endpoint) {
            if (controller_name.empty() || endpoint.empty()) throw std::runtime_error("Controller Name or Endpoint Name cannot be empty!");
            std::string final_url = ApplicationEndpointsConstants::CURRENT_ACTIVE_BASE_URL;

            final_url += controller_name[0] == '/' ? controller_name : "/" + controller_name;
            final_url += endpoint[0] == '/' ? endpoint : "/" + endpoint;
            return final_url;
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONENDPOINTSHELPER_H
