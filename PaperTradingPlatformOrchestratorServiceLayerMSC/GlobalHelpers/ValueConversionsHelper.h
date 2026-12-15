#pragma once

#include<string>
#include <drogon/drogon_callbacks.h>
#include <drogon/HttpResponse.h>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_VALUECONVERSIONSHELPER_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_VALUECONVERSIONSHELPER_H

namespace ValueConversionsHelper {

    class ClassInstance {
    public:

        static std::string GetStringFromStringView(const std::string_view some_string_view) {
            return std::string(some_string_view);
        }

        static drogon::HttpResponsePtr JSONToResponsePointer(const Json::Value& json_value) {
            return drogon::HttpResponse::newHttpJsonResponse(json_value);
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_VALUECONVERSIONSHELPER_H
