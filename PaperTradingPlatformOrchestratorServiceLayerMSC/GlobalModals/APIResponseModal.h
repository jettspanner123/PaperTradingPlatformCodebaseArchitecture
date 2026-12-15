//
// Created by Uddeshya Singh on 15/12/26.
//

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APIRESPONSE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APIRESPONSE_H
#include <json/value.h>


namespace APIResponseModal {
    class ClassInstance {
    public:
        ClassInstance() = delete;

        static Json::Value New(const bool status, const std::string& message, const Json::Value& data = Json::Value::null) {
            Json::Value response;

            response["Status"] = status;
            response["Message"] = message;
            if (!data.isNull()) response["Data"] = data;
            return response;
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APIRESPONSE_H
