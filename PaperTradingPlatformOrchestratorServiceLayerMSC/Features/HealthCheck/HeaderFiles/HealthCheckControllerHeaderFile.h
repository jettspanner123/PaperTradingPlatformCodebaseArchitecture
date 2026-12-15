#pragma once

#include<drogon/HttpController.h>

#include "GlobalConstants/ApplicationEndpointsConstants.h"
#include "GlobalHelpers/ApplicationEndpointsHelper.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_HEALTHCHECKCONTROLLERHEADERFILE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_HEALTHCHECKCONTROLLERHEADERFILE_H

namespace Api::V1::Controllers {
    class HealthCheckController : public drogon::HttpController<HealthCheckController> {
    public:
        METHOD_LIST_BEGIN
            ADD_METHOD_TO(
                HealthCheckController::GetHealthCheckEndpoint,
                ApplicationEndpointsHelper::ClassInstance::GetEndpoint(
                    ApplicationEndpointsConstants::HealthCheckEndpoints::CONTROLLER_URL,
                    ApplicationEndpointsConstants::HealthCheckEndpoints::SIMPLE_HEALTH_CHECK_ENDPOINT
                ),
                drogon::Get
            );
        METHOD_LIST_END

        static void GetHealthCheckEndpoint(
            const drogon::HttpRequestPtr& request_pointer,
            std::function<void(const drogon::HttpResponsePtr&)>&& Callback
        );
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_HEALTHCHECKCONTROLLERHEADERFILE_H
