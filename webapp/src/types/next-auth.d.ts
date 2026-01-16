import "next-auth";
import "next-auth/jwt";
import type { RoleValue } from "@/lib/enums";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      login: string;
      firstName: string;
      lastName: string;
      role: RoleValue;
    };
  }

  interface User {
    role: RoleValue;
    firstName: string;
    lastName: string;
    login: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: RoleValue;
    firstName: string;
    lastName: string;
    login: string;
  }
}
