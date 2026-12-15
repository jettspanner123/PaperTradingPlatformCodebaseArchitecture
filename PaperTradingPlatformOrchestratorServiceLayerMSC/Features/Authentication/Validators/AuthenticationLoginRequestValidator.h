//
// Created by Uddeshya Singh on 15/12/26.
//

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONLOGINREQUESTVALIDATOR_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONLOGINREQUESTVALIDATOR_H
#include <memory>

namespace AuthenticationLoginRequestValidator {
    class ClassInstance {
    public:
        ClassInstance() = delete;

        static void Validate(const std::shared_ptr<Json::Value>& request_object) {
            if (request_object->isNull() || request_object->empty()) throw std::runtime_error("Request object is either empty of null!");

            if (!request_object->isMember("Username")) throw std::runtime_error("'Username' parameter now present in the request object!");
            if (!request_object->isMember("Password")) throw std::runtime_error("'Password' parameter now present in the request object!");

            const auto password = (*request_object)["Password"].asString();
            ValidatePassword(password);
        }

        static void ValidatePassword(const std::string& password) {
            if (password.length() < 8) throw std::runtime_error("Password cannot be less than 8 characters");
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_AUTHENTICATIONLOGINREQUESTVALIDATOR_H
