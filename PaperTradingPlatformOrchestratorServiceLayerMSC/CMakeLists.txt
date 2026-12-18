cmake_minimum_required(VERSION 3.5)
project(PaperTradingPlatformOrchestratorServiceLayerMSC CXX)

# Custom file extension configuration
if(NOT DEFINED DEFAULT_SOURCE_EXTENSION)
    set(DEFAULT_SOURCE_EXTENSION "cc" CACHE STRING "Default source file extension (e.g., cc, cpp, cxx)")
endif()
if(NOT DEFINED DEFAULT_HEADER_EXTENSION)
    set(DEFAULT_HEADER_EXTENSION "h" CACHE STRING "Default header file extension (e.g., h, hpp, hxx)")
endif()

include(CheckIncludeFileCXX)

check_include_file_cxx(any HAS_ANY)
check_include_file_cxx(string_view HAS_STRING_VIEW)
check_include_file_cxx(coroutine HAS_COROUTINE)
if (NOT "${CMAKE_CXX_STANDARD}" STREQUAL "")
    # Do nothing
elseif (HAS_ANY AND HAS_STRING_VIEW AND HAS_COROUTINE)
    set(CMAKE_CXX_STANDARD 20)
elseif (HAS_ANY AND HAS_STRING_VIEW)
    set(CMAKE_CXX_STANDARD 17)
else ()
    set(CMAKE_CXX_STANDARD 14)
endif ()

set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_executable(${PROJECT_NAME} main.${DEFAULT_SOURCE_EXTENSION}
        GlobalServices/ApplicationStartupService.h
        GlobalValidators/ApplicationHostnameAndPortValidator.h
        GlobalValidators/ApplicationHostnameAndPortValidator.h
        GlobalModals/Enumumarators/GlobalValidationStateEnum.h
        GlobalExceptions/ValidationFailedException.h
        GlobalConstants/ApplicationCoreConstants.h
        Features/Authentication/HeaderFiles/AuthenticationControllerHeaderFile.h
        GlobalHelpers/ValueConversionsHelper.h
        GlobalServices/ApplicationDatabaseClientService.h
        GlobalExceptions/DatabaseClientAlreadyExistsException.h
        GlobalExceptions/DatabaseClientInitialisationFailedException.h
        GlobalServices/ApplicationLoggerService.h
        GlobalModals/Enumumarators/ApplicationLoggerLevelsEnum.h
        GlobalStateStore.h
        GlobalModals/Enumumarators/GlobalOperationStatusEnum.h
        Features/HealthCheck/HeaderFiles/HealthCheckControllerHeaderFile.h
        Features/HealthCheck/HealthCheckController.cpp
        GlobalModals/APIResponseModal.h
        GlobalConstants/ApplicationEndpointsConstants.h
        GlobalHelpers/ApplicationEndpointsHelper.h
        Features/Authentication/AuthenticationController.cpp
        Features/Authentication/Validators/AuthenticationLoginRequestValidator.h
        GlobalRepositories/PTPUserEntryRepository.h
        GlobalRepositories/PTPUserEntryRepository.cc
        Features/Authentication/AuthenticationService.h
        Features/Authentication/HeaderFiles/AuthenticationServiceHeaderFile.h
        GlobalModals/DataTransferObjects/SafeUserDTO.h
        GlobalServices/JsonWebTokenSErvice.h
        GlobalConstants/JsonWebTokenConstants.h
        GlobalHelpers/ENValidatorHelper.h
)

# ##############################################################################
# If you include the drogon source code locally in your project, use this method
# to add drogon
# add_subdirectory(drogon)
# target_link_libraries(${PROJECT_NAME} PRIVATE drogon)
#
# and comment out the following lines
list(APPEND CMAKE_PREFIX_PATH "/opt/homebrew/opt/libpq")
find_package(Drogon CONFIG REQUIRED)
find_package(PostgreSQL REQUIRED)

include(FetchContent)
FetchContent_Declare(
    jwt-cpp
    GIT_REPOSITORY https://github.com/Thalhammer/jwt-cpp.git
    GIT_TAG        v0.7.0
)
set(JWT_BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)
set(JWT_BUILD_TESTS OFF CACHE BOOL "" FORCE)
set(CMAKE_POLICY_VERSION_MINIMUM 3.5)
FetchContent_MakeAvailable(jwt-cpp)

FetchContent_Declare(
    dotenv
    GIT_REPOSITORY https://github.com/laserpants/dotenv-cpp.git
    GIT_TAG        master
)
FetchContent_MakeAvailable(dotenv)

target_link_libraries(${PROJECT_NAME} PRIVATE
    Drogon::Drogon
    PostgreSQL::PostgreSQL
    jwt-cpp::jwt-cpp
)

# ##############################################################################

if (CMAKE_CXX_STANDARD LESS 17)
    message(FATAL_ERROR "c++17 or higher is required")
elseif (CMAKE_CXX_STANDARD LESS 20)
    message(STATUS "use c++17")
else ()
    message(STATUS "use c++20")
endif ()

aux_source_directory(controllers CTL_SRC)
aux_source_directory(filters FILTER_SRC)
aux_source_directory(plugins PLUGIN_SRC)
aux_source_directory(models MODEL_SRC)

drogon_create_views(${PROJECT_NAME} ${CMAKE_CURRENT_SOURCE_DIR}/views
                    ${CMAKE_CURRENT_BINARY_DIR})
# use the following line to create views with namespaces.
# drogon_create_views(${PROJECT_NAME} ${CMAKE_CURRENT_SOURCE_DIR}/views
#                     ${CMAKE_CURRENT_BINARY_DIR} TRUE)
# use the following line to create views with namespace CHANGE_ME prefixed
# and path namespaces.
# drogon_create_views(${PROJECT_NAME} ${CMAKE_CURRENT_SOURCE_DIR}/views
#                     ${CMAKE_CURRENT_BINARY_DIR} TRUE CHANGE_ME)

target_include_directories(${PROJECT_NAME}
                           PRIVATE ${CMAKE_CURRENT_SOURCE_DIR}
                                   ${CMAKE_CURRENT_SOURCE_DIR}/models
                                   ${dotenv_SOURCE_DIR}/include)
target_sources(${PROJECT_NAME}
               PRIVATE
               ${SRC_DIR}
               ${CTL_SRC}
               ${FILTER_SRC}
               ${PLUGIN_SRC}
               ${MODEL_SRC})
# ##############################################################################
# uncomment the following line for dynamically loading views
# set_property(TARGET ${PROJECT_NAME} PROPERTY ENABLE_EXPORTS ON)

# ##############################################################################
