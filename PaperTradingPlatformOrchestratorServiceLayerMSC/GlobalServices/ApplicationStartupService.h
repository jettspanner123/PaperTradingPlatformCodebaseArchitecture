#pragma once

#include<string>
#include<drogon/drogon.h>

#include "GlobalStateStore.h"
#include "GlobalValidators/ApplicationHostnameAndPortValidator.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPSERVICE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPSERVICE_H


namespace ApplicationStartupService {

    class ClassInstance {
    public:

        static void LoadConfigurationFile(const std::string& configuration_file_path) {
            try {
                drogon::app().loadConfigFile(configuration_file_path);
                GlobalStateStore::ApplicationStartupRepository::SetApplicationConfigurationLoadedResult(SUCCESS);
            } catch (const std::exception& _) {
                GlobalStateStore::ApplicationStartupRepository::SetApplicationConfigurationLoadedResult(FAILED);
            }
        }

        static void Startup(const std::string& hostname, const int port) {

            // Validation
            ApplicationHostnameAndPortValidator::Validate(hostname, port);

            // Creation of server
            drogon::app().addListener(hostname, port);
            drogon::app().run();
        }


        static void PrintStartupMessage() {

            constexpr const char* Reset = "\033[0m";
            constexpr const char* Cyan = "\033[36m";
            constexpr const char* Green = "\033[32m";
            constexpr const char* Magenta = "\033[35m";
            constexpr const char* Bold = "\033[1m";
            constexpr const char* Gray = "\033[90m";

            const auto& Hostname = ApplicationCoreConstants::HOSTNAME;
            const auto Port = ApplicationCoreConstants::PORT;

            const std::string ServerAddress =
                "http://" + Hostname + ":" + std::to_string(Port);

            std::cout << "\n";

            std::cout << Cyan << Bold << R"(
             ██████╗  █████╗ ██████╗ ███████╗██████╗
             ██╔══██╗██╔══██╗██╔══██╗██╔════╝██╔══██╗
             ██████╔╝███████║██████╔╝█████╗  ██████╔╝
             ██╔═══╝ ██╔══██║██╔═══╝ ██╔══╝  ██╔══██╗
             ██║     ██║  ██║██║     ███████╗██║  ██║
             ╚═╝     ╚═╝  ╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝
            )" << Reset;

            std::cout << Magenta << Bold
                      << "       P A P E R   T R A D I N G   P L A T F O R M\n"
                      << Reset;

            std::cout << Gray
                      << "    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                      << Reset;

            std::cout << "\n" << Bold << "    SERVER INFORMATION\n" << Reset << "\n";

            std::cout << "    " << Cyan << "HOSTNAME   " << Reset << ": " << Hostname << "\n";
            std::cout << "    " << Cyan << "PORT       " << Reset << ": " << Port << "\n";
            std::cout << "    " << Cyan << "ENDPOINT   " << Reset << ": " << ServerAddress << "\n";
            std::cout << "    " << Cyan << "FRAMEWORK  " << Reset << ": Drogon\n";
            std::cout << "    " << Cyan << "PROTOCOL   " << Reset << ": HTTP\n";
            std::cout << "    " << Cyan << "STATUS     " << Reset << ": "
                      << Green << Bold << "ONLINE" << Reset << "\n";

            std::cout << "\n" << Gray
                      << "    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                      << Reset;

            std::cout << "    " << Green << Bold
                      << "    SERVER READY TO ACCEPT CONNECTIONS\n"
                      << Reset;

            std::cout << Gray
                      << "    " << ServerAddress << "\n"
                      << "    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n"
                      << Reset;

            std::cout << "\n";
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONSTARTUPSERVICE_H
