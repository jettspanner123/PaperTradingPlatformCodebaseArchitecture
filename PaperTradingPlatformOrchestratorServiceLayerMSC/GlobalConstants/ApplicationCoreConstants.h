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

    class DatabaseConstants {
    public:
        static constexpr std::string_view DATABASE_NAME = "PaperTradingPlatformDatabase";
        static constexpr std::int16_t DATABASE_PORT = 5432;
        static constexpr std::string_view DATABASE_USER = "jettspanner123";
        static constexpr std::string_view DATABASE_PASSWORD = "LoveVanshika@08";
        static constexpr std::string_view DATABASE_HOST = "127.0.0.1";
    };
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONCORECONSTANTS_H
