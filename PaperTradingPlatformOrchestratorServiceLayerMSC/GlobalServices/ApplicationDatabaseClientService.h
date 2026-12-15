#pragma once

#include<drogon/orm/DbClient.h>
#include<mutex>
#include<memory>
#include<string>
#include <drogon/HttpAppFramework.h>

#include "GlobalExceptions/DatabaseClientAlreadyExistsException.h"
#include "GlobalExceptions/DatabaseClientInitialisationFailedException.h"

#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONDATABASECLIENTSERVICE_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONDATABASECLIENTSERVICE_H

using DatabaseClientPointerDF = drogon::orm::DbClientPtr;

namespace ApplicationDatabaseClientService {
    class ClassInstance {
    public:
        inline static DatabaseClientPointerDF DatabaseClientPointer = nullptr;

    private:
        inline static std::mutex DatabaseClientMutex;

    public:
        ClassInstance() = delete;

        static void GetStateStore(const std::string& database_client_name = "default") {
            std::lock_guard<std::mutex> Lock(DatabaseClientMutex);

            if (DatabaseClientPointer) {
                throw DatabaseClientAlreadyExistsException(
                    "Database client already initialised!"
                );
            }

            DatabaseClientPointer = drogon::app().getDbClient(database_client_name);

            if (!DatabaseClientPointer) {
                throw DatabaseClientInitialisationFailedException(
                    "Failed to initialised database client!"
                );
            }
        }

        static bool DoesStateStoreExists() {
            std::lock_guard Lock(DatabaseClientMutex);
            return static_cast<bool>(DatabaseClientPointer);
        }
    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONDATABASECLIENTSERVICE_H
