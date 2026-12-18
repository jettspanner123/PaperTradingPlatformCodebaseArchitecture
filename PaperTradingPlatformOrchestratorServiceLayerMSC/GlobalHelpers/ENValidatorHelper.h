#pragma once

#include<string>
#include<laserpants/dotenv/dotenv.h>

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_ENVALIDATORHELPER_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_ENVALIDATORHELPER_H

namespace ENValidatorHelper {
    class ClassInstance {
    public:
        ClassInstance() = delete;


        static void Initialize() {
            dotenv::init();
        }

        static std::string GetEnv(const std::string& key) {
            if (const std::string value = dotenv::getenv(key.c_str()); value.empty()) throw std::runtime_error("Could not find \"" + key + "\"");
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_ENVALIDATORHELPER_H
