#pragma once

#include<string>

#include "GlobalExceptions/ValidationFailedException.h"
#include "GlobalModals/Enumumarators/GlobalValidationStateEnum.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPVALIDATOR_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPVALIDATOR_H


class ApplicationHostnameAndPortValidator {
public:
    static bool Validate(const std::string& hostname, const int port) {
        const auto stringed_port_length= std::to_string(port).length();
        if (hostname.empty()) throw ValidationFailedException("Application hostname cannot be empty!");
        if (stringed_port_length < 4 || stringed_port_length > 4) throw ValidationFailedException("Application port must be exactly 4 digits.");
        return true;
    }
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPVALIDATOR_H
