#pragma once

#include<string>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONCORECONSTANTS_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONCORECONSTANTS_H


class ApplicationCoreConstants {
public:
    ApplicationCoreConstants() = delete;

    static constexpr std::string HOSTNAME = "0.0.0.0";
    static constexpr std::int16_t PORT = 8080;
    static constexpr std::string_view CONFIGURATION_JSON_FILE_NAME = "ApplicationConfiguration.json";
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONCORECONSTANTS_H
