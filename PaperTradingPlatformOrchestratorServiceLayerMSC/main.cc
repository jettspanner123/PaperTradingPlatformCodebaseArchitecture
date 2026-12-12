#include "GlobalConstants/ApplicationCoreConstants.h"
#include "GlobalServices/ApplicationStartupService.h"

int main() {

    // Init core application service
    ApplicationStartupService::ClassInstance::Startup(
        ApplicationCoreConstants::HOSTNAME,
        ApplicationCoreConstants::PORT
    );

    return 0;
}
