#pragma once

#include<drogon/orm/DbClient.h>
#include<mutex>
#include<string>
#include<drogon/HttpAppFramework.h>
#include <libpq-fe.h>
#include <drogon/orm/Mapper.h>

#include "GlobalConstants/ApplicationCoreConstants.h"
#include "GlobalExceptions/DatabaseClientAlreadyExistsException.h"
#include "GlobalExceptions/DatabaseClientInitialisationFailedException.h"
#include "GlobalRepositories/PTPUserEntryRepository.h"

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

        static DatabaseClientPointerDF GetStateStore(const std::string& database_client_name = "default") {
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
            return DatabaseClientPointer;
        }

        static bool DoesStateStoreExists() {
            std::lock_guard Lock(DatabaseClientMutex);
            return static_cast<bool>(DatabaseClientPointer);
        }

        static drogon::orm::Mapper<ApplicationDatabaseRepositories::PTPUserEntryRepository> GetUserEntryRepository() {
            drogon::orm::Mapper<ApplicationDatabaseRepositories::PTPUserEntryRepository> user_entry_repository(
                GetStateStore()
            );
            return user_entry_repository;
        }

    };
}

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_APPLICATIONDATABASECLIENTSERVICE_H
