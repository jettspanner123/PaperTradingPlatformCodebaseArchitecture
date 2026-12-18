#pragma once

#include<string>
#include<jwt-cpp/jwt.h>

#include "GlobalConstants/JsonWebTokenConstants.h"
#include "GlobalHelpers/ENValidatorHelper.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_JSONWEBTOKENSERVICE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_JSONWEBTOKENSERVICE_H

namespace JsonWebTokenService {

    class ClassInstance {
    public:
        ClassInstance() = delete;

        static std::string GetAccessToken(const std::string& user_id, const std::string& username) {
            return jwt::create()
                .set_issuer(std::string(JsonWebTokenConstants::IssuerName))
                .set_type("JWS")
                .set_subject(user_id)
                .set_payload_claim("Username", jwt::claim(username))
                .set_payload_claim("UserId", jwt::claim(user_id))
                .set_issued_at(std::chrono::system_clock::now())
                .set_expires_at(std::chrono::system_clock::now() + std::chrono::hours(24))
                .sign(jwt::algorithm::hs256(
                    ENValidatorHelper::ClassInstance::GetEnv(
                        JsonWebTokenConstants::JWTSecretKey
                    )
                ));
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_JSONWEBTOKENSERVICE_H
