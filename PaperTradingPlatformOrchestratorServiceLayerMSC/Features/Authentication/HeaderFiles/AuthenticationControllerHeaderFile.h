#pragma once

#include <drogon/HttpController.h>

#include "GlobalConstants/ApplicationEndpointsConstants.h"
#include "GlobalHelpers/ApplicationEndpointsHelper.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONCONTROLLER_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONCONTROLLER_H


namespace Api::V1::Controllers {

    class AuthenticationController : public drogon::HttpController<AuthenticationController> {
    public:
        METHOD_LIST_BEGIN
            ADD_METHOD_TO(
                AuthenticationController::LoginEndpoint,
                ApplicationEndpointsHelper::ClassInstance::GetEndpoint(
                    ApplicationEndpointsConstants::AuthenticationEndpoints::CONTROLLER_URL,
                    ApplicationEndpointsConstants::AuthenticationEndpoints::LOGIN_ENDPOINT
                ),
                drogon::Post
            );

            ADD_METHOD_TO(
                AuthenticationController::SignUpEndpoint,
                ApplicationEndpointsHelper::ClassInstance::GetEndpoint(
                    ApplicationEndpointsConstants::AuthenticationEndpoints::CONTROLLER_URL,
                    ApplicationEndpointsConstants::AuthenticationEndpoints::SIGNUP_ENDPOINT
                ),
                drogon::Post
            );

        METHOD_LIST_END

        void SignUpEndpoint(
            const drogon::HttpRequestPtr& request_pointer,
            std::function<void(const drogon::HttpResponsePtr&)>&& Callback
        ) const;

        void LoginEndpoint(
            const drogon::HttpRequestPtr& request_pointer,
            std::function<void(const drogon::HttpResponsePtr&)>&& Callback
        ) const;
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONCONTROLLER_H
