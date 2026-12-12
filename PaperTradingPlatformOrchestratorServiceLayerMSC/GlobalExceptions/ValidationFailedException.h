#pragma once

#include<exception>
#include <stdexcept>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_VALIDATIONFAILEDEXCEPTION_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_VALIDATIONFAILEDEXCEPTION_H


class ValidationFailedException : public std::runtime_error {
public:
    explicit ValidationFailedException(const std::string& message) : runtime_error(message) {}
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_VALIDATIONFAILEDEXCEPTION_H
