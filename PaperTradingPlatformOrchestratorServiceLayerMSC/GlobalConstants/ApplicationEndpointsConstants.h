#pragma once

#include<string>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONENDPOINTSCONSTANTS_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONENDPOINTSCONSTANTS_H


class ApplicationEndpointsConstants {
public:

    static constexpr std::string CURRENT_ACTIVE_BASE_URL = "Api/V1";

    class HealthCheckEndpoints {
    public:

        static constexpr std::string CONTROLLER_URL = "/HealthCheck";

        static constexpr std::string SIMPLE_HEALTH_CHECK_ENDPOINT = "/";
        static constexpr std::string PING_HEALTH_CHECK_ENDPOINT = "/Ping";
    };


    class AuthenticationEndpoints {
    public:
        static constexpr std::string CONTROLLER_URL = "/Authentication";

        static constexpr std::string LOGIN_ENDPOINT = "/Login";
        static constexpr std::string SIGNUP_ENDPOINT = "/Signup";
    };
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONENDPOINTSCONSTANTS_H
