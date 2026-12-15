#pragma once

#include <iomanip>
#include <iostream>
#include <mutex>
#include <sstream>
#include<string>

#include "GlobalModals/Enumumarators/ApplicationLoggerLevelsEnum.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONLOGGERSERVICE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONLOGGERSERVICE_H

namespace ApplicationLoggerService {
    class ClassInstance {
    public:
        ClassInstance() = delete;

        static void Log(const ApplicationLoggerLevelENUM level, const std::string& message = "") {
            std::mutex logger_mutex;
            std::lock_guard lock(logger_mutex);

            const std::string timestamp = GetCurrentTimestamp();
            std::ostream& out = (level == ApplicationLoggerLevelENUM::ERROR) ? std::cerr : std::cout;

            switch (level) {
                case ApplicationLoggerLevelENUM::TEXT:
                    out << "\033[32m[INFO]\033[0m  "
                        << "[" << timestamp << "] "
                        << message << '\n';
                    break;

                case ApplicationLoggerLevelENUM::WARNING:
                    out << "\033[33m[WARN]\033[0m  "
                        << "[" << timestamp << "] "
                        << message << '\n';
                    break;

                case ApplicationLoggerLevelENUM::ERROR:
                    out << "\033[31m[ERROR]\033[0m "
                        << "[" << timestamp << "] "
                        << message << std::endl;
                    break;
            }
        }

    private:

        static std::string GetCurrentTimestamp() {
            const auto now = std::chrono::system_clock::now();
            const auto time_t_now = std::chrono::system_clock::to_time_t(now);
            const auto ms = std::chrono::duration_cast<std::chrono::milliseconds>(
                now.time_since_epoch()) % 1000;

            std::tm tm_buf{};
            #if defined(_WIN32)
                localtime_s(&tm_buf, &time_t_now);
            #else
                localtime_r(&time_t_now, &tm_buf);
            #endif

            std::ostringstream oss;
            oss << std::put_time(&tm_buf, "%Y-%m-%d %H:%M:%S")
                << '.' << std::setfill('0') << std::setw(3) << ms.count();
            return oss.str();
        }
    };
}
#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONLOGGERSERVICE_H
