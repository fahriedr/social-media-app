import { PrismaClient } from "@prisma/client";
import { seedUsers } from './user.seeder';
import { seederPosts } from './post.seeder';


const prisma = new PrismaClient();

const main = async () => {
  try {
    const users = await Promise.all(Array.from({ length: 5 }, () => seedUsers()));
    users?.map(user => user);
    for await (const user of users) {
      const posts = await Promise.all(Array.from({ length: 5 }, () => seederPosts(user.id)));
    }
  } catch (e) {
    console.error(e);

  }
};

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async () => {
    await prisma.$disconnect();
    process.exit(1);
  });