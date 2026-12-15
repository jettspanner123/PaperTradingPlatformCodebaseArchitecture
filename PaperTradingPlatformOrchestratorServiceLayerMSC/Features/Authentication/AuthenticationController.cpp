#include "GlobalModals/APIResponseModal.h"
#include "HeaderFiles/AuthenticationControllerHeaderFile.h"
#include "Validators/AuthenticationLoginRequestValidator.h"

namespace Api::V1::Controllers {
    void AuthenticationController::LoginEndpoint(const drogon::HttpRequestPtr &request_pointer, std::function<void(const drogon::HttpResponsePtr &)> &&Callback) const {
        try {
            const auto request_object = request_pointer->getJsonObject();
            AuthenticationLoginRequestValidator::ClassInstance::Validate(request_object);

        } catch (const std::exception& e) {
            const auto response_object_raw = APIResponseModal::ClassInstance::New(false, e.what());
        }
    }
}
