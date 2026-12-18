#include "GlobalHelpers/ValueConversionsHelper.h"
#include "GlobalModals/APIResponseModal.h"
#include "HeaderFiles/AuthenticationControllerHeaderFile.h"
#include "HeaderFiles/AuthenticationServiceHeaderFile.h"
#include "Validators/AuthenticationLoginRequestValidator.h"

namespace Api::V1::Controllers {
    void AuthenticationController::LoginEndpoint(const drogon::HttpRequestPtr &request_pointer, std::function<void(const drogon::HttpResponsePtr &)> &&Callback) const {
        try {
            const auto request_object = request_pointer->getJsonObject();
            AuthenticationLoginRequestValidator::ClassInstance::Validate(request_object);

            const auto provided_data = std::make_pair(
                (*request_object)["Username"].asString(),
                (*request_object)["Password"].asString()
            );

            const auto data = AuthenticationService::ClassInstance::Login(provided_data);

            const auto [user_response, access_token, refresh_token] = data;


            const auto response_object_raw = APIResponseModal::ClassInstance::New(true, "Login Successful!", "");
            const auto response_object = ValueConversionsHelper::ClassInstance::JSONToResponsePointer(response_object_raw);
            Callback(response_object);
        } catch (const std::exception& e) {
            const auto response_object_raw = APIResponseModal::ClassInstance::New(false, e.what());
            const auto response_object = ValueConversionsHelper::ClassInstance::JSONToResponsePointer(response_object_raw);
            Callback(response_object);
        }
    }

    void AuthenticationController::SignUpEndpoint(const drogon::HttpRequestPtr &request_pointer, std::function<void(const drogon::HttpResponsePtr &)> &&Callback) const {
        const auto response_object_raw = APIResponseModal::ClassInstance::New(false, "Not Built yet!");
        const auto response_object = ValueConversionsHelper::ClassInstance::JSONToResponsePointer(response_object_raw);
        Callback(response_object);
    }
}
