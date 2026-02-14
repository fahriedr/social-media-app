import { PrismaClient } from "@prisma/client";
import { createUser } from "../../src/services/auth.service";
import { randEmail, randFullName, randUserName } from "@ngneat/falso";

export const seedUsers = async () => {

    return createUser({
        username: randUserName(),
        email: randEmail(),
        password: "password123",
        avatar: 'https://www.shutterstock.com/image-vector/avatar-photo-default-user-icon-600nw-2345549599.jpg',
        name: randFullName()
    });
}