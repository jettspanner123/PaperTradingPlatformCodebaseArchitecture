#include "GlobalConstants/ApplicationCoreConstants.h"
#include "GlobalHelpers/ENValidatorHelper.h"
#include "GlobalHelpers/ValueConversionsHelper.h"
#include "GlobalServices/ApplicationLoggerService.h"
#include "GlobalServices/ApplicationStartupService.h"

int main() {



    // Conditionally Loading config file for database connection
    if (GlobalStateStore::ApplicationStartupRepository::GetLoadApplicationConfigurationFile()) {


        // Logging
        ApplicationLoggerService::ClassInstance::Log(TEXT, "Loading Configuration File....");


        // Loading the actual config file
        ApplicationStartupService::ClassInstance::LoadConfigurationFile(
            ValueConversionsHelper::ClassInstance::GetStringFromStringView(
                ApplicationCoreConstants::CONFIGURATION_JSON_FILE_NAME
            )
        );


        // Printing message based on the result
        switch (const auto _ = GlobalStateStore::ApplicationStartupRepository::GetApplicationConfigurationLoadedResult()) {
            case FAILED:
                ApplicationLoggerService::ClassInstance::Log(ERROR, "Failed to load configuration file!");
                return 1;
            case SUCCESS:
                ApplicationLoggerService::ClassInstance::Log(ERROR, "Failed to load configuration file!");
            case NONE:
                break;
        }
    }


    ENValidatorHelper::ClassInstance::Initialize();
    ApplicationStartupService::ClassInstance::PrintStartupMessage();

    // Init core application service
    ApplicationStartupService::ClassInstance::Startup(
        ApplicationCoreConstants::HOSTNAME,
        ApplicationCoreConstants::PORT
    );

    return 0;
}
