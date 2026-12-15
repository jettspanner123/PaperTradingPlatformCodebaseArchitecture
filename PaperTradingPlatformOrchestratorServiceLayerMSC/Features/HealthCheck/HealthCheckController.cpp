#include "GlobalHelpers/ValueConversionsHelper.h"
#include "GlobalModals/APIResponseModal.h"
#include "HeaderFiles/HealthCheckControllerHeaderFile.h"


namespace Api::V1::Controllers {
    void HealthCheckController::GetHealthCheckEndpoint(const drogon::HttpRequestPtr &request_pointer, std::function<void(const drogon::HttpResponsePtr &)> &&Callback) {
        try {
            const auto response_raw = APIResponseModal::ClassInstance::New(true, "Hello world");
            const auto response_pointer = ValueConversionsHelper::ClassInstance::JSONToResponsePointer(response_raw);
            Callback(response_pointer);
        }  catch (std::exception& _) {
            const auto response_raw = APIResponseModal::ClassInstance::New(false, "Failed!");
            const auto response_pointer = ValueConversionsHelper::ClassInstance::JSONToResponsePointer(response_raw);
            Callback(response_pointer);
        }
    }
}
