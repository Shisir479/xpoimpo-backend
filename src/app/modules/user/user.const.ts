export const userRoles = [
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

export const possibleGenders = ["male", "female", "other"];

export const userStatus = ["active", "pending", "blocked"];

export const userRole = {
  customer: "customer",
  admin: "admin",
  "super-admin": "super-admin",
  vendor: "vendor",
} as const;

export const UserSearchableFields = [
  "name.firstName",
  "name.lastName",
  "email",
  "contactNo",
  "role",
];
