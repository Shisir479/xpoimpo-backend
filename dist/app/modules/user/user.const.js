"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserSearchableFields = exports.userRole = exports.userStatus = exports.possibleGenders = exports.userRoles = void 0;
exports.userRoles = [
    "customer",
    "buyer",
    "vendor",
    "vendor-staff",
    "admin",
    "admin-staff",
    "super-admin",
    "seller",
    "sr",
];
exports.possibleGenders = ["male", "female", "other"];
exports.userStatus = ["active", "pending", "blocked"];
exports.userRole = {
    customer: "customer",
    admin: "admin",
    "super-admin": "super-admin",
    vendor: "vendor",
};
exports.UserSearchableFields = [
    "name.firstName",
    "name.lastName",
    "email",
    "contactNo",
    "role",
];
