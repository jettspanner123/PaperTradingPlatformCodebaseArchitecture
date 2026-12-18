
#ifndef PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_SAFEUSERDTO_H
#define PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_SAFEUSERDTO_H
#include "json/value.h";

class SafeUserEntityDTO {
public:
    std::string UUID;
    std::string Username;
    std::string CreatedAt;
    std::string UpdatedAt;

    explicit SafeUserEntityDTO(const std::string& uuid, const std::string& username, const std::string& createdAt, const std::string& updatedAt) {
        this->UUID = uuid;
        this->Username = username;
        this->CreatedAt = createdAt;
        this->UpdatedAt = updatedAt;
    }

    SafeUserEntityDTO() = default;

    static Json::Value ToJSON(const SafeUserEntityDTO& entity) {
        Json::Value json;
        json["UUID"] = entity.UUID;
        json["Username"] = entity.Username;
        json["CreatedAt"] = entity.CreatedAt;
        json["UpdatedAt"] = entity.UpdatedAt;
        return json;
    }

    static SafeUserEntityDTO FromJSON(const Json::Value& json) {
        SafeUserEntityDTO entity;
        entity.UUID = json["UUID"].asString();
        entity.Username = json["Username"].asString();
        entity.CreatedAt = json["CreatedAt"].asString();
        entity.UpdatedAt = json["UpdatedAt"].asString();
        return entity;
    }
};

#endif //PAPERTRADINGPLATFORMORCHESTRATORSERVICELAYERMSC_SAFEUSERDTO_H
