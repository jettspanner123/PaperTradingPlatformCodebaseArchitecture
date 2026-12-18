#pragma once

#include<string>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_JSONWEBTOKENCONSTANTS_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_JSONWEBTOKENCONSTANTS_H

class JsonWebTokenConstants {
public:
    static constexpr std::string_view IssuerName = "PaperTradingPlatformCodebaseArchitecture";
    static constexpr std::string JWTSecretKey = "JWT_SECRET";
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_JSONWEBTOKENCONSTANTS_H
